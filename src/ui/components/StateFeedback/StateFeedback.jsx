import styles from './StateFeedback.module.css';

export function StateFeedback({
  title,
  description,
  tone = 'neutral',
  actionLabel,
  onAction,
}) {
  const isError = tone === 'error';

  return (
    <div
      className={`${styles.panel} ${isError ? styles.errorPanel : ''}`}
      role={isError ? 'alert' : 'status'}
    >
      <h2 className={styles.title}>{title}</h2>
      {description && <p className={styles.description}>{description}</p>}
      {actionLabel && onAction && (
        <button type="button" className={styles.actionButton} onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function CatalogSkeleton({ count = 8, isSlowLoad = false }) {
  return (
    <div aria-busy="true" aria-live="polite">
      {isSlowLoad && (
        <p className={styles.slowNotice} role="status">
          El servidor se está iniciando en Render. Esto puede tardar unos segundos en la
          primera carga…
        </p>
      )}
      <div className={styles.skeletonGrid} aria-label="Cargando productos">
        {Array.from({ length: count }, (_, index) => (
          <div key={index} className={styles.skeletonCard} aria-hidden="true">
            <div className={styles.skeletonImage} />
            <div className={styles.skeletonBody}>
              <div className={styles.skeletonLineShort} />
              <div className={styles.skeletonLineLong} />
              <div className={styles.skeletonLinePrice} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
