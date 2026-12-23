import { formatPrice } from '../../../domain/product.js';
import styles from './ProductDescription.module.css';

export function ProductDescription({ product }) {
  const priceLabel = formatPrice(product.price);
  const hasNumericPrice = typeof product.price === 'number';

  const specs = [
    { label: 'Marca', value: product.brand },
    { label: 'Modelo', value: product.model },
    { label: 'Precio', value: priceLabel },
    { label: 'CPU', value: product.cpu },
    { label: 'RAM', value: product.ram },
    { label: 'Sistema Operativo', value: product.os },
    { label: 'Resolución de pantalla', value: product.displayResolution },
    { label: 'Batería', value: product.battery },
    { label: 'Cámaras', value: product.cameras },
    { label: 'Dimensiones', value: product.dimensions },
    { label: 'Peso', value: product.weight },
  ];

  return (
    <section className={styles.card} aria-labelledby="product-description-heading">
      <div className={styles.header}>
        <div>
          <span className={styles.brand}>{product.brand}</span>
          <h1 id="product-description-heading" className={styles.title}>
            {product.model}
          </h1>
        </div>
        <p className={hasNumericPrice ? styles.price : styles.priceUnavailable}>
          {priceLabel}
        </p>
      </div>

      <h2 className={styles.sectionTitle}>Especificaciones técnicas</h2>

      <dl className={styles.specList}>
        {specs.map((spec) => (
          <div key={spec.label} className={styles.specRow}>
            <dt className={styles.specLabel}>{spec.label}</dt>
            <dd className={styles.specValue}>{spec.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
