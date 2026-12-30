
import { useEffect, useState } from 'react'
import { supabase } from './supabase'
const goalTemplates = {
  'Personal growth': [
    {
      title: 'Understand where I am starting',
      tasks: ['Write down my current habits', 'Identify what I want to improve']
    },
    {
      title: 'Build better habits',
      tasks: ['Choose one small daily habit', 'Follow it consistently']
    },
    {
      title: 'Reflect on my progress',
      tasks: ['Review my progress every week', 'Celebrate small improvements']
    }
  ],

  'Career and education': [
    {
      title: 'Set my learning direction',
      tasks: ['Choose what I want to learn', 'Find useful learning resources']
    },
    {
      title: 'Learn and practise',
      tasks: ['Create a weekly learning schedule', 'Complete practical exercises']
    },
    {
      title: 'Build something with my skills',
      tasks: ['Start a small project', 'Complete and review my work']
    }
  ],

  'Health and happiness': [
    {
      title: 'Understand my current routine',
      tasks: ['Review my daily routine', 'Identify one area to improve']
    },
    {
      title: 'Create healthier habits',
      tasks: ['Choose a realistic daily habit', 'Track my consistency']
    },
    {
      title: 'Check in with myself',
      tasks: ['Reflect on how I feel', 'Adjust my routine if needed']
    }
  ],

  'Creativity and art': [
    {
      title: 'Find my creative direction',
      tasks: ['Collect inspiration', 'Choose a creative project']
    },
    {
      title: 'Experiment and create',
      tasks: ['Try different ideas', 'Practise regularly']
    },
    {
      title: 'Finish and share my work',
      tasks: ['Complete my project', 'Share or document the result']
    }
  ],

  'Love and relationships': [
    {
      title: 'Understand what matters',
      tasks: ['Reflect on important relationships', 'Think about how I can connect better']
    },
    {
      title: 'Make time for people',
      tasks: ['Reach out to someone', 'Plan meaningful time together']
    },
    {
      title: 'Build stronger connections',
      tasks: ['Practise active listening', 'Reflect on my relationships']
    }
  ],

  'Travel and adventure': [
    {
      title: 'Plan my adventure',
      tasks: ['Choose a destination', 'Research the trip']
    },
    {
      title: 'Prepare for the journey',
      tasks: ['Create a budget', 'Plan transport and accommodation']
    },
    {
      title: 'Make it happen',
      tasks: ['Finalise my plans', 'Enjoy and document the experience']
    }
  ],

  'Other': [
    {
      title: 'Plan my goal',
      tasks: ['Define what success looks like', 'Break it into smaller steps']
    },
    {
      title: 'Take action',
      tasks: ['Choose my first task', 'Work on it consistently']
    },
    {
      title: 'Review my progress',
      tasks: ['Check what I have achieved', 'Plan my next steps']
    }
  ]
}

export default function Goals({ user }) {
  const [goals, setGoals] = useState([])
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('Personal growth')
  const [targetDate, setTargetDate] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [selectedGoal, setSelectedGoal] = useState(null)
  const [milestones, setMilestones] = useState([])
  const [newMilestone, setNewMilestone] = useState('')
  const [newTasks, setNewTasks] = useState({})
  const [checkins, setCheckins] = useState([])
  const [reflection, setReflection] = useState('')
  const [savingCheckin, setSavingCheckin] = useState(false)

  async function fetchGoals() {
    const { data, error } = await supabase
      .from('goals')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      setMessage(error.message)
      return
    }

    setGoals(data || [])
  }

  useEffect(() => {
    fetchGoals()
  }, [user.id])

 async function addGoal(e) {
  e.preventDefault()

  if (title.trim().length < 3) return

  setLoading(true)
  setMessage('')

  try {
    const { data: goal, error } = await supabase
      .from('goals')
      .insert({
        user_id: user.id,
        title: title.trim(),
        category,
        goal_type: 'yearly',
        target_date: targetDate || null,
        progress: 0,
        status: 'in_progress'
      })
      .select()
      .single()

    if (error) throw error

    const template = goalTemplates[category] || goalTemplates['Other']

    for (let i = 0; i < template.length; i++) {
      const milestone = template[i]

      const { data: newMilestone, error: milestoneError } =
        await supabase
          .from('goal_milestones')
          .insert({
            goal_id: goal.id,
            user_id: user.id,
            title: milestone.title,
            position: i
          })
          .select()
          .single()

      if (milestoneError) throw milestoneError

      const tasks = milestone.tasks.map(task => ({
        milestone_id: newMilestone.id,
        user_id: user.id,
        title: task
      }))

      const { error: taskError } = await supabase
        .from('goal_tasks')
        .insert(tasks)

      if (taskError) throw taskError
    }

    setTitle('')
    setTargetDate('')
    setMessage('Your goal and guided action plan are ready! ♡')

    await fetchGoals()

  } catch (error) {
    setMessage(error.message)
  } finally {
    setLoading(false)
  }
}

  async function openGoal(goal) {
    setSelectedGoal(goal)
    setMilestones([])
    const { data: savedCheckins, error: checkinError } = await supabase
  .from('goal_checkins')
  .select('*')
  .eq('goal_id', goal.id)
  .eq('user_id', user.id)
  .order('created_at', { ascending: false })

if (checkinError) {
  setMessage(checkinError.message)
} else {
  setCheckins(savedCheckins || [])
}
    const { data, error } = await supabase
      .from('goal_milestones')
      .select('*')
      .eq('goal_id', goal.id)
      .eq('user_id', user.id)
      .order('position')

    if (error) {
      setMessage(error.message)
      return
    }

    const milestoneData = data || []

    const withTasks = await Promise.all(
      milestoneData.map(async (milestone) => {
        const { data: tasks } = await supabase
          .from('goal_tasks')
          .select('*')
          .eq('milestone_id', milestone.id)
          .eq('user_id', user.id)
          .order('created_at')

        return { ...milestone, tasks: tasks || [] }
      })
    )

    setMilestones(withTasks)
  }

  async function addMilestone(e) {
    e.preventDefault()
    if (!newMilestone.trim() || !selectedGoal) return

    const { data, error } = await supabase
      .from('goal_milestones')
      .insert({
        goal_id: selectedGoal.id,
        user_id: user.id,
        title: newMilestone.trim(),
        position: milestones.length
      })
      .select()
      .single()

    if (error) {
      setMessage(error.message)
      return
    }

    setMilestones([...milestones, { ...data, tasks: [] }])
    setNewMilestone('')
    setMessage('Milestone added! ♡')
  }

async function editMilestone(milestone) {
  const newTitle = window.prompt(
    'Enter the updated milestone name:',
    milestone.title
  )

  if (newTitle === null || !newTitle.trim()) return

  const { error } = await supabase
    .from('goal_milestones')
    .update({ title: newTitle.trim() })
    .eq('id', milestone.id)
    .eq('user_id', user.id)

  if (error) {
    setMessage(error.message)
    return
  }

  setMilestones(current =>
    current.map(item =>
      item.id === milestone.id
        ? { ...item, title: newTitle.trim() }
        : item
    )
  )

  setMessage('Milestone updated! ♡')
}


  async function addTask(e, milestone) {
    e.preventDefault()
    const taskTitle = newTasks[milestone.id]?.trim()
    if (!taskTitle) return

    const { data, error } = await supabase
      .from('goal_tasks')
      .insert({
        milestone_id: milestone.id,
        user_id: user.id,
        title: taskTitle
      })
      .select()
      .single()

    if (error) {
      setMessage(error.message)
      return
    }

    setMilestones(current =>
      current.map(item =>
        item.id === milestone.id
          ? { ...item, tasks: [...item.tasks, data] }
          : item
      )
    )

    setNewTasks(current => ({ ...current, [milestone.id]: '' }))
  }

  async function toggleTask(task, milestone) {
    const { error } = await supabase
      .from('goal_tasks')
      .update({ is_completed: !task.is_completed })
      .eq('id', task.id)
      .eq('user_id', user.id)

    if (error) {
      setMessage(error.message)
      return
    }

    const updated = milestones.map(item =>
      item.id === milestone.id
        ? {
            ...item,
            tasks: item.tasks.map(t =>
              t.id === task.id
                ? { ...t, is_completed: !t.is_completed }
                : t
            )
          }
        : item
    )

    setMilestones(updated)

    const allTasks = updated.flatMap(item => item.tasks)
    const completed = allTasks.filter(t => t.is_completed).length
    const progress = allTasks.length
      ? Math.round(completed / allTasks.length * 100)
      : 0

    await supabase
      .from('goals')
      .update({
        progress,
        status: progress === 100 && allTasks.length
          ? 'completed'
          : 'in_progress'
      })
      .eq('id', selectedGoal.id)
      .eq('user_id', user.id)

    fetchGoals()
  }
  async function deleteTask(task, milestone) {
  const confirmed = window.confirm(
    'Do you want to remove this task?'
  )

  if (!confirmed) return

  const { error } = await supabase
    .from('goal_tasks')
    .delete()
    .eq('id', task.id)
    .eq('user_id', user.id)

  if (error) {
    setMessage(error.message)
    return
  }

  const updated = milestones.map(item =>
    item.id === milestone.id
      ? {
          ...item,
          tasks: item.tasks.filter(t => t.id !== task.id)
        }
      : item
  )

  setMilestones(updated)

  const allTasks = updated.flatMap(item => item.tasks)
  const completed = allTasks.filter(t => t.is_completed).length
  const progress = allTasks.length
    ? Math.round(completed / allTasks.length * 100)
    : 0

  await supabase
    .from('goals')
    .update({
      progress,
      status: progress === 100 && allTasks.length
        ? 'completed'
        : 'in_progress'
    })
    .eq('id', selectedGoal.id)
    .eq('user_id', user.id)

  await fetchGoals()
}
async function saveCheckin(e) {
  e.preventDefault()

  if (!reflection.trim() || !selectedGoal) return

  setSavingCheckin(true)

  const { data, error } = await supabase
    .from('goal_checkins')
    .insert({
      goal_id: selectedGoal.id,
      user_id: user.id,
      reflection: reflection.trim()
    })
    .select()
    .single()

  if (error) {
    setMessage(error.message)
  } else {
    setCheckins(current => [data, ...current])
    setReflection('')
    setMessage('Your weekly reflection has been saved! ♡')
  }

  setSavingCheckin(false)
} 
  async function saveCheckin(e) {
  e.preventDefault()

  if (!reflection.trim() || !selectedGoal) return

  setSavingCheckin(true)

  const { data, error } = await supabase
    .from('goal_checkins')
    .insert({
      goal_id: selectedGoal.id,
      user_id: user.id,
      reflection: reflection.trim()
    })
    .select()
    .single()

  if (error) {
    setMessage(error.message)
  } else {
    setCheckins(current => [data, ...current])
    setReflection('')
    setMessage('Your weekly reflection has been saved! ♡')
  }

  setSavingCheckin(false)
}
  async function toggleSharing(goal) {
    const { error } = await supabase
      .from('goals')
      .update({ is_public: !goal.is_public })
      .eq('id', goal.id)
      .eq('user_id', user.id)

    if (error) {
      setMessage(error.message)
      return
    }

    setMessage(
      goal.is_public
        ? 'Your goal is private again. ♡'
        : 'Your goal is now shared!'
    )
    fetchGoals()
  }

  async function deleteGoal(id) {
    if (!window.confirm('Are you sure you want to let this goal go?')) return

    const { error } = await supabase
      .from('goals')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)

    if (error) {
      setMessage(error.message)
      return
    }

    setGoals(current => current.filter(goal => goal.id !== id))
    setSelectedGoal(null)
    setMessage('You can always dream up something new. ♡')
  }

  const totalTasks = milestones.reduce(
    (sum, item) => sum + item.tasks.length, 0
  )

  const completedTasks = milestones.reduce(
    (sum, item) =>
      sum + item.tasks.filter(task => task.is_completed).length, 0
  )

  return (
    <section className="goals-section">
      <p className="eyebrow">YOUR PERSONAL SPACE</p>
      <h1>My goals ♡</h1>
      <p>Big dreams begin with little steps.</p>

      <form className="goal-form" onSubmit={addGoal}>
        <label>What's something you want to achieve?</label>
        <input
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="I want to..."
          maxLength={120}
          required
        />

        <label>Choose a category</label>
        <select
          value={category}
          onChange={e => setCategory(e.target.value)}
        >
          <option>Personal growth</option>
          <option>Career and education</option>
          <option>Health and happiness</option>
          <option>Creativity and art</option>
          <option>Love and relationships</option>
          <option>Travel and adventure</option>
          <option>Other</option>
        </select>

        <label>Target date</label>
        <input
          type="date"
          value={targetDate}
          onChange={e => setTargetDate(e.target.value)}
        />

        <button disabled={loading}>
          {loading ? 'CREATING YOUR PLAN...' : 'CREATE MY GOAL + ACTION PLAN ↗'}
        </button>
      </form>

      {message && <p role="status">{message}</p>}

      {selectedGoal ? (
        <div className="goal-card">
          <button onClick={() => setSelectedGoal(null)}>
            ← BACK TO MY GOALS
          </button>

          <p className="eyebrow">MY ACTION PLAN</p>
          <h2>{selectedGoal.title}</h2>

          <p>
            {completedTasks} of {totalTasks} tasks completed
          </p>

          <div className="progress-track">
            <div
              className="progress-fill"
              style={{
                width: `${totalTasks
                  ? completedTasks / totalTasks * 100
                  : 0}%`
              }}
            />
          </div>

          <form onSubmit={addMilestone}>
            <label>Add a milestone</label>
            <input
              value={newMilestone}
              onChange={e => setNewMilestone(e.target.value)}
              placeholder="Example: Learn the basics"
              required
            />
            <button>ADD MILESTONE +</button>
          </form>

          {milestones.map(milestone => {
  const completed = milestone.tasks.filter(
    task => task.is_completed
  ).length

  const total = milestone.tasks.length

  const percentage = total
    ? Math.round((completed / total) * 100)
    : 0

  return (
    <article className="milestone-card" key={milestone.id}>
     <div className="milestone-heading">
  <h3>{milestone.title}</h3>

  <div className="milestone-actions">
    <span>{percentage}%</span>

    <button
      type="button"
      onClick={() => editMilestone(milestone)}
      className="edit-milestone-button"
    >
      EDIT
    </button>
  </div>
</div>

      <p className="milestone-count">
        {completed} of {total} tasks completed
      </p>

      <div className="progress-track">
        <div
          className="progress-fill"
          style={{ width: `${percentage}%` }}
        />
      </div>

             {milestone.tasks.map(task => (
  <div className="goal-task-row" key={task.id}>
    <label>
      <input
        type="checkbox"
        checked={task.is_completed}
        onChange={() => toggleTask(task, milestone)}
      />
      <span>{task.title}</span>
    </label>

    <button
      type="button"
      className="delete-task-button"
      onClick={() => deleteTask(task, milestone)}
    >
      ×
    </button>
  </div>
))}

              <form onSubmit={e => addTask(e, milestone)}>
                <input
                  value={newTasks[milestone.id] || ''}
                  onChange={e =>
                    setNewTasks({
                      ...newTasks,
                      [milestone.id]: e.target.value
                    })
                  }
                  placeholder="Add a smaller task..."
                />
                <button>ADD TASK +</button>
              </form>
            </article>
            );
  })}
<section className="weekly-checkin">
  <p className="eyebrow">A MOMENT TO REFLECT</p>

  <h3>Your weekly check-in ♡</h3>

  <p>
    What went well this week? What would you like to work on next?
  </p>

  <form onSubmit={saveCheckin}>
    <textarea
      value={reflection}
      onChange={e => setReflection(e.target.value)}
      placeholder="This week, I..."
      rows={4}
      required
    />

    <button type="submit" disabled={savingCheckin}>
      {savingCheckin ? 'SAVING...' : 'SAVE MY REFLECTION ↗'}
    </button>
  </form>

  {checkins.length > 0 && (
    <div className="previous-checkins">
      <h4>Previous reflections</h4>

      {checkins.map(item => (
        <article key={item.id}>
          <p>{item.reflection}</p>
          <span>
            {new Date(item.created_at).toLocaleDateString('en-IN')}
          </span>
        </article>
      ))}
    </div>
  )}
</section>
          {totalTasks > 0 && completedTasks === totalTasks && (
            <h3>✳ YOU DID IT! Congratulations! ♡</h3>
          )}
        </div>
      ) : (
        <div className="goals-list">
          <h2>Your goals ({goals.length})</h2>

          {goals.length === 0 ? (
            <p>Okay, what's on your mind? Let's get started. ♡</p>
          ) : goals.map(goal => (
            
<article className="goal-card" key={goal.id}>
  <p className="eyebrow">{goal.category}</p>

  <h3>{goal.title}</h3>

  <div className="goal-card-info">
    <span>
      {goal.progress || 0}% completed
    </span>

    <span className="goal-status">
      {goal.progress === 100 ? 'COMPLETED ✳' : 'IN PROGRESS'}
    </span>
  </div>

  <div className="progress-track">
    <div
      className="progress-fill"
      style={{ width: `${goal.progress || 0}%` }}
    />
  </div>

  {goal.target_date && (
    <p className="goal-deadline">
      <span>Target date:</span>{' '}
      {new Date(goal.target_date + 'T00:00:00').toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      })}
    </p>
  )}

  <button onClick={() => openGoal(goal)}>
    OPEN MY ACTION PLAN ↗
  </button>

  <button onClick={() => toggleSharing(goal)}>
    {goal.is_public
      ? '✓ SHARED WITH COMMUNITY'
      : '♡ SHARE WITH COMMUNITY'}
  </button>

  <button onClick={() => deleteGoal(goal.id)}>
    DELETE GOAL
  </button>
</article>

          ))}
        </div>
      )}
    </section>
  )
}
