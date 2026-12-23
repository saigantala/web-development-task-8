import React from 'react';
import { useProducts } from '../hooks/useProducts';
import ProductList from '../components/ProductList/ProductList';

function Home() {
  const { products, categories, loading, error, refetch } = useProducts();

  return (
    <div className="container">
      <section style={{ marginBottom: '2rem', textAlign: 'center', padding: '2rem 1rem', background: 'var(--surface)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Welcome to ShopSphere</h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Discover curated electronics, jewelry, and fashion at unbeatable prices.
        </p>
      </section>

      {loading && <div className="loader">Loading products...</div>}

      {error && (
        <div className="error-box">
          <p>{error}</p>
          <button className="btn btn-primary" style={{ marginTop: '0.75rem' }} onClick={refetch}>
            Retry
          </button>
        </div>
      )}

      {!loading && !error && <ProductList products={products} categories={categories} />}
    </div>
  );
}

export default Home;
