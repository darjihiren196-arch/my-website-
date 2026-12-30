import type { Brand, PriceRangeFilter, Product, ProductFilterState } from '../types/showroom';

export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
export const SLUG_PATTERN = /^[a-z0-9-]+$/;
export const HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

export function formatPrice(price: number | null | undefined): string {
  if (typeof price !== 'number' || Number.isNaN(price) || price <= 0) {
    return 'Contact for Price';
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price);
}

export function sanitizePhoneDigits(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) {
    return `91${digits}`;
  }
  return digits;
}

export function buildWhatsAppUrl(
  whatsappNumber: string,
  message: string
): string {
  const normalized = sanitizePhoneDigits(whatsappNumber);
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function buildProductWhatsAppUrl(
  whatsappNumber: string,
  businessName: string,
  modelName: string
): string {
  const msg = `Hello, I want to enquire about ${modelName} at ${businessName}.`;
  return buildWhatsAppUrl(whatsappNumber, msg);
}

export function buildSafeExternalUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('//')) {
    return '';
  }
  if (trimmed.startsWith('./')) {
    if (trimmed.includes('..')) return '';
    return trimmed;
  }
  if (trimmed.startsWith('/')) {
    if (trimmed.includes('..')) return '';
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function matchesPriceRange(price: number | null, range: PriceRangeFilter): boolean {
  if (range === 'all') return true;
  if (range === 'contact') return price === null || price <= 0;
  if (price === null || price <= 0) return false;

  switch (range) {
    case 'under-15k':
      return price < 15000;
    case '15k-30k':
      return price >= 15000 && price <= 30000;
    case '30k-60k':
      return price > 30000 && price <= 60000;
    case 'above-60k':
      return price > 60000;
    default:
      return true;
  }
}

export function filterAndSortProducts(
  products: Product[],
  filters: ProductFilterState,
  brands: Brand[] = []
): Product[] {
  const query = filters.search.trim().toLowerCase();
  const brandSlugMap = new Map<string, string>();
  for (const b of brands) {
    brandSlugMap.set(b.id, b.slug);
  }

  const filtered = products.filter((p) => {
    if (filters.brandSlug && filters.brandSlug !== 'all') {
      const productSlug = brandSlugMap.get(p.brandId) || slugify(p.brandName);
      if (productSlug !== filters.brandSlug && p.brandId !== filters.brandSlug) {
        return false;
      }
    }

    if (!matchesPriceRange(p.price, filters.priceRange)) {
      return false;
    }

    if (filters.ram !== 'all') {
      const hasRam = p.ramOptions.some(
        (r) => r.toLowerCase() === filters.ram.toLowerCase()
      );
      if (!hasRam) return false;
    }

    if (filters.storage !== 'all') {
      const hasStorage = p.storageOptions.some(
        (s) => s.toLowerCase() === filters.storage.toLowerCase()
      );
      if (!hasStorage) return false;
    }

    if (filters.network !== 'all' && p.network !== filters.network) {
      return false;
    }

    if (filters.availability !== 'all' && p.availability !== filters.availability) {
      return false;
    }

    if (query) {
      const priceText = formatPrice(p.price).toLowerCase();
      const rawPrice = p.price !== null ? String(p.price) : '';
      const searchable = [
        p.brandName,
        p.modelName,
        priceText,
        rawPrice,
        p.ramOptions.join(' '),
        p.storageOptions.join(' '),
        p.processor,
        p.network,
        p.display,
      ]
        .join(' ')
        .toLowerCase();

      if (!searchable.includes(query)) {
        return false;
      }
    }

    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    switch (filters.sort) {
      case 'name-asc':
        return a.modelName.localeCompare(b.modelName);
      case 'price-asc': {
        const pa = typeof a.price === 'number' && a.price > 0 ? a.price : Number.POSITIVE_INFINITY;
        const pb = typeof b.price === 'number' && b.price > 0 ? b.price : Number.POSITIVE_INFINITY;
        if (pa !== pb) return pa - pb;
        return a.modelName.localeCompare(b.modelName);
      }
      case 'price-desc': {
        const pa = typeof a.price === 'number' && a.price > 0 ? a.price : -1;
        const pb = typeof b.price === 'number' && b.price > 0 ? b.price : -1;
        if (pa !== pb) return pb - pa;
        return a.modelName.localeCompare(b.modelName);
      }
      case 'newest':
      default:
        if (b.releaseOrder !== a.releaseOrder) {
          return b.releaseOrder - a.releaseOrder;
        }
        return a.modelName.localeCompare(b.modelName);
    }
  });

  return sorted;
}

export function extractUniqueOptions(values: string[]): string[] {
  const unique = Array.from(new Set(values.map((v) => v.trim()).filter(Boolean)));
  return unique.sort((a, b) => {
    const numA = parseInt(a, 10);
    const numB = parseInt(b, 10);
    if (!Number.isNaN(numA) && !Number.isNaN(numB)) {
      const unitA = a.toUpperCase().includes('TB') ? 1024 : 1;
      const unitB = b.toUpperCase().includes('TB') ? 1024 : 1;
      return numA * unitA - numB * unitB;
    }
    return a.localeCompare(b);
  });
}

export function countVerifiedPhotos(product: Product): number {
  return product.images.filter((img) => img.isVerifiedPhoto && buildSafeExternalUrl(img.url) !== '').length;
}

export function validateProductDraft(input: {
  id: string;
  brandId: string;
  modelName: string;
  priceInput: string;
  bodyColorHex: string;
}): string | null {
  if (!ID_PATTERN.test(input.id) || input.id.length > 128) {
    return 'Product ID must use only letters, numbers, hyphens, or underscores (max 128 characters).';
  }
  if (!input.brandId.trim()) {
    return 'Please select a brand.';
  }
  if (!input.modelName.trim() || input.modelName.trim().length > 120) {
    return 'Model name is required (max 120 characters).';
  }
  if (input.priceInput.trim() !== '') {
    const num = Number(input.priceInput);
    if (Number.isNaN(num) || num < 0 || num > 500000) {
      return 'Price must be a valid number between 0 and 500000, or leave blank for Contact for Price.';
    }
  }
  if (!HEX_COLOR_PATTERN.test(input.bodyColorHex)) {
    return 'Body color must be a valid 6-digit hex color (e.g. #2c3539).';
  }
  return null;
}

export function parseCommaList(input: string, maxItems: number): string[] {
  return input
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, maxItems);
}
