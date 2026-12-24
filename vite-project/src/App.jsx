import Admin from './Admin.jsx'
import ResetPassword from './ResetPassword'
import { supabase } from './services/supabase'
import './App.css'
import { useEffect, useState } from 'react'

function App() {
    
  
  const [products, setProducts] = useState([])
  const [cart, setCart] = useState([])
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false)
  const [orderSuccess, setOrderSuccess] = useState(false)

  function updateQuantity(index, change) {
    setCart((prevCart) =>
      prevCart.map((item, i) =>
        i === index
          ? { ...item, quantity: Math.max(1, (item.quantity || 1) + change) }
          : item
      )
    )
  }
  function removeFromCart(index) {
    setCart((prevCart) =>
      prevCart.filter((item, i) => i !== index)
    )
  }
 console.log('Supabase connected:', !!supabase)
  function addToCart(product) {
  setCart((prevCart) => {
    const newCart = [...prevCart, product]
    console.log('Cart:', newCart)
    return newCart
  })
}

useEffect(() => {
  getProducts()
}, [])
async function placeOrder() {
  const { error } = await supabase
    .from('orders')
    .insert([
      {
        customer_name: document.querySelector('.cart-panel input[placeholder="Your Name"]').value,
        phone: document.querySelector('.cart-panel input[placeholder="Phone Number"]').value,
        address: document.querySelector('.cart-panel textarea').value,
        total: cart.reduce(
          (sum, item) => sum + Number(item.price) * (item.quantity || 1),
          0
        ),
        items: cart
      }
    ])

  if (error) {
  console.error('ORDER ERROR:', error.message, error.details, error.hint)
  alert(error.message)
  return
}

  setOrderSuccess(true)
  setCart([])
  setIsCheckoutOpen(false)
  setIsCartOpen(false)
}

async function getProducts() {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('id')

  if (error) {
    console.error(error)
    return
  }

  setProducts(data)
}
if (window.location.pathname === '/admin') {
  return <Admin />
}

if (window.location.pathname === '/reset-password') {
  return <ResetPassword />
}
  return (
    <>
      <>
  <div className="announcement-bar">
    ✨ FREE SHIPPING ON ORDERS OVER ৳2000
    <span>PREMIUM FASHION. TIMELESS STYLE.</span>
  </div>

  <nav className="navbar">
    <a href="/" className="brand-logo">
      <img src="/logo.png" alt="JUTHÉ NOIR" className="site-logo" />
    </a>

    <div className="nav-links">
      <a href="/">Home</a>
      <a href="#products">Shop</a>
      <a href="#categories">Categories</a>
      <a href="#footer">Contact</a>
    </div>

    <button
      className="cart"
      onClick={() => setIsCartOpen(true)}
    >
      BAG ({cart.length})
    </button>
  </nav>
</>
{isCartOpen && (
  <div className="cart-overlay">
    <div className="cart-panel">
      <button onClick={() => setIsCartOpen(false)}>
        ✕
      </button>

      <h2>YOUR CART</h2>

      {cart.map((item, index) => (
        <div className="cart-item" key={index}>
  <img src={item.image_url} alt={item.name} />
  <div>
    <h3>{item.name}</h3>
    <p>Size: {item.size}</p>
    <div className="quantity-control">
  <button onClick={() => updateQuantity(index, -1)}>
    −
  </button>

  <span>{item.quantity || 1}</span>

  <button onClick={() => updateQuantity(index, 1)}>
    +
  </button>
</div>
    <p>Price: ৳{item.price}</p>
    <button
  className="remove-btn"
  onClick={() => removeFromCart(index)}
>
  REMOVE
</button>
  </div>
</div>
      ))}

      <h3>
        Total: ৳{cart.reduce(
  (sum, item) => sum + Number(item.price) * (item.quantity || 1),
  0
)}
<button
  className="checkout-btn"
  onClick={() => {
  setIsCartOpen(false)
  setIsCheckoutOpen(true)
  
}}
>
  CHECKOUT →
</button>
      </h3>
    </div>
  </div>
)}
{isCheckoutOpen && (
  <div className="cart-overlay">
    <div className="cart-panel">
      <button onClick={() => setIsCheckoutOpen(false)}>
        ✕
      </button>

      <h2>CHECKOUT</h2>

      <input type="text" placeholder="Your Name" />
      <input type="tel" placeholder="Phone Number" />
      <textarea placeholder="Delivery Address" />

      <button onClick={placeOrder}>
  PLACE ORDER
</button>
    </div>
  </div>
)}
{orderSuccess && (
  <div className="cart-overlay">
    <div className="cart-panel">
      <h2>THANK YOU!</h2>
      <p>Your order has been placed successfully.</p>
      <h3>JUTHÉ NOIR</h3>

      <button
        onClick={() => setOrderSuccess(false)}
      >
        CONTINUE SHOPPING
      </button>
    </div>
  </div>
)}
     
<section className="hero">
  <div className="hero-content">
    <p className="hero-label">NEW COLLECTION 2026</p>

    <h1>JUTHÉ<br />NOIR.</h1>

    <h2>Wear the Elegance.</h2>

    <p className="hero-description">
      Discover premium fashion crafted for your unique style.
    </p>

    <button
      onClick={() =>
        document.querySelector('.products').scrollIntoView({
          behavior: 'smooth'
        })
      }
    >
      SHOP NOW →
    </button>
  </div>

  <div className="hero-features">
    <p>◇ Premium Quality</p>
    <p>✧ Elegant Fashion</p>
    <p>♧ Timeless Style</p>
  </div>
</section>
<section className="category-section" id="categories">
  <div className="section-heading">
    <p>EXPLORE OUR COLLECTION</p>
    <h2>SHOP BY CATEGORY</h2>
  </div>

  <div className="category-grid">
    {['MEN', 'WOMEN', 'HOODIES', 'T-SHIRTS', 'SHIRTS', 'PANTS'].map((category) => (
      <div className="category-card" key={category}>
        <h3>{category}</h3>
        <a href="#products">SHOP NOW →</a>
      </div>
    ))}
  </div>
</section>
<section className="category-section" id="categories">
  <div className="section-heading">
    <p>EXPLORE OUR COLLECTION</p>
    <h2>SHOP BY CATEGORY</h2>
  </div>

  <div className="category-grid">
    {['MEN', 'WOMEN', 'HOODIES', 'T-SHIRTS', 'SHIRTS', 'PANTS'].map((category) => (
      <div className="category-card" key={category}>
        <h3>{category}</h3>
        <a href="#products">SHOP NOW →</a>
      </div>
    ))}
  </div>
</section>
<section className="products" id="products">
  <div className="section-heading">
    <p>CURATED WITH ELEGANCE</p>
    <h2>THE FORMAL EDIT.</h2>
    <span>Discover timeless pieces for every occasion.</span>
  </div>

  <div className="product-grid">
    {products.map((product) => (
      <div className="product-card" key={product.id}>
        <div className="product-image">
          {product.image_url ? (
            <img src={product.image_url} alt={product.name} />
          ) : (
            <span>{product.id}</span>
          )}
        </div>

        <h3>{product.name}</h3>
        <p>{product.description}</p>
        <h4>৳{product.price}</h4>

        <select className="size-select" defaultValue="M">
          <option value="S">Size S</option>
          <option value="M">Size M</option>
          <option value="L">Size L</option>
          <option value="XL">Size XL</option>
        </select>

        <button
          className="add-cart"
          onClick={(e) => {
            const size = e.target.parentElement.querySelector('.size-select').value
            setCart((prevCart) => [
              ...prevCart,
              { ...product, size, quantity: 1 }
            ])
          }}
        >
          ADD TO CART
        </button>
      </div>
    ))}
  </div>
</section>


<footer className="footer">
  <img src="/logo.png" alt="JUTHÉ NOIR Logo" className="site-logo" />
  <p>Wear Your Space.</p>

  <div className="footer-links">
    <a href="/">Home</a>
    <a href="/shop">Shop</a>
    <a href="/about">About</a>
    <a href="/contact">Contact</a>
  </div>

  <p className="copyright">
    © 2026 SQUARE FEET. All Rights Reserved.
  </p>
</footer>


    </>
  )
}

export default App

