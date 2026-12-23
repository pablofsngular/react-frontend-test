import { CartProvider } from './state/index.js';
import { Header } from './ui/components/Header/Header.jsx';
import styles from './App.module.css';

export function App() {
  return (
    <CartProvider>
      <div className={styles.shell}>
        <Header />

        <main className={styles.main}>
          <section className={styles.welcome}>
            <h1 className={styles.title}>Catálogo de dispositivos móviles</h1>
            <p className={styles.subtitle}>
              Aplicación SPA en React + JavaScript ES6 en construcción evolutiva.
            </p>
          </section>
        </main>
      </div>
    </CartProvider>
  );
}

export default App;
