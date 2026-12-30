
import { useEffect, useState } from 'react'
import { Routes, Route, NavLink, Navigate } from 'react-router-dom'
import { supabase } from './supabase'
import Home from './Home'
import Goals from './Goals'
import Auth from './Auth'
import './App.css'
import CommunityPage from './community.jsx'
import ResetPassword from './ResetPassword'


function Dashboard({ user }) {
  const [goals, setGoals] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchGoals() {
      const { data, error } = await supabase
        .from('goals')
        .select('id, title, progress, target_date, status')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (!error) setGoals(data || [])
      setLoading(false)
    }

    fetchGoals()
  }, [user.id])

  const completed = goals.filter(
    goal => goal.progress === 100
  ).length

  const active = goals.length - completed

  return (
    <main className="dashboard-page">
      <section className="page-heading">
        <p className="eyebrow">YOUR PERSONAL SPACE</p>
        <h1>Welcome back ♡</h1>
        <p>Small steps. Big possibilities.</p>
      </section>

      {loading ? (
        <p>Loading your progress...</p>
      ) : (
        <>
          <section className="dashboard-stats">
            <article>
              <span>YOUR GOALS</span>
              <strong>{goals.length}</strong>
            </article>
            <article>
              <span>IN PROGRESS</span>
              <strong>{active}</strong>
            </article>
            <article>
              <span>COMPLETED</span>
              <strong>{completed}</strong>
            </article>
          </section>

          <section className="dashboard-recent">
            <h2>Your current dreams</h2>

            {goals.length === 0 ? (
              <p>You haven't added a goal yet. Start with one little step ♡</p>
            ) : (
              goals.slice(0, 4).map(goal => (
                <article className="dashboard-goal" key={goal.id}>
                  <div>
                    <h3>{goal.title}</h3>
                    <span>{goal.progress || 0}% completed</span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${goal.progress || 0}%` }}
                    />
                  </div>
                </article>
              ))
            )}
          </section>
        </>
      )}
    </main>
  )
}




function Profile({ user }) {
  return (
    <main className="page-container">
      <p className="eyebrow">YOUR LITTLE CORNER</p>
      <h1>Your profile ♡</h1>
      <p>{user.email}</p>
    </main>
  )
}

function App() {
  const [user, setUser] = useState(null)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setChecking(false)
    })

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  async function logout() {
    await supabase.auth.signOut()
  }

  if (checking) return <p>Loading...</p>

  return (
    <>
      <nav className="navbar">
        <NavLink to="/" className="logo">
          A MILLION LITTLE HOPES<span>.</span>
        </NavLink>

        <div className="nav-links">
          {user ? (
            <>
              <NavLink to="/dashboard">DASHBOARD</NavLink>
              <NavLink to="/goals">MY GOALS</NavLink>
              <NavLink to="/community">COMMUNITY</NavLink>
              <NavLink to="/profile">PROFILE</NavLink>
              <button className="nav-link" onClick={logout}>
                LOG OUT
              </button>
            </>
          ) : (
            <>
              <NavLink to="/">HOME</NavLink>
              <NavLink to="/community">COMMUNITY</NavLink>
              <NavLink to="/login">LOG IN ↗</NavLink>
            </>
          )}
        </div>
      </nav>

      <Routes>
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/" element={<Home />} />
        <Route path="/login" element={
          user ? <Navigate to="/dashboard" /> : <Auth />
        } />
        <Route path="/dashboard" element={
          user ? <Dashboard user={user} /> : <Navigate to="/login" />
        } />
        <Route path="/goals" element={
          user ? <Goals user={user} /> : <Navigate to="/login" />
        } />
        <Route path="/community" element={<CommunityPage user={user} />} />
        <Route path="/profile" element={
          user ? <Profile user={user} /> : <Navigate to="/login" />
        } />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </>
  )
}

export default App
