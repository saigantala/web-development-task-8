import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchProductById } from '../services/api';
import { CartContext } from '../contexts/CartContext';

function ProductDetail() {
  const { id } = useParams();
  const { addToCart } = useContext(CartContext);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchProductById(id)
      .then((data) => {
        if (active) setProduct(data);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <div className="container loader">Loading product details...</div>;
  if (error || !product) {
    return (
      <div className="container">
        <div className="error-box">{error || 'Product not found.'}</div>
        <Link to="/" className="btn btn-outline">
          Back to Products
        </Link>
      </div>
    );
  }

  const handleAdd = () => {
    addToCart({
      id: product.id,
      title: product.title,
      price: product.price,
      image: product.image,
      category: product.category,
      quantity: 1,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <div className="container">
      <Link to="/" style={{ display: 'inline-block', marginBottom: '1rem', color: 'var(--primary)', fontWeight: 600 }}>
        ← Back to Products
      </Link>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '2rem',
          background: 'var(--surface)',
          padding: '2rem',
          borderRadius: 'var(--radius)',
          border: '1px solid var(--border)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <img
            src={product.image}
            alt={product.title}
            style={{ maxHeight: '340px', maxWidth: '100%', objectFit: 'contain' }}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <span style={{ textTransform: 'uppercase', fontSize: '0.78rem', fontWeight: 700, color: 'var(--primary)' }}>
            {product.category}
          </span>
          <h1 style={{ fontSize: '1.6rem' }}>{product.title}</h1>
          <p style={{ color: '#f59e0b', fontWeight: 600 }}>
            {'★'.repeat(Math.round(product.rating?.rate || 0))} ({product.rating?.count || 0} reviews)
          </p>
          <p style={{ fontSize: '1.8rem', fontWeight: 800 }}>${product.price.toFixed(2)}</p>
          <p style={{ color: 'var(--text-muted)' }}>{product.description}</p>
          <button className="btn btn-primary" style={{ alignSelf: 'start', padding: '0.8rem 1.8rem' }} onClick={handleAdd}>
            {added ? 'Added to Cart!' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProductDetail;
