import { useCart } from '../../../state/index.js';
import styles from './Header.module.css';

export function Header({ breadcrumbs = null, renderBrandLink }) {
  const { count } = useCart();

  const brandContent = (
    <>
      <span className={styles.logoMark} aria-hidden="true">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="6" y="2" width="12" height="20" rx="2.5" ry="2.5" />
          <line x1="11" y1="18" x2="13" y2="18" />
        </svg>
      </span>
      <span className={styles.brandName}>MobileStore</span>
    </>
  );

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <div className={styles.leftGroup}>
          {renderBrandLink ? (
            renderBrandLink({ className: styles.brandLink, children: brandContent })
          ) : (
            <a href="/" className={styles.brandLink} aria-label="Ir al inicio">
              {brandContent}
            </a>
          )}

          {breadcrumbs && <div className={styles.breadcrumbsSlot}>{breadcrumbs}</div>}
        </div>

        <div
          className={styles.cartBadge}
          aria-live="polite"
          aria-label={`Productos en la cesta: ${count}`}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
            <path d="M3 6h18" />
            <path d="M16 10a4 4 0 0 1-8 0" />
          </svg>
          <span className={styles.cartCount} data-testid="cart-count">
            {count}
          </span>
        </div>
      </div>
    </header>
  );
}
