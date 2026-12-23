import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ProductActions } from '../../components/ProductActions/ProductActions.jsx';
import { ProductDescription } from '../../components/ProductDescription/ProductDescription.jsx';
import { ProductImage } from '../../components/ProductImage/ProductImage.jsx';
import { StateFeedback } from '../../components/StateFeedback/StateFeedback.jsx';
import { useProductDetail } from '../../hooks/useProductDetail.js';
import styles from './ProductDetailPage.module.css';

function DetailSkeleton({ isSlowLoad }) {
  return (
    <div aria-busy="true" aria-live="polite" aria-label="Cargando detalles del producto">
      {isSlowLoad && (
        <p className={styles.slowNotice} role="status">
          El servidor se está iniciando en Render. Esto puede tardar unos segundos…
        </p>
      )}
      <div className={styles.columns}>
        <div className={styles.skeletonImage} aria-hidden="true" />
        <div className={styles.rightColumn}>
          <div className={styles.skeletonSpecs} aria-hidden="true" />
          <div className={styles.skeletonActions} aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}

export function ProductDetailPage({ productId, repository, onProductLoaded }) {
  const params = useParams();
  const resolvedId = productId ?? params.id;

  const { product, isLoading, isSlowLoad, error, reload } = useProductDetail({
    id: resolvedId,
    repository,
  });

  useEffect(() => {
    if (product) {
      onProductLoaded?.(product);
    }
  }, [product, onProductLoaded]);

  return (
    <section className={styles.page} aria-label="Detalles del producto">
      <div className={styles.topBar}>
        <Link to="/" className={styles.backLink}>
          <span aria-hidden="true">←</span>
          <span>Volver al listado</span>
        </Link>
      </div>

      {isLoading && <DetailSkeleton isSlowLoad={isSlowLoad} />}

      {!isLoading && error && (
        <StateFeedback
          tone="error"
          title="No pudimos cargar el dispositivo"
          description={error}
          actionLabel="Reintentar"
          onAction={() => reload({ forceRefresh: true })}
        />
      )}

      {!isLoading && !error && product && (
        <div className={styles.columns}>
          <div className={styles.leftColumn}>
            <ProductImage
              key={product.id}
              imgUrl={product.imgUrl}
              brand={product.brand}
              model={product.model}
            />
          </div>

          <div className={styles.rightColumn}>
            <ProductDescription product={product} />
            <ProductActions key={product.id} product={product} />
          </div>
        </div>
      )}
    </section>
  );
}
