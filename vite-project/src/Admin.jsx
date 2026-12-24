import { useState } from 'react'
import { supabase } from './services/supabase'

export default function Admin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [orders, setOrders] = useState([])
  const [loggedIn, setLoggedIn] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
async function sendRecoveryLink() {
  if (!email) {
    setError('Enter your admin email first.')
    return
  }

  setError('')

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`
  })

  setError(
    error
      ? error.message
      : 'Recovery link sent. Check your email.'
  )
}
  async function login(e) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    const { data: admin, error: adminError } = await supabase
      .from('admin_users')
      .select('user_id')
      .eq('user_id', data.user.id)
      .maybeSingle()

    if (adminError || !admin) {
      await supabase.auth.signOut()
      setError('You are not authorized as admin.')
      setLoading(false)
      return
    }

    setLoggedIn(true)
    setLoading(false)
    loadOrders()
  }

  async function loadOrders() {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      setError(error.message)
      return
    }

    setOrders(data || [])
  }

  async function logout() {
    await supabase.auth.signOut()
    setLoggedIn(false)
    setOrders([])
  }

  if (!loggedIn) {
    return (
      <div className="admin-page">
        <h1>JUTHÉ NOIR</h1>
        <p>ADMIN LOGIN</p>

        <form onSubmit={login}>
          <input
            type="email"
            placeholder="Admin Email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />

          <button disabled={loading}>
  {loading ? 'Loading...' : 'LOGIN'}
</button>
<button type="button" onClick={sendRecoveryLink}>
  FORGOT PASSWORD?
</button>
        </form>

        {error && <p>{error}</p>}
      </div>
    )
  }

  return (
    <div className="admin-page">
      <h1>JUTHÉ NOIR</h1>
      <h2>ORDER DASHBOARD</h2>

      <button onClick={loadOrders}>REFRESH ORDERS</button>
      <button onClick={logout}>LOGOUT</button>

      {error && <p>{error}</p>}

      {orders.length === 0 ? (
        <p>No orders found.</p>
      ) : (
        orders.map(order => (
          <div className="admin-order" key={order.id}>
            <h3>Order #{order.id}</h3>
            <p>Name: {order.customer_name}</p>
            <p>Phone: {order.phone}</p>
            <p>Address: {order.address}</p>
            <p>Total: {order.total}</p>
            <p>Date: {new Date(order.created_at).toLocaleString()}</p>

            <h4>Items</h4>
            <pre>{JSON.stringify(order.items, null, 2)}</pre>
          </div>
        ))
      )}
    </div>
  )
}