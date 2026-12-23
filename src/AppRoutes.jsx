import { useEffect, useState } from 'react';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Breadcrumbs } from './ui/components/Breadcrumbs/Breadcrumbs.jsx';
import { Header } from './ui/components/Header/Header.jsx';
import { ProductDetailPage } from './ui/pages/ProductDetailPage/ProductDetailPage.jsx';
import { ProductListPage } from './ui/pages/ProductListPage/ProductListPage.jsx';
import styles from './App.module.css';

export function AppRoutes({ productRepository }) {
  const location = useLocation();
  const [activeProduct, setActiveProduct] = useState(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo(0, 0);
    }
  }, [location.pathname]);

  return (
    <div className={styles.shell}>
      <Header
        renderBrandLink={({ className, children }) => (
          <Link to="/" className={className} aria-label="Ir al inicio">
            {children}
          </Link>
        )}
        breadcrumbs={
          <Breadcrumbs
            activeProduct={activeProduct}
            repository={productRepository}
          />
        }
      />

      <main className={styles.main}>
        <Routes>
          <Route
            path="/"
            element={<ProductListPage repository={productRepository} />}
          />
          <Route
            path="/product/:id"
            element={
              <ProductDetailPage
                repository={productRepository}
                onProductLoaded={setActiveProduct}
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
