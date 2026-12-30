import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildProductWhatsAppUrl,
  buildSafeExternalUrl,
  extractUniqueOptions,
  filterAndSortProducts,
  formatPrice,
  matchesPriceRange,
  parseCommaList,
  slugify,
  validateProductDraft,
} from './catalogLogic';
import type { Brand, Product, ProductFilterState } from '../types/showroom';

const sampleBrands: Brand[] = [
  { id: 'samsung', name: 'Samsung', slug: 'samsung', isMain: true, tagline: '', sortOrder: 2 },
  { id: 'apple', name: 'Apple iPhone', slug: 'apple-iphone', isMain: true, tagline: '', sortOrder: 1 },
];

const sampleProducts: Product[] = [
  {
    id: 'samsung-s25-ultra',
    brandId: 'samsung',
    brandName: 'Samsung',
    modelName: 'Samsung Galaxy S25 Ultra',
    price: 129999,
    ramOptions: ['12GB'],
    storageOptions: ['256GB', '512GB'],
    colors: ['Titanium Gray'],
    display: '6.9" QHD+ Dynamic AMOLED 2X',
    processor: 'Snapdragon 8 Elite for Galaxy',
    rearCamera: '200MP + 50MP + 50MP + 10MP',
    frontCamera: '12MP',
    battery: '5000 mAh',
    charging: '45W Wired',
    network: '5G',
    availability: 'In Stock',
    isFeatured: true,
    releaseOrder: 100,
    cameraLayout: 'samsung-ultra',
    bodyColorHex: '#8d8c86',
    images: [],
  },
  {
    id: 'samsung-a36-5g',
    brandId: 'samsung',
    brandName: 'Samsung',
    modelName: 'Samsung Galaxy A36 5G',
    price: null,
    ramOptions: ['8GB'],
    storageOptions: ['128GB', '256GB'],
    colors: ['Awesome Black'],
    display: '6.7" FHD+ Super AMOLED',
    processor: 'Snapdragon 6 Gen 3',
    rearCamera: '50MP + 8MP + 5MP',
    frontCamera: '12MP',
    battery: '5000 mAh',
    charging: '45W Wired',
    network: '5G',
    availability: 'Confirm at Showroom',
    isFeatured: false,
    releaseOrder: 80,
    cameraLayout: 'samsung-a',
    bodyColorHex: '#1f2326',
    images: [],
  },
  {
    id: 'iphone-16',
    brandId: 'apple',
    brandName: 'Apple iPhone',
    modelName: 'Apple iPhone 16',
    price: 79900,
    ramOptions: ['8GB'],
    storageOptions: ['128GB', '256GB'],
    colors: ['Black'],
    display: '6.1" Super Retina XDR OLED',
    processor: 'A18 chip',
    rearCamera: '48MP + 12MP',
    frontCamera: '12MP',
    battery: '3561 mAh',
    charging: 'Fast Charge',
    network: '5G',
    availability: 'In Stock',
    isFeatured: true,
    releaseOrder: 95,
    cameraLayout: 'iphone-base',
    bodyColorHex: '#202224',
    images: [],
  },
];

const defaultFilters: ProductFilterState = {
  search: '',
  brandSlug: 'all',
  priceRange: 'all',
  ram: 'all',
  storage: 'all',
  network: 'all',
  availability: 'all',
  sort: 'newest',
};

test('formatPrice returns Contact for Price when null or zero', () => {
  assert.equal(formatPrice(null), 'Contact for Price');
  assert.equal(formatPrice(0), 'Contact for Price');
  assert.match(formatPrice(129999), /1,29,999/);
});

test('buildProductWhatsAppUrl encodes showroom number and exact model message', () => {
  const url = buildProductWhatsAppUrl(
    '9978456155',
    'Shree Ganesh Mobile Showroom',
    'Samsung Galaxy S25 Ultra'
  );
  assert.ok(url.startsWith('https://wa.me/919978456155?text='));
  assert.ok(url.includes(encodeURIComponent('Samsung Galaxy S25 Ultra')));
  assert.ok(url.includes(encodeURIComponent('Shree Ganesh Mobile Showroom')));
});

test('buildSafeExternalUrl blocks javascript and data schemes', () => {
  assert.equal(buildSafeExternalUrl('javascript:alert(1)'), '');
  assert.equal(buildSafeExternalUrl('data:text/html,<script>'), '');
  assert.equal(buildSafeExternalUrl('https://maps.app.goo.gl/NfDPEZuhsjJetp5x9'), 'https://maps.app.goo.gl/NfDPEZuhsjJetp5x9');
  assert.equal(buildSafeExternalUrl('/assets/aistudio/photo.jpeg'), '/assets/aistudio/photo.jpeg');
  assert.equal(buildSafeExternalUrl('./assets/aistudio/photo.jpeg'), './assets/aistudio/photo.jpeg');
  assert.equal(buildSafeExternalUrl('//evil.com/x.png'), '');
  assert.equal(buildSafeExternalUrl('./../secret.txt'), '');
});

test('filterAndSortProducts filters by brand slug, search, ram, and sorts prices cleanly', () => {
  const byBrand = filterAndSortProducts(
    sampleProducts,
    { ...defaultFilters, brandSlug: 'apple-iphone' },
    sampleBrands
  );
  assert.equal(byBrand.length, 1);
  assert.equal(byBrand[0].id, 'iphone-16');

  const bySearch = filterAndSortProducts(
    sampleProducts,
    { ...defaultFilters, search: 'a36' },
    sampleBrands
  );
  assert.equal(bySearch.length, 1);
  assert.equal(bySearch[0].id, 'samsung-a36-5g');

  const byRam = filterAndSortProducts(
    sampleProducts,
    { ...defaultFilters, ram: '12GB' },
    sampleBrands
  );
  assert.equal(byRam.length, 1);
  assert.equal(byRam[0].id, 'samsung-s25-ultra');

  const priceAsc = filterAndSortProducts(
    sampleProducts,
    { ...defaultFilters, sort: 'price-asc' },
    sampleBrands
  );
  assert.deepEqual(
    priceAsc.map((p) => p.id),
    ['iphone-16', 'samsung-s25-ultra', 'samsung-a36-5g']
  );
});

test('matchesPriceRange separates priced items from Contact for Price', () => {
  assert.equal(matchesPriceRange(null, 'contact'), true);
  assert.equal(matchesPriceRange(null, 'under-15k'), false);
  assert.equal(matchesPriceRange(25000, '15k-30k'), true);
  assert.equal(matchesPriceRange(65000, 'above-60k'), true);
});

test('extractUniqueOptions sorts storage numerically including TB', () => {
  assert.deepEqual(
    extractUniqueOptions(['512GB', '1TB', '128GB', '256GB', '128GB']),
    ['128GB', '256GB', '512GB', '1TB']
  );
});

test('validateProductDraft enforces ID, model name, price, and hex color rules', () => {
  assert.equal(
    validateProductDraft({
      id: 'valid-id_1',
      brandId: 'samsung',
      modelName: 'Galaxy S25',
      priceInput: '',
      bodyColorHex: '#1f2937',
    }),
    null
  );
  assert.ok(
    validateProductDraft({
      id: 'bad id!',
      brandId: 'samsung',
      modelName: 'Galaxy S25',
      priceInput: '',
      bodyColorHex: '#1f2937',
    })
  );
  assert.ok(
    validateProductDraft({
      id: 'ok-id',
      brandId: 'samsung',
      modelName: 'Galaxy S25',
      priceInput: 'not-a-number',
      bodyColorHex: '#1f2937',
    })
  );
});

test('slugify and parseCommaList sanitize values cleanly', () => {
  assert.equal(slugify('Apple iPhone!'), 'apple-iphone');
  assert.deepEqual(parseCommaList('8GB, 12GB, , 16GB', 2), ['8GB', '12GB']);
});
