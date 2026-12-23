const EMPTY_MARKERS = new Set(['', '-', 'n/a', 'null', 'undefined']);

export const FALLBACK_SPEC = 'No especificado';
export const FALLBACK_PRICE_LABEL = 'Consultar precio';

function cleanText(value) {
  if (value === null || value === undefined) {
    return '';
  }

  if (Array.isArray(value)) {
    return value
      .map((item) => cleanText(item))
      .filter(Boolean)
      .join(', ');
  }

  const normalized = String(value).replace(/\s+/g, ' ').trim();
  if (EMPTY_MARKERS.has(normalized.toLowerCase())) {
    return '';
  }

  return normalized;
}

export function normalizeSpec(value, fallback = FALLBACK_SPEC) {
  const cleaned = cleanText(value);
  return cleaned || fallback;
}

export function normalizePrice(rawPrice) {
  const cleaned = cleanText(rawPrice);
  if (!cleaned) {
    return null;
  }

  const parsed = Number(cleaned);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

export function formatPrice(price) {
  if (typeof price !== 'number' || !Number.isFinite(price) || price <= 0) {
    return FALLBACK_PRICE_LABEL;
  }

  return `${price} €`;
}

function normalizeWeight(rawWeight) {
  const cleaned = cleanText(rawWeight);
  if (!cleaned) {
    return FALLBACK_SPEC;
  }

  return /^\d+(\.\d+)?$/.test(cleaned) ? `${cleaned} g` : cleaned;
}

function normalizeDisplayResolution(raw) {
  const parts = [cleanText(raw?.displayResolution), cleanText(raw?.displaySize)].filter(
    Boolean,
  );
  const uniqueParts = [...new Set(parts)];

  return uniqueParts.length > 0 ? uniqueParts.join(' · ') : FALLBACK_SPEC;
}

function normalizeCameras(raw) {
  const primary = cleanText(raw?.primaryCamera);
  const secondary = cleanText(raw?.secondaryCamera ?? raw?.secondaryCmera);

  if (primary && secondary) {
    return `Principal: ${primary} | Frontal: ${secondary}`;
  }

  if (primary) {
    return `Principal: ${primary}`;
  }

  if (secondary) {
    return `Frontal: ${secondary}`;
  }

  return FALLBACK_SPEC;
}

function normalizeOptionsList(items) {
  if (!Array.isArray(items)) {
    return [];
  }

  return items
    .filter((item) => item && item.code !== undefined && item.code !== null)
    .map((item) => ({
      code: item.code,
      name: cleanText(item.name) || String(item.code),
    }));
}

export function mapProductSummary(raw = {}) {
  return {
    id: String(raw.id ?? '').trim(),
    brand: cleanText(raw.brand) || 'Marca desconocida',
    model: cleanText(raw.model) || 'Modelo sin nombre',
    price: normalizePrice(raw.price),
    imgUrl: cleanText(raw.imgUrl),
  };
}

export function mapProductDetail(raw = {}) {
  const summary = mapProductSummary(raw);

  return {
    ...summary,
    cpu: normalizeSpec(raw.cpu),
    ram: normalizeSpec(raw.ram),
    os: normalizeSpec(raw.os),
    displayResolution: normalizeDisplayResolution(raw),
    battery: normalizeSpec(raw.battery),
    primaryCamera: normalizeSpec(raw.primaryCamera),
    secondaryCamera: normalizeSpec(raw.secondaryCamera ?? raw.secondaryCmera),
    cameras: normalizeCameras(raw),
    dimensions: normalizeSpec(raw.dimensions ?? raw.dimentions),
    weight: normalizeWeight(raw.weight),
    options: {
      colors: normalizeOptionsList(raw.options?.colors),
      storages: normalizeOptionsList(raw.options?.storages),
    },
  };
}
