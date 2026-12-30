export type NetworkType = '4G' | '5G';

export type AvailabilityStatus =
  | 'Confirm at Showroom'
  | 'In Stock'
  | 'Out of Stock'
  | 'Coming Soon';

export type CameraLayout =
  | 'iphone-pro'
  | 'iphone-base'
  | 'samsung-ultra'
  | 'samsung-s'
  | 'samsung-a'
  | 'vivo-circle'
  | 'oppo-pill'
  | 'oppo-circle'
  | 'oneplus-circle'
  | 'realme-circle'
  | 'redmi-square'
  | 'generic';

export type AccessoryCategory =
  | 'Mobile Covers'
  | 'Screen Protectors'
  | 'Tempered Glass'
  | 'Chargers'
  | 'Charging Cables'
  | 'Earphones'
  | 'Headphones'
  | 'Power Banks'
  | 'Other Accessories';

export interface ProductImage {
  url: string;
  angle: string;
  isVerifiedPhoto: boolean;
}

export interface Product {
  id: string;
  brandId: string;
  brandName: string;
  modelName: string;
  price: number | null;
  ramOptions: string[];
  storageOptions: string[];
  colors: string[];
  display: string;
  processor: string;
  rearCamera: string;
  frontCamera: string;
  battery: string;
  charging: string;
  network: NetworkType;
  os?: string;
  otherSpecs?: string;
  availability: AvailabilityStatus;
  isFeatured: boolean;
  releaseOrder: number;
  cameraLayout: CameraLayout;
  bodyColorHex: string;
  images: ProductImage[];
  createdAt?: unknown;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  isMain: boolean;
  tagline: string;
  sortOrder: number;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface Accessory {
  id: string;
  name: string;
  category: AccessoryCategory;
  price: number | null;
  description: string;
  availability: AvailabilityStatus;
  imageUrl: string;
  isVerifiedPhoto: boolean;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface GalleryPhoto {
  id: string;
  title: string;
  caption: string;
  imageUrl: string;
  isPrimaryAbout: boolean;
  sortOrder: number;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface Offer {
  id: string;
  title: string;
  description: string;
  validUntil?: string;
  isActive: boolean;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface BusinessSettings {
  businessName: string;
  ownerName: string;
  address: string;
  pinCode: string;
  mobile: string;
  whatsapp: string;
  email: string;
  mapsUrl: string;
  instagramUrl: string;
  aboutText: string;
  openingHours: string[];
  updatedAt?: unknown;
  updatedBy?: string;
}

export type SortOption =
  | 'newest'
  | 'name-asc'
  | 'price-asc'
  | 'price-desc';

export type PriceRangeFilter =
  | 'all'
  | 'contact'
  | 'under-15k'
  | '15k-30k'
  | '30k-60k'
  | 'above-60k';

export interface ProductFilterState {
  search: string;
  brandSlug: string;
  priceRange: PriceRangeFilter;
  ram: string;
  storage: string;
  network: 'all' | NetworkType;
  availability: 'all' | AvailabilityStatus;
  sort: SortOption;
}

export const ACCESSORY_CATEGORIES: AccessoryCategory[] = [
  'Mobile Covers',
  'Screen Protectors',
  'Tempered Glass',
  'Chargers',
  'Charging Cables',
  'Earphones',
  'Headphones',
  'Power Banks',
  'Other Accessories',
];

export const AVAILABILITY_OPTIONS: AvailabilityStatus[] = [
  'Confirm at Showroom',
  'In Stock',
  'Out of Stock',
  'Coming Soon',
];

export const CAMERA_LAYOUT_OPTIONS: { value: CameraLayout; label: string }[] = [
  { value: 'iphone-pro', label: 'Triple Triangular (Pro)' },
  { value: 'iphone-base', label: 'Dual Vertical Island' },
  { value: 'samsung-ultra', label: 'Quad Floating Vertical' },
  { value: 'samsung-s', label: 'Triple Floating Vertical' },
  { value: 'samsung-a', label: 'Triple Vertical Line' },
  { value: 'vivo-circle', label: 'Large Centered Circle' },
  { value: 'oneplus-circle', label: 'Offset Chrome Circle' },
  { value: 'oppo-circle', label: 'Symmetric Quad Circle' },
  { value: 'oppo-pill', label: 'Compact Oval Pill' },
  { value: 'realme-circle', label: 'Minimal Twin Ring Circle' },
  { value: 'redmi-square', label: 'Rounded Squircle Matrix' },
  { value: 'generic', label: 'Standard Multi-Lens' },
];

export const IMAGE_ANGLES = [
  'Front View',
  'Back View',
  'Angled / Three-quarter View',
  'Side View',
  'Camera & Design Close-up',
] as const;

export const DEFAULT_ADMIN_EMAIL = 'darjihiren196@gmail.com';
