
import { useEffect, useState } from 'react'
import { Routes, Route, NavLink, Navigate } from 'react-router-dom'
import { supabase } from './supabase'
import Home from './Home'
import Goals from './Goals'
import Auth from './Auth'
import './App.css'
import Community from './community.jsx'

function Dashboard({ user }) {
  return (
    <main className="page-container">
      <p className="eyebrow">YOUR PERSONAL SPACE</p>
      <h1>Welcome back ♡</h1>
      <p>Small steps. Big possibilities.</p>
      <Goals user={user} />
    </main>
  )
}

function Community() {
  return (
    <main className="page-container">
      <p className="eyebrow">GROWING TOGETHER</p>
      <h1>Community ♡</h1>
      <p>Find people who are working towards goals like yours.</p>
      <p>Our community is coming together. Stay tuned!</p>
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
        <Route path="/community" element={<Community user={user} />} />
        <Route path="/profile" element={
          user ? <Profile user={user} /> : <Navigate to="/login" />
        } />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </>
  )
}

export default App
