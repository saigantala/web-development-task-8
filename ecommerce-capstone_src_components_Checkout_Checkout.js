import React, { useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { CartContext } from '../../contexts/CartContext';
import './Checkout.css';

function Checkout() {
  const { cartItems, subtotal, clearCart } = useContext(CartContext);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    address: '',
    city: '',
    zip: '',
    cardNumber: '',
  });
  const [errors, setErrors] = useState({});
  const [orderPlaced, setOrderPlaced] = useState(null);

  const shipping = subtotal > 100 ? 0 : 9.99;
  const total = subtotal + shipping;

  const validate = () => {
    const newErrors = {};
    if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required.';
    if (!/^\S+@\S+\.\S+$/.test(formData.email)) newErrors.email = 'Enter a valid email address.';
    if (!formData.address.trim()) newErrors.address = 'Shipping address is required.';
    if (!formData.city.trim()) newErrors.city = 'City is required.';
    if (!/^\d{5,6}$/.test(formData.zip)) newErrors.zip = 'Enter a valid 5-6 digit ZIP/Postal code.';
    if (!/^\d{12,16}$/.test(formData.cardNumber.replace(/\s+/g, ''))) {
      newErrors.cardNumber = 'Enter a valid 12-16 digit card number.';
    }
    return newErrors;
  };

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors((prev) => ({ ...prev, [e.target.name]: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setOrderPlaced({
      orderId: `SS-${Math.floor(100000 + Math.random() * 900000)}`,
      total,
      email: formData.email,
    });
    clearCart();
  };

  if (orderPlaced) {
    return (
      <div className="order-success">
        <h2>Order Confirmed!</h2>
        <p>
          Thank you for shopping with ShopSphere. Order <strong>{orderPlaced.orderId}</strong> for{' '}
          <strong>${orderPlaced.total.toFixed(2)}</strong> has been placed.
        </p>
        <p>A confirmation receipt was sent to {orderPlaced.email}.</p>
        <Link to="/" className="btn btn-primary">
          Back to Store
        </Link>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="order-success">
        <h2>Nothing to check out</h2>
        <p>Your shopping cart is currently empty.</p>
        <Link to="/" className="btn btn-primary">
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="checkout-grid">
      <form className="checkout-form" onSubmit={handleSubmit} noValidate>
        <h2>Shipping & Payment</h2>

        <div className="form-group">
          <label>Full Name</label>
          <input name="fullName" value={formData.fullName} onChange={handleChange} />
          {errors.fullName && <span className="error-text">{errors.fullName}</span>}
        </div>

        <div className="form-group">
          <label>Email Address</label>
          <input type="email" name="email" value={formData.email} onChange={handleChange} />
          {errors.email && <span className="error-text">{errors.email}</span>}
        </div>

        <div className="form-group">
          <label>Street Address</label>
          <input name="address" value={formData.address} onChange={handleChange} />
          {errors.address && <span className="error-text">{errors.address}</span>}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>City</label>
            <input name="city" value={formData.city} onChange={handleChange} />
            {errors.city && <span className="error-text">{errors.city}</span>}
          </div>

          <div className="form-group">
            <label>ZIP / Postal Code</label>
            <input name="zip" value={formData.zip} onChange={handleChange} />
            {errors.zip && <span className="error-text">{errors.zip}</span>}
          </div>
        </div>

        <div className="form-group">
          <label>Card Number (Simulated)</label>
          <input
            name="cardNumber"
            placeholder="4242424242424242"
            value={formData.cardNumber}
            onChange={handleChange}
          />
          {errors.cardNumber && <span className="error-text">{errors.cardNumber}</span>}
        </div>

        <button type="submit" className="btn btn-primary btn-block">
          Place Order (${total.toFixed(2)})
        </button>
      </form>

      <aside className="checkout-summary">
        <h3>Order Summary ({cartItems.length} items)</h3>
        {cartItems.map((item) => (
          <div key={item.id} className="checkout-item">
            <span>
              {item.title.slice(0, 28)}... × {item.quantity}
            </span>
            <span>${(item.price * item.quantity).toFixed(2)}</span>
          </div>
        ))}
        <hr />
        <div className="checkout-item">
          <span>Shipping</span>
          <span>{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</span>
        </div>
        <div className="checkout-item total">
          <span>Total</span>
          <span>${total.toFixed(2)}</span>
        </div>
      </aside>
    </div>
  );
}

export default Checkout;
