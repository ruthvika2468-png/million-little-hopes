import { useState } from 'react'
import { supabase } from './supabase'

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })
        if (error) throw error
        setMessage('Welcome back!')
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
        })
        if (error) throw error
        setMessage('Check your email to confirm your account!')
      }
    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-container">
      <h2>{isLogin ? 'Welcome back ♡' : 'Create your little corner ♡'}</h2>
      <p>
        {isLogin
          ? 'Your dreams are waiting for you.'
          : 'A little space for everything you dream of.'}
      </p>

      <form onSubmit={handleSubmit} className="auth-form">
        <label>Email address</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          required
        />

        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="At least 6 characters"
          minLength={6}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? 'Please wait...' : isLogin ? 'Log in' : 'Sign up'}
        </button>
      </form>

      {message && <p className="auth-message">{message}</p>}

      <button
        className="auth-toggle"
        onClick={() => {
          setIsLogin(!isLogin)
          setMessage('')
        }}
      >
        {isLogin
          ? "New here? Create an account"
          : 'Already have an account? Log in'}
      </button>
    </div>
  )
}