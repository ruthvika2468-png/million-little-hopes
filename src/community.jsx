
import { useEffect, useState } from 'react'
import { supabase } from './supabase'

export default function Community({ user }) {
  const [goals, setGoals] = useState([])
  const [loading, setLoading] = useState(true)
  const [category, setCategory] = useState('All')
  const [comments, setComments] = useState({})
  const [newComments, setNewComments] = useState({})
  const [sendingComment, setSendingComment] = useState({})

  async function fetchCommunity() {
    setLoading(true)

    const { data, error } = await supabase
      .from('goals')
      .select('id, title, category, goal_type, progress, created_at, user_id')
      .eq('is_public', true)
      .order('created_at', { ascending: false })

    if (error) {
      console.error(error)
      setGoals([])
    } else {
      setGoals(data || [])
    }

    setLoading(false)
  }
async function fetchComments(goalId) {
  const { data, error } = await supabase
    .from('goal_comments')
    .select('*')
    .eq('goal_id', goalId)
    .order('created_at', { ascending: true })

  if (error) {
    console.error(error)
    return
  }

  setComments(current => ({
    ...current,
    [goalId]: data || []
  }))
}
async function addComment(e, goalId) {
  e.preventDefault()

  const commentText = newComments[goalId]?.trim()

  if (!commentText) return

  if (!user) {
    alert('Please log in to encourage someone. ♡')
    return
  }

  setSendingComment(current => ({
    ...current,
    [goalId]: true
  }))

  const { data, error } = await supabase
    .from('goal_comments')
    .insert({
      goal_id: goalId,
      user_id: user.id,
      comment: commentText
    })
    .select()
    .single()

  if (error) {
    alert(error.message)
  } else {
    setComments(current => ({
      ...current,
      [goalId]: [...(current[goalId] || []), data]
    }))

    setNewComments(current => ({
      ...current,
      [goalId]: ''
    }))
  }

  setSendingComment(current => ({
    ...current,
    [goalId]: false
  }))
}
async function deleteComment(commentId, goalId) {
  const confirmed = window.confirm(
    'Would you like to delete this comment?'
  )

  if (!confirmed) return

  const { error } = await supabase
    .from('goal_comments')
    .delete()
    .eq('id', commentId)
    .eq('user_id', user.id)

  if (error) {
    alert(error.message)
    return
  }

  setComments(current => ({
    ...current,
    [goalId]: (current[goalId] || []).filter(
      item => item.id !== commentId
    )
  }))
}
  useEffect(() => {
    fetchCommunity()
  }, [])

  const categories = [
    'All',
    'Personal growth',
    'Career and education',
    'Health and happiness',
    'Creativity and art',
    'Love and relationships',
    'Travel and adventure',
    'Other'
  ]

  const filteredGoals = category === 'All'
    ? goals
    : goals.filter(goal => goal.category === category)

  return (
    <main className="community-page">
      <section className="community-hero">
        <p className="eyebrow">BETTER, TOGETHER</p>
        <h1>Little steps.<br /><span>Shared dreams.</span></h1>
        <p>
          Find people working towards things that matter to you.
          Encourage each other, learn together and grow together.
        </p>

        <div className="community-stats">
          <div>
            <strong>{goals.length}</strong>
            <span>SHARED GOALS</span>
          </div>
          <div>
            <strong>{new Set(goals.map(g => g.user_id)).size}</strong>
            <span>GOAL CREATORS</span>
          </div>
        </div>
      </section>

      <section className="community-feed">
        <div className="section-heading">
          <div>
            <p className="eyebrow">THE COMMUNITY</p>
            <h2>Dreaming together.</h2>
          </div>
          <button onClick={fetchCommunity}>↻ REFRESH</button>
        </div>

        <div className="category-filters">
          {categories.map(item => (
            <button
              key={item}
              className={category === item ? 'filter-button active' : 'filter-button'}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>

        {loading ? (
          <p>Finding little dreams...</p>
        ) : filteredGoals.length === 0 ? (
          <div className="community-empty">
            <span>✳</span>
            <h2>It's a little quiet here.</h2>
            <p>
              Be one of the first to share a goal.
              Someone might be dreaming of the same thing.
            </p>
          </div>
        ) : (
          <div className="community-grid">
            {filteredGoals.map(goal => (
              <article className="community-card" key={goal.id}>
                <p className="eyebrow">{goal.category}</p>
                <h3>{goal.title}</h3>
                <p>Someone is working towards this dream ♡</p>

                <div className="community-progress">
                  <span>SHARED PROGRESS</span>
                  <strong>{goal.progress || 0}%</strong>
                </div>

                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${goal.progress || 0}%` }}
                  />
                </div>

                {goal.user_id === user?.id && (
                  <span className="goal-status ongoing">
                    YOUR GOAL
                  </span>
                )}
                <div className="goal-comments">
  <h4>Leave a little encouragement ♡</h4>

  <form onSubmit={e => addComment(e, goal.id)}>
    <input
      type="text"
      value={newComments[goal.id] || ''}
      onChange={e =>
        setNewComments(current => ({
          ...current,
          [goal.id]: e.target.value
        }))
      }
      placeholder="Write something kind..."
      maxLength={500}
      required
    />

    <button
      type="submit"
      disabled={!!sendingComment[goal.id]}
    >
      {sendingComment[goal.id] ? 'SENDING...' : 'SEND ↗'}
    </button>
  </form>

  <button
    type="button"
    className="view-comments-button"
    onClick={() => fetchComments(goal.id)}
  >
    {comments[goal.id] ? 'REFRESH COMMENTS' : 'VIEW ENCOURAGEMENTS'}
  </button>

  {comments[goal.id]?.map(item => (
  <div className="community-comment" key={item.id}>
    <p>{item.comment}</p>

    <span>
      {new Date(item.created_at).toLocaleDateString('en-IN')}
    </span>

    {item.user_id === user?.id && (
      <button
        type="button"
        className="delete-comment-button"
        onClick={() => deleteComment(item.id, goal.id)}
      >
        DELETE
      </button>
    )}
  </div>
))}
</div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
