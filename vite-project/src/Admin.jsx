
import { useState } from 'react'
import { supabase } from './services/supabase'

export default function Admin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [orders, setOrders] = useState([])
  const [products, setProducts] = useState([])
  const [loggedIn, setLoggedIn] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [editingId, setEditingId] = useState(null)

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [imageUrl, setImageUrl] = useState('')

  async function sendRecoveryLink() {
    if (!email) {
      setError('Enter your admin email first.')
      return
    }

    setError('')

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`
    })

    setError(error ? error.message : 'Recovery link sent. Check your email.')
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
    loadProducts()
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

  async function loadProducts() {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('id')

    if (error) {
      setError(error.message)
      return
    }

    setProducts(data || [])
  }

  function clearForm() {
    setName('')
    setDescription('')
    setPrice('')
    setImageUrl('')
    setEditingId(null)
  }

  async function saveProduct(e) {
    e.preventDefault()
    setError('')

    const productData = {
      name: name.trim(),
      description: description.trim(),
      price: Number(price),
      image_url: imageUrl.trim()
    }

    if (!productData.name || !price || !Number.isFinite(productData.price) || productData.price <= 0) {
      setError('Enter a valid product name and price.')
      return
    }

    setLoading(true)

    let result

    if (editingId !== null) {
      result = await supabase
        .from('products')
        .update(productData)
        .eq('id', editingId)
    } else {
      result = await supabase
        .from('products')
        .insert([productData])
    }

    if (result.error) {
      setError(result.error.message)
      setLoading(false)
      return
    }

    clearForm()
    await loadProducts()
    setLoading(false)
    alert(editingId !== null ? 'Product updated!' : 'Product added!')
  }

  function editProduct(product) {
    setEditingId(product.id)
    setName(product.name || '')
    setDescription(product.description || '')
    setPrice(String(product.price ?? ''))
    setImageUrl(product.image_url || '')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function deleteProduct(id) {
    if (!window.confirm('Are you sure you want to delete this product?')) {
      return
    }

    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id)

    if (error) {
      setError(error.message)
      return
    }

    if (editingId === id) clearForm()

    await loadProducts()
    alert('Product deleted!')
  }

  async function logout() {
    await supabase.auth.signOut()
    setLoggedIn(false)
    setOrders([])
    setProducts([])
    clearForm()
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
      <h2>ADMIN DASHBOARD</h2>

      <button onClick={loadOrders}>REFRESH ORDERS</button>
      <button onClick={loadProducts}>REFRESH PRODUCTS</button>
      <button onClick={logout}>LOGOUT</button>

      {error && <p>{error}</p>}

      <hr />

      <h2>{editingId !== null ? 'EDIT PRODUCT' : 'ADD NEW PRODUCT'}</h2>

      <form onSubmit={saveProduct}>
        <input
          type="text"
          placeholder="Product Name"
          value={name}
          onChange={e => setName(e.target.value)}
          required
        />

        <textarea
          placeholder="Product Description"
          value={description}
          onChange={e => setDescription(e.target.value)}
        />

        <input
          type="number"
          placeholder="Product Price"
          value={price}
          onChange={e => setPrice(e.target.value)}
          min="0.01"
          step="0.01"
          required
        />

        <input
          type="url"
          placeholder="Product Image URL"
          value={imageUrl}
          onChange={e => setImageUrl(e.target.value)}
        />

        <button type="submit" disabled={loading}>
          {loading ? 'SAVING...' : editingId !== null ? 'UPDATE PRODUCT' : 'ADD PRODUCT'}
        </button>

        {editingId !== null && (
          <button type="button" onClick={clearForm}>
            CANCEL EDIT
          </button>
        )}
      </form>

      <hr />

      <h2>PRODUCT MANAGEMENT ({products.length})</h2>

      {products.map(product => (
        <div className="admin-order" key={product.id}>
          {product.image_url && (
            <img
              src={product.image_url}
              alt={product.name}
              style={{ width: '120px', height: '140px', objectFit: 'cover' }}
            />
          )}

          <h3>{product.name}</h3>
          <p>{product.description}</p>
          <p>Price: ৳{product.price}</p>

          <button onClick={() => editProduct(product)}>
            EDIT
          </button>

          <button onClick={() => deleteProduct(product.id)}>
            DELETE
          </button>
        </div>
      ))}

      <hr />

      <h2>ORDER DASHBOARD</h2>

      {orders.length === 0 ? (
        <p>No orders found.</p>
      ) : (
        orders.map(order => (
          <div className="admin-order" key={order.id}>
            <h3>Order #{order.id}</h3>
            <p>Name: {order.customer_name}</p>
            <p>Phone: {order.phone}</p>
            <p>Address: {order.address}</p>
            <p>Total: ৳{order.total}</p>
            <p>Date: {new Date(order.created_at).toLocaleString()}</p>

            <h4>Items</h4>
            <pre>{JSON.stringify(order.items, null, 2)}</pre>
          </div>
        ))
      )}
    </div>
  )
}
