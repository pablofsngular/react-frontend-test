import styles from './SearchBar.module.css';

export function SearchBar({
  value,
  onChange,
  placeholder = 'Buscar por marca o modelo...',
  disabled = false,
}) {
  const hasValue = Boolean(value);

  return (
    <div className={styles.wrapper} role="search">
      <span className={styles.icon} aria-hidden="true">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
      </span>

      <input
        type="search"
        className={styles.input}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label="Buscar por marca o modelo"
        disabled={disabled}
        autoComplete="off"
      />

      {hasValue && !disabled && (
        <button
          type="button"
          className={styles.clearButton}
          onClick={() => onChange('')}
          aria-label="Limpiar búsqueda"
        >
          ×
        </button>
      )}
    </div>
  );
}
