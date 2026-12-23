import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatPrice } from '../../../domain/product.js';
import styles from './ProductCard.module.css';

export function ProductCard({ product }) {
  const [imageError, setImageError] = useState(false);
  const priceLabel = formatPrice(product.price);
  const hasNumericPrice = typeof product.price === 'number';
  const showImage = Boolean(product.imgUrl) && !imageError;

  return (
    <article className={styles.wrapper}>
      <Link
        to={`/product/${encodeURIComponent(product.id)}`}
        className={styles.card}
        aria-label={`Ver detalles de ${product.brand} ${product.model}`}
      >
        <div className={styles.imageFrame}>
          {showImage ? (
            <img
              src={product.imgUrl}
              alt={`${product.brand} ${product.model}`}
              className={styles.image}
              loading="lazy"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className={styles.imageFallback} aria-hidden="true">
              Sin imagen
            </div>
          )}
        </div>

        <div className={styles.content}>
          <span className={styles.brand}>{product.brand}</span>
          <h2 className={styles.model}>{product.model}</h2>
          <p className={hasNumericPrice ? styles.price : styles.priceUnavailable}>
            {priceLabel}
          </p>
        </div>
      </Link>
    </article>
  );
}
