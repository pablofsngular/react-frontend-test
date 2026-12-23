import { useState } from 'react';
import styles from './ProductImage.module.css';

export function ProductImage({ imgUrl, brand, model }) {
  const [hasError, setHasError] = useState(false);
  const showImage = Boolean(imgUrl) && !hasError;

  return (
    <div className={styles.card}>
      {showImage ? (
        <img
          src={imgUrl}
          alt={`${brand} ${model}`}
          className={styles.image}
          onError={() => setHasError(true)}
        />
      ) : (
        <div className={styles.fallback} role="img" aria-label={`Sin imagen de ${brand} ${model}`}>
          Imagen no disponible
        </div>
      )}
    </div>
  );
}
