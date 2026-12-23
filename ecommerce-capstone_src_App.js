import React, { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar/Navbar';

const Home = lazy(() => import('./pages/Home'));
const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const CartPage = lazy(() => import('./pages/CartPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));

function App() {
  return (
    <div className="app-wrapper">
      <Navbar />
      <main>
        <Suspense fallback={<div className="loader">Loading page...</div>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route
              path="*"
              element={
                <div className="container" style={{ textAlign: 'center', padding: '4rem 1rem' }}>
                  <h2>404 - Page Not Found</h2>
                </div>
              }
            />
          </Routes>
        </Suspense>
      </main>
      <footer className="footer">
        <p>© {new Date().getFullYear()} ShopSphere E-commerce Capstone Project</p>
      </footer>
    </div>
  );
}

export default App;
