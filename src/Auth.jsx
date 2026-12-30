
import { useState } from 'react'
import { supabase } from './supabase'

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true)
  const [forgotPassword, setForgotPassword] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      if (forgotPassword) {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        })

        if (error) throw error

        setMessage('Password reset link sent! Please check your email.')
      } else if (isLogin) {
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
      <h2>
        {forgotPassword
          ? 'Reset your password ♡'
          : isLogin
          ? 'Welcome back ♡'
          : 'Create your little corner ♡'}
      </h2>

      <p>
        {forgotPassword
          ? 'Enter your email and we will send you a reset link.'
          : isLogin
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

        {!forgotPassword && (
          <>
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              minLength={6}
              required
            />
          </>
        )}

        <button type="submit" disabled={loading}>
          {loading
            ? 'Please wait...'
            : forgotPassword
            ? 'Send reset link'
            : isLogin
            ? 'Log in'
            : 'Sign up'}
        </button>
      </form>

      {message && <p className="auth-message">{message}</p>}

      {isLogin && !forgotPassword && (
        <button
          className="auth-toggle"
          onClick={() => setForgotPassword(true)}
        >
          Forgot password?
        </button>
      )}

      {forgotPassword && (
        <button
          className="auth-toggle"
          onClick={() => {
            setForgotPassword(false)
            setMessage('')
          }}
        >
          Back to login
        </button>
      )}

      {!forgotPassword && (
        <button
          className="auth-toggle"
          onClick={() => {
            setIsLogin(!isLogin)
            setMessage('')
          }}
        >
          {isLogin
            ? 'New here? Create an account'
            : 'Already have an account? Log in'}
        </button>
      )}
    </div>
  )
}
