import { useState } from 'react';
import { useCart } from '../../../state/index.js';
import styles from './ProductActions.module.css';

function getInitialCode(options) {
  return Array.isArray(options) && options.length === 1 ? options[0].code : null;
}

export function ProductActions({ product }) {
  const storages = product?.options?.storages ?? [];
  const colors = product?.options?.colors ?? [];

  const [selectedStorageCode, setSelectedStorageCode] = useState(() =>
    getInitialCode(storages),
  );
  const [selectedColorCode, setSelectedColorCode] = useState(() =>
    getInitialCode(colors),
  );
  const [feedback, setFeedback] = useState(null);

  const { addItem, isAdding } = useCart();

  const hasRequiredOptions = storages.length > 0 && colors.length > 0;
  const canSubmit =
    hasRequiredOptions &&
    selectedStorageCode !== null &&
    selectedColorCode !== null;

  function handleSelectStorage(code) {
    setSelectedStorageCode(code);
    setFeedback(null);
  }

  function handleSelectColor(code) {
    setSelectedColorCode(code);
    setFeedback(null);
  }

  async function handleAddToCart() {
    if (!canSubmit || isAdding) {
      return;
    }

    setFeedback(null);

    try {
      await addItem({
        id: product.id,
        colorCode: selectedColorCode,
        storageCode: selectedStorageCode,
      });

      setFeedback({
        type: 'success',
        message: 'Producto añadido a la cesta.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'No se pudo añadir el producto a la cesta. Inténtalo de nuevo.',
      });
    }
  }

  return (
    <section className={styles.card} aria-labelledby="product-actions-heading">
      <h2 id="product-actions-heading" className={styles.sectionTitle}>
        Configurar dispositivo
      </h2>

      <div className={styles.selectorGroup}>
        <span id="storage-selector-label" className={styles.label}>
          Almacenamiento
        </span>
        {storages.length > 0 ? (
          <div
            className={styles.optionList}
            role="radiogroup"
            aria-labelledby="storage-selector-label"
          >
            {storages.map((option) => {
              const isSelected = selectedStorageCode === option.code;
              return (
                <button
                  key={option.code}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className={`${styles.optionButton} ${
                    isSelected ? styles.optionButtonSelected : ''
                  }`}
                  onClick={() => handleSelectStorage(option.code)}
                  disabled={isAdding}
                >
                  {option.name}
                </button>
              );
            })}
          </div>
        ) : (
          <p className={styles.emptyOptions}>Sin opciones de almacenamiento.</p>
        )}
      </div>

      <div className={styles.selectorGroup}>
        <span id="color-selector-label" className={styles.label}>
          Colores
        </span>
        {colors.length > 0 ? (
          <div
            className={styles.optionList}
            role="radiogroup"
            aria-labelledby="color-selector-label"
          >
            {colors.map((option) => {
              const isSelected = selectedColorCode === option.code;
              return (
                <button
                  key={option.code}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className={`${styles.optionButton} ${
                    isSelected ? styles.optionButtonSelected : ''
                  }`}
                  onClick={() => handleSelectColor(option.code)}
                  disabled={isAdding}
                >
                  {option.name}
                </button>
              );
            })}
          </div>
        ) : (
          <p className={styles.emptyOptions}>Sin opciones de color.</p>
        )}
      </div>

      <div className={styles.submitBlock}>
        {hasRequiredOptions && !canSubmit && (
          <p className={styles.hint}>
            Selecciona almacenamiento y color para añadir el producto a la cesta.
          </p>
        )}

        <button
          type="button"
          className={styles.addButton}
          onClick={handleAddToCart}
          disabled={!canSubmit || isAdding}
          aria-busy={isAdding}
        >
          {isAdding ? 'Añadiendo…' : 'Añadir'}
        </button>

        {feedback && (
          <p
            className={
              feedback.type === 'success'
                ? styles.successMessage
                : styles.errorMessage
            }
            role={feedback.type === 'error' ? 'alert' : 'status'}
          >
            {feedback.message}
          </p>
        )}
      </div>
    </section>
  );
}
