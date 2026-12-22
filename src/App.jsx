import styles from './App.module.css';

export function App() {
  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <span className={styles.brand}>MobileStore</span>
        </div>
      </header>

      <main className={styles.main}>
        <section className={styles.welcome}>
          <h1 className={styles.title}>Catálogo de dispositivos móviles</h1>
          <p className={styles.subtitle}>
            Aplicación SPA en React + JavaScript ES6 en construcción evolutiva.
          </p>
        </section>
      </main>
    </div>
  );
}

export default App;
