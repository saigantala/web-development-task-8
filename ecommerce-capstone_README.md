# ShopSphere - Week 8 Capstone Project

A complete, responsive E-commerce Frontend Application built with **React**, **React Router**, **Context API**, and **FakeStoreAPI**.

## Features
- **Product Catalog:** Live data from FakeStoreAPI with search, category filter, and sorting.
- **Product Details:** Dedicated product view with full description, rating, and add-to-cart action.
- **Shopping Cart:** Persistent cart state saved to `localStorage` with quantity controls and removal.
- **User Authentication Simulation:** Register/Login flow backed by `localStorage` protecting the checkout page.
- **Checkout Process:** Form validation, shipping calculation, order summary, and confirmation screen.
- **Performance Optimizations:** Route-based code splitting with `React.lazy` & `Suspense`, plus lazy-loaded product images.

## Project Structure
```text
src/
├── App.js
├── index.js
├── components/
│   ├── Navbar/
│   ├── ProductList/
│   ├── ProductCard/
│   ├── Cart/
│   └── Checkout/
├── pages/
│   ├── Home.js
│   ├── ProductDetail.js
│   ├── CartPage.js
│   └── CheckoutPage.js
├── contexts/
│   ├── CartContext.js
│   └── AuthContext.js
├── hooks/
│   └── useProducts.js
├── services/
│   └── api.js
└── styles/
    └── global.css
public/
└── index.html
package.json
README.md
```

## Setup & Installation
1. Install dependencies:
   ```bash
   npm install
   ```
2. Run the development server:
   ```bash
   npm start
   ```
3. Build for production:
   ```bash
   npm run build
   ```

## Demo Credentials
- **Email:** `demo@shopsphere.com`
- **Password:** `demo123`
