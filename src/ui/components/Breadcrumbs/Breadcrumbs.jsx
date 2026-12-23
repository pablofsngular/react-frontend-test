import { Link, matchPath, useLocation } from 'react-router-dom';
import { productRepository as defaultProductRepository } from '../../../infrastructure/index.js';
import styles from './Breadcrumbs.module.css';

function formatProductLabel(product) {
  if (!product) {
    return null;
  }

  const label = [product.brand, product.model].filter(Boolean).join(' ').trim();
  return label || null;
}

export function Breadcrumbs({
  activeProduct = null,
  repository = defaultProductRepository,
}) {
  const location = useLocation();
  const detailMatch = matchPath('/product/:id', location.pathname);

  if (!detailMatch) {
    return (
      <nav aria-label="Ruta de navegación" className={styles.nav}>
        <ol className={styles.list}>
          <li className={styles.item}>
            <span className={styles.current} aria-current="page">
              Catálogo
            </span>
          </li>
        </ol>
      </nav>
    );
  }

  const rawId = detailMatch.params.id ?? '';
  let decodedId = rawId;
  try {
    decodedId = decodeURIComponent(rawId);
  } catch {
    decodedId = rawId;
  }

  const matchedActive =
    activeProduct && activeProduct.id === decodedId ? activeProduct : null;
  const cachedProduct =
    !matchedActive && typeof repository?.peekCachedProduct === 'function'
      ? repository.peekCachedProduct(decodedId)
      : null;

  const detailLabel =
    formatProductLabel(matchedActive) ||
    formatProductLabel(cachedProduct) ||
    'Detalle del producto';

  return (
    <nav aria-label="Ruta de navegación" className={styles.nav}>
      <ol className={styles.list}>
        <li className={styles.item}>
          <Link to="/" className={styles.link}>
            Catálogo
          </Link>
        </li>
        <li className={styles.separator} aria-hidden="true">
          /
        </li>
        <li className={styles.item}>
          <span className={styles.current} aria-current="page">
            {detailLabel}
          </span>
        </li>
      </ol>
    </nav>
  );
}
