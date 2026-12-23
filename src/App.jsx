import { BrowserRouter } from 'react-router-dom';
import { CartProvider } from './state/index.js';
import { Header } from './ui/components/Header/Header.jsx';
import { ProductListPage } from './ui/pages/ProductListPage/ProductListPage.jsx';
import styles from './App.module.css';

export function App({ productRepository, cartApiImpl, cartStorage }) {
  return (
    <BrowserRouter>
      <CartProvider cartApiImpl={cartApiImpl} cartStorage={cartStorage}>
        <div className={styles.shell}>
          <Header />

          <main className={styles.main}>
            <ProductListPage repository={productRepository} />
          </main>
        </div>
      </CartProvider>
    </BrowserRouter>
  );
}

export default App;
