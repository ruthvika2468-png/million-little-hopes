
import { useEffect, useState } from 'react'
import { supabase } from './supabase'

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

    const { error } = await supabase.from('goals').insert({
      user_id: user.id,
      title: title.trim(),
      category,
      goal_type: 'yearly',
      target_date: targetDate || null,
      progress: 0,
      status: 'in_progress'
    })

    setLoading(false)

    if (error) {
      setMessage(error.message)
      return
    }

    setTitle('')
    setTargetDate('')
    setMessage('Your new goal has been created! ♡')
    fetchGoals()
  }

  async function openGoal(goal) {
    setSelectedGoal(goal)
    setMilestones([])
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
          {loading ? 'CREATING...' : 'CREATE MY GOAL ↗'}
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

          {milestones.map(milestone => (
            <article key={milestone.id}>
              <h3>{milestone.title}</h3>

              {milestone.tasks.map(task => (
                <label key={task.id}>
                  <input
                    type="checkbox"
                    checked={task.is_completed}
                    onChange={() => toggleTask(task, milestone)}
                  />
                  {task.title}
                </label>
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
          ))}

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
              <p>{goal.category}</p>
              <h3>{goal.title}</h3>
              <p>{goal.progress || 0}% completed</p>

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
