
import { useState } from 'react'
import { supabase } from './services/supabase'

export default function ResetPassword() {
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  async function updatePassword(e) {
    e.preventDefault()

    const { error } = await supabase.auth.updateUser({
      password
    })

    setMessage(
      error ? error.message : 'Password updated successfully!'
    )
  }

  return (
    <div className="admin-page">
      <h1>JUTHÉ NOIR</h1>
      <h2>RESET PASSWORD</h2>

      <form onSubmit={updatePassword}>
        <input
          type="password"
          placeholder="New Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          minLength={8}
          required
        />
        <button type="submit">UPDATE PASSWORD</button>
      </form>

      <p>{message}</p>
    </div>
  )
}
