
import { useState } from 'react'
import { supabase } from './supabase'

export default function ResetPassword() {
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setMessage('')

    if (password !== confirmPassword) {
      setMessage('Passwords do not match.')
      return
    }

    if (password.length < 6) {
      setMessage('Password must be at least 6 characters.')
      return
    }

    setLoading(true)

    const { error } = await supabase.auth.updateUser({
      password: password
    })

    setLoading(false)

    if (error) {
      setMessage(error.message)
    } else {
      setMessage('Your password has been updated! You can now log in.')
      setPassword('')
      setConfirmPassword('')
    }
  }

  return (
    <div className="auth-container">
      <h2>Choose a new password ♡</h2>
      <p>Create a new password for your account.</p>

      <form onSubmit={handleSubmit} className="auth-form">
        <label>New password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="At least 6 characters"
          minLength={6}
          required
        />

        <label>Confirm new password</label>
        <input
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Enter your password again"
          minLength={6}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? 'Updating...' : 'Update password'}
        </button>
      </form>

      {message && <p className="auth-message">{message}</p>}
    </div>
  )
}
