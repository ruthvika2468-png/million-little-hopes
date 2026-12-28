
import { useEffect, useState } from 'react'
import { supabase } from './supabase'

export default function Community({ user }) {
  const [goals, setGoals] = useState([])
  const [loading, setLoading] = useState(true)
  const [category, setCategory] = useState('All')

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
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
