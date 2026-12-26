import { useEffect, useState } from 'react'
import { supabase } from './supabase'

export default function Goals({ user }) {
  const [goals, setGoals] = useState([])
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('Personal growth')
  const [goalType, setGoalType] = useState('yearly')
  const [targetDate, setTargetDate] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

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

  async function addGoal(event) {
    event.preventDefault()

    if (title.trim().length < 3) {
      setMessage('Please enter at least 3 characters.')
      return
    }

    setLoading(true)
    setMessage('')

    const { error } = await supabase
      .from('goals')
      .insert({
        user_id: user.id,
        title: title.trim(),
        category,
        goal_type: goalType,
        target_date: targetDate || null
      })

    setLoading(false)

    if (error) {
      setMessage(error.message)
      return
    }

    setTitle('')
    setTargetDate('')
    setMessage('Your goal has been saved!')
    fetchGoals()
  }

  async function updateProgress(id, progress) {
    const status = progress === 100 ? 'completed' : 'in_progress'

    const { error } = await supabase
      .from('goals')
      .update({ progress, status })
      .eq('id', id)
      .eq('user_id', user.id)

    if (error) {
      setMessage(error.message)
      return
    }

    fetchGoals()
  }

 async function deleteGoal(id) {
  const confirmed = window.confirm(
    "Are you sure you want to let this goal go?"
  )

  if (!confirmed) return

  const { error } = await supabase
    .from('goals')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    setMessage(error.message)
    return
  }

  setGoals((currentGoals) =>
    currentGoals.filter((goal) => goal.id !== id)
  )

  setMessage(
    "Plans change, and that's okay. You can always dream up something new. ♡"
  )
}
async function toggleSharing(id, currentValue) {
  const { error } = await supabase
    .from('goals')
    .update({ is_public: !currentValue })
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    setMessage(error.message)
    return
  }

  setMessage(
    !currentValue
      ? 'Your goal is now shared with the community!'
      : 'Your goal is private again. ♡'
  )

  fetchGoals()
}
  return (
    <section className="goals-section">
      <p className="eyebrow">YOUR PERSONAL SPACE</p>
      <h2>Your little corner ♡</h2>
      <p>Nothing here yet. Let's change that</p>

      <form className="goal-form" onSubmit={addGoal}>
        <label>What's something you want to achieve?</label>

        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="I want to..."
          maxLength={120}
          required
        />

        <label>Choose a category</label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option>Personal growth</option>
          <option>Career and education</option>
          <option>Health and happiness</option>
          <option>Creativity and art</option>
          <option>Love and relationships</option>
          <option>Travel and adventure</option>
          <option>Other</option>
        </select>

        <label>When do you want to achieve it?</label>
        <select
          value={goalType}
          onChange={(e) => setGoalType(e.target.value)}
        >
          <option value="monthly">This month</option>
          <option value="yearly">This year</option>
          <option value="someday">Someday</option>
        </select>

        <label>Target date (optional)</label>
        <input
          type="date"
          value={targetDate}
          onChange={(e) => setTargetDate(e.target.value)}
        />

        <button type="submit" disabled={loading}>
          {loading ? 'SAVING...' : 'ADD MY GOAL ↗'}
        </button>

        {message && <p role="status">{message}</p>}
      </form>

      <div className="goals-list">
        <h3>Your goals ({goals.length})</h3>

        {goals.length === 0 ? (
          <p className="goals-intro">Okay, what's on your mind? Let's get it out of your head and onto the list.</p>
        ) : (
          goals.map((goal) => (
            <article className="goal-card" key={goal.id}>
              <p>{goal.category} · {goal.goal_type}</p>
              <h3>{goal.title}</h3>
              <button
  type="button"
  className="share-goal-button"
  onClick={() => toggleSharing(goal.id, goal.is_public)}
>
  {goal.is_public
    ? '✓ SHARED WITH COMMUNITY'
    : '♡ SHARE WITH COMMUNITY'}
</button>
              {goal.status === 'completed' ? (
  <span className="goal-status completed">
    ✳ I DID IT!
  </span>
) : (
  <span className="goal-status ongoing">
    IN PROGRESS
  </span>
)}

              {goal.target_date && (
                <p>Target: {goal.target_date}</p>
              )}

              <div className="goal-progress-heading">
  <label>YOUR PROGRESS</label>
  <span>{goal.progress}%</span>
</div>

<div className="progress-track">
  <div
    className="progress-fill"
    style={{ width: `${goal.progress}%` }}
  />
</div>

<input
  className="goal-progress-slider"
  type="range"
  min="0"
  max="100"
  step="5"
  value={goal.progress}
  onChange={(e) =>
    updateProgress(goal.id, Number(e.target.value))
  }
/>

{goal.progress === 100 && (
  <p className="goal-complete">
    ✳ WAIT.YOU ACTUALLY DID IT!!!.
  </p>
)}

              <button
                type="button"
                onClick={() => deleteGoal(goal.id)}
              >
                DELETE GOAL
              </button>
            </article>
          ))
        )}
      </div>
    </section>
  )
}