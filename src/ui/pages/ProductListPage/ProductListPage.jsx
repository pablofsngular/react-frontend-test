import { ProductCard } from '../../components/ProductCard/ProductCard.jsx';
import {
  CatalogSkeleton,
  StateFeedback,
} from '../../components/StateFeedback/StateFeedback.jsx';
import { useProducts } from '../../hooks/useProducts.js';
import styles from './ProductListPage.module.css';

export function ProductListPage({ repository }) {
  const { products, isLoading, isSlowLoad, error, reload } = useProducts({
    repository,
  });

  return (
    <section className={styles.page} aria-label="Listado de productos">
      <div className={styles.toolbar}>
        <div className={styles.headingGroup}>
          <h1 className={styles.title}>Catálogo de dispositivos</h1>
          {!isLoading && !error && (
            <p className={styles.counter}>
              {products.length === 1
                ? '1 dispositivo disponible'
                : `${products.length} dispositivos disponibles`}
            </p>
          )}
        </div>
      </div>

      {isLoading && <CatalogSkeleton count={8} isSlowLoad={isSlowLoad} />}

      {!isLoading && error && (
        <StateFeedback
          tone="error"
          title="No pudimos cargar los dispositivos"
          description={error}
          actionLabel="Reintentar"
          onAction={() => reload({ forceRefresh: true })}
        />
      )}

      {!isLoading && !error && products.length === 0 && (
        <StateFeedback
          title="Catálogo vacío"
          description="No hay dispositivos disponibles en este momento."
          actionLabel="Actualizar catálogo"
          onAction={() => reload({ forceRefresh: true })}
        />
      )}

      {!isLoading && !error && products.length > 0 && (
        <ul className={styles.grid}>
          {products.map((product) => (
            <li key={product.id} className={styles.gridItem}>
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
