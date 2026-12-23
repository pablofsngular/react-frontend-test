import { useMemo, useState } from 'react';
import { filterProducts } from '../../../domain/filterProducts.js';
import { ProductCard } from '../../components/ProductCard/ProductCard.jsx';
import { SearchBar } from '../../components/SearchBar/SearchBar.jsx';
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
  const [query, setQuery] = useState('');

  const filteredProducts = useMemo(
    () => filterProducts(products, query),
    [products, query],
  );

  const trimmedQuery = query.trim();
  const isFiltering = trimmedQuery.length > 0;

  return (
    <section className={styles.page} aria-label="Listado de productos">
      <div className={styles.toolbar}>
        <div className={styles.headingGroup}>
          <h1 className={styles.title}>Catálogo de dispositivos</h1>
          {!isLoading && !error && (
            <p className={styles.counter} aria-live="polite">
              {isFiltering
                ? `Mostrando ${filteredProducts.length} de ${products.length} dispositivos`
                : products.length === 1
                  ? '1 dispositivo disponible'
                  : `${products.length} dispositivos disponibles`}
            </p>
          )}
        </div>

        <SearchBar
          value={query}
          onChange={setQuery}
          disabled={isLoading || Boolean(error)}
        />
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

      {!isLoading && !error && products.length > 0 && filteredProducts.length === 0 && (
        <StateFeedback
          title="Sin resultados para tu búsqueda"
          description={`No se encontraron dispositivos que coincidan con «${trimmedQuery}».`}
          actionLabel="Limpiar búsqueda"
          onAction={() => setQuery('')}
        />
      )}

      {!isLoading && !error && filteredProducts.length > 0 && (
        <ul className={styles.grid}>
          {filteredProducts.map((product) => (
            <li key={product.id} className={styles.gridItem}>
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
