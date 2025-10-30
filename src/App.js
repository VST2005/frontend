import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState({ items: [], total: 0 });
  const [showCart, setShowCart] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [checkoutData, setCheckoutData] = useState({ name: '', email: '' });
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    const response = await fetch('http://localhost:5000/api/products');
    const data = await response.json();
    setProducts(data);
  };

  const addToCart = async (productId) => {
    await fetch('http://localhost:5000/api/cart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId, qty: 1 }),
    });
    fetchCart();
  };

  const fetchCart = async () => {
    const response = await fetch('http://localhost:5000/api/cart');
    const data = await response.json();
    setCart(data);
  };

  const removeFromCart = async (itemId) => {
    await fetch(`http://localhost:5000/api/cart/${itemId}`, {
      method: 'DELETE',
    });
    fetchCart();
  };

  const handleCheckout = async () => {
    const response = await fetch('http://localhost:5000/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cartItems: cart.items }),
    });
    const data = await response.json();
    setReceipt(data);
    setShowCheckout(false);
    setCart({ items: [], total: 0 });
  };

  return (
    <div className="App">
      <header>
        <h1>Mock E-Com Cart </h1>
        <button onClick={() => setShowCart(!showCart)}>
          Cart ({cart.items.length})
        </button>
      </header>

      {!showCart && !showCheckout && !receipt && (
        <div className="products">
          <h2>Products</h2>
          <div className="product-grid">
            {products.map((product) => (
              <div key={product._id} className="product-card">
                <h3>{product.name}</h3>
                <p>${product.price}</p>
                <button onClick={() => addToCart(product._id)}>Add to Cart</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {showCart && (
        <div className="cart">
          <h2>Cart</h2>
          {cart.items.map((item) => (
            <div key={item._id} className="cart-item">
              <span>{item.productId.name} - ${item.productId.price} x {item.quantity}</span>
              <button onClick={() => removeFromCart(item._id)}>Remove</button>
            </div>
          ))}
          <p>Total: ${cart.total}</p>
          <button onClick={() => setShowCart(false)}>Continue Shopping</button>
          <button onClick={() => setShowCheckout(true)}>Checkout</button>
        </div>
      )}

      {showCheckout && (
        <div className="checkout">
          <h2>Checkout</h2>
          <form onSubmit={(e) => { e.preventDefault(); handleCheckout(); }}>
            <input
              type="text"
              placeholder="Name"
              value={checkoutData.name}
              onChange={(e) => setCheckoutData({ ...checkoutData, name: e.target.value })}
              required
            />
            <input
              type="email"
              placeholder="Email"
              value={checkoutData.email}
              onChange={(e) => setCheckoutData({ ...checkoutData, email: e.target.value })}
              required
            />
            <button type="submit">Complete Purchase</button>
          </form>
          <button onClick={() => setShowCheckout(false)}>Back to Cart</button>
        </div>
      )}

      {receipt && (
        <div className="receipt">
          <h2>Receipt</h2>
          <p>Total: ${receipt.total}</p>
          <p>Timestamp: {new Date(receipt.timestamp).toLocaleString()}</p>
          <h3>Items:</h3>
          <ul>
            {receipt.items.map((item, index) => (
              <li key={index}>{item.productId.name} - ${item.productId.price} x {item.quantity}</li>
            ))}
          </ul>
          <button onClick={() => setReceipt(null)}>Shop Again</button>
        </div>
      )}
    </div>
  );
}

export default App;
