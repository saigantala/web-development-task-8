import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { CartContext } from '../../contexts/CartContext';
import './Cart.css';

function Cart() {
  const { cartItems, updateQuantity, removeFromCart, clearCart, subtotal } =
    useContext(CartContext);

  if (cartItems.length === 0) {
    return (
      <div className="cart-empty">
        <h2>Your cart is empty</h2>
        <p>Explore our catalog and add items to your cart.</p>
        <Link to="/" className="btn btn-primary">
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="cart-layout">
      <div className="cart-items">
        {cartItems.map((item) => (
          <div key={item.id} className="cart-item">
            <img src={item.image} alt={item.title} className="cart-item-img" />
            <div className="cart-item-details">
              <Link to={`/product/${item.id}`} className="cart-item-title">
                {item.title}
              </Link>
              <p className="cart-item-price">${item.price.toFixed(2)}</p>
            </div>

            <div className="cart-qty-controls">
              <button
                className="btn btn-outline btn-sm"
                onClick={() => updateQuantity(item.id, item.quantity - 1)}
              >
                -
              </button>
              <span>{item.quantity}</span>
              <button
                className="btn btn-outline btn-sm"
                onClick={() => updateQuantity(item.id, item.quantity + 1)}
              >
                +
              </button>
            </div>

            <div className="cart-item-total">
              ${(item.price * item.quantity).toFixed(2)}
            </div>

            <button
              className="btn btn-danger btn-sm"
              onClick={() => removeFromCart(item.id)}
            >
              Remove
            </button>
          </div>
        ))}

        <button className="btn btn-outline" onClick={clearCart}>
          Clear Cart
        </button>
      </div>

      <aside className="cart-summary">
        <h3>Order Summary</h3>
        <div className="summary-row">
          <span>Subtotal</span>
          <span>${subtotal.toFixed(2)}</span>
        </div>
        <div className="summary-row">
          <span>Shipping</span>
          <span>{subtotal > 100 ? 'Free' : '$9.99'}</span>
        </div>
        <hr />
        <div className="summary-row summary-total">
          <span>Total</span>
          <span>${(subtotal + (subtotal > 100 ? 0 : 9.99)).toFixed(2)}</span>
        </div>
        <Link to="/checkout" className="btn btn-primary btn-block">
          Proceed to Checkout
        </Link>
      </aside>
    </div>
  );
}

export default Cart;
