import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { useShowroom } from '../context/ShowroomContext';
import {
  AVAILABILITY_OPTIONS,
  type AvailabilityStatus,
  type NetworkType,
  type PriceRangeFilter,
  type ProductFilterState,
  type SortOption,
} from '../types/showroom';
import {
  extractUniqueOptions,
  filterAndSortProducts,
} from '../utils/catalogLogic';
import { ProductCard } from '../components/ProductCard';
import { BrandLogoMark } from '../components/BrandLogoMark';

export const MobilesPage: React.FC = () => {
  const { products, brands, business } = useShowroom();
  const { brandSlug: routeBrandSlug } = useParams<{ brandSlug?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

  const initialQuery = searchParams.get('q') || '';
  const [filters, setFilters] = useState<ProductFilterState>({
    search: initialQuery,
    brandSlug: routeBrandSlug || 'all',
    priceRange: 'all',
    ram: 'all',
    storage: 'all',
    network: 'all',
    availability: 'all',
    sort: 'newest',
  });

  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      brandSlug: routeBrandSlug || 'all',
    }));
  }, [routeBrandSlug]);

  useEffect(() => {
    const q = searchParams.get('q') || '';
    if (q !== filters.search) {
      setFilters((prev) => ({ ...prev, search: q }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const activeBrand = useMemo(
    () =>
      filters.brandSlug !== 'all'
        ? brands.find((b) => b.slug === filters.brandSlug || b.id === filters.brandSlug)
        : undefined,
    [brands, filters.brandSlug]
  );

  const ramOptions = useMemo(
    () => extractUniqueOptions(products.flatMap((p) => p.ramOptions)),
    [products]
  );
  const storageOptions = useMemo(
    () => extractUniqueOptions(products.flatMap((p) => p.storageOptions)),
    [products]
  );

  const filteredProducts = useMemo(
    () => filterAndSortProducts(products, filters, brands),
    [products, filters, brands]
  );

  const resetFilters = () => {
    setFilters({
      search: '',
      brandSlug: routeBrandSlug || 'all',
      priceRange: 'all',
      ram: 'all',
      storage: 'all',
      network: 'all',
      availability: 'all',
      sort: 'newest',
    });
    if (searchParams.has('q')) {
      setSearchParams({});
    }
  };

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      {/* Header */}
      <div className="pb-6 border-b border-neutral-200 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <nav aria-label="Breadcrumb" className="text-xs text-neutral-500 mb-2">
            <Link to="/" className="hover:text-emerald-700">Home</Link>
            <span className="mx-1.5">/</span>
            <Link to="/brands" className="hover:text-emerald-700">Brands</Link>
            {activeBrand && (
              <>
                <span className="mx-1.5">/</span>
                <span className="text-neutral-900 font-medium">{activeBrand.name}</span>
              </>
            )}
          </nav>
          <div className="flex flex-wrap items-center gap-3">
            {activeBrand ? (
              <div className="flex items-center gap-3">
                <BrandLogoMark name={activeBrand.name} slug={activeBrand.slug} size="lg" />
                <h1 className="font-display font-bold text-2xl sm:text-3xl text-neutral-900">
                  {activeBrand.name} Smartphones
                </h1>
              </div>
            ) : (
              <h1 className="font-display font-bold text-2xl sm:text-3xl text-neutral-900">
                All Smartphones
              </h1>
            )}
          </div>
          {activeBrand?.tagline && (
            <p className="mt-1.5 text-sm text-neutral-600">{activeBrand.tagline}</p>
          )}
        </div>
        <p className="text-sm font-medium text-neutral-600 tabular-nums shrink-0">
          {filteredProducts.length} {filteredProducts.length === 1 ? 'model' : 'models'} shown
        </p>
      </div>

      {/* Search + Sort Toolbar */}
      <div className="mt-6 flex flex-col md:flex-row items-stretch md:items-center gap-3">
        <div className="relative flex-1">
          <label htmlFor="catalog-search" className="sr-only">
            Search by brand, model, price, RAM, or storage
          </label>
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <input
            id="catalog-search"
            type="search"
            value={filters.search}
            onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
            placeholder="Search by brand, model, price, RAM, or storage..."
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-neutral-300 rounded-lg focus:outline-none focus:border-emerald-700"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowFiltersMobile((prev) => !prev)}
            className="md:hidden inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium bg-neutral-100 hover:bg-neutral-200 rounded-lg text-neutral-800 whitespace-nowrap"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Filters</span>
          </button>

          <label htmlFor="catalog-sort" className="sr-only">Sort smartphones</label>
          <select
            id="catalog-sort"
            value={filters.sort}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, sort: e.target.value as SortOption }))
            }
            className="flex-1 md:flex-none px-3.5 py-2.5 text-sm bg-white border border-neutral-300 rounded-lg text-neutral-800 focus:outline-none focus:border-emerald-700"
          >
            <option value="newest">Sort: Newest Models</option>
            <option value="name-asc">Sort: Model Name (A–Z)</option>
            <option value="price-asc">Sort: Price Low to High</option>
            <option value="price-desc">Sort: Price High to Low</option>
          </select>
        </div>
      </div>

      {/* Filter Bar */}
      <div
        className={`mt-4 bg-[#f6f7f6] border border-neutral-200 rounded-xl p-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3 ${
          showFiltersMobile ? 'grid' : 'hidden md:grid'
        }`}
      >
        <div>
          <label htmlFor="filter-brand" className="block text-[11px] font-semibold text-neutral-600 mb-1">
            Brand
          </label>
          <select
            id="filter-brand"
            value={filters.brandSlug}
            onChange={(e) => setFilters((prev) => ({ ...prev, brandSlug: e.target.value }))}
            className="w-full px-2.5 py-2 text-xs bg-white border border-neutral-300 rounded-lg"
          >
            <option value="all">All Brands</option>
            {brands.map((b) => (
              <option key={b.id} value={b.slug}>
                {b.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-price" className="block text-[11px] font-semibold text-neutral-600 mb-1">
            Price Range
          </label>
          <select
            id="filter-price"
            value={filters.priceRange}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                priceRange: e.target.value as PriceRangeFilter,
              }))
            }
            className="w-full px-2.5 py-2 text-xs bg-white border border-neutral-300 rounded-lg"
          >
            <option value="all">All Prices</option>
            <option value="contact">Contact for Price</option>
            <option value="under-15k">Under ₹15,000</option>
            <option value="15k-30k">₹15,000 – ₹30,000</option>
            <option value="30k-60k">₹30,000 – ₹60,000</option>
            <option value="above-60k">Above ₹60,000</option>
          </select>
        </div>

        <div>
          <label htmlFor="filter-ram" className="block text-[11px] font-semibold text-neutral-600 mb-1">
            RAM
          </label>
          <select
            id="filter-ram"
            value={filters.ram}
            onChange={(e) => setFilters((prev) => ({ ...prev, ram: e.target.value }))}
            className="w-full px-2.5 py-2 text-xs bg-white border border-neutral-300 rounded-lg"
          >
            <option value="all">All RAM</option>
            {ramOptions.map((ram) => (
              <option key={ram} value={ram}>
                {ram}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-storage" className="block text-[11px] font-semibold text-neutral-600 mb-1">
            Storage
          </label>
          <select
            id="filter-storage"
            value={filters.storage}
            onChange={(e) => setFilters((prev) => ({ ...prev, storage: e.target.value }))}
            className="w-full px-2.5 py-2 text-xs bg-white border border-neutral-300 rounded-lg"
          >
            <option value="all">All Storage</option>
            {storageOptions.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-network" className="block text-[11px] font-semibold text-neutral-600 mb-1">
            Network
          </label>
          <select
            id="filter-network"
            value={filters.network}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                network: e.target.value as 'all' | NetworkType,
              }))
            }
            className="w-full px-2.5 py-2 text-xs bg-white border border-neutral-300 rounded-lg"
          >
            <option value="all">4G & 5G</option>
            <option value="5G">5G Only</option>
            <option value="4G">4G Only</option>
          </select>
        </div>

        <div>
          <label htmlFor="filter-availability" className="block text-[11px] font-semibold text-neutral-600 mb-1">
            Availability
          </label>
          <select
            id="filter-availability"
            value={filters.availability}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                availability: e.target.value as 'all' | AvailabilityStatus,
              }))
            }
            className="w-full px-2.5 py-2 text-xs bg-white border border-neutral-300 rounded-lg"
          >
            <option value="all">All Status</option>
            {AVAILABILITY_OPTIONS.map((av) => (
              <option key={av} value={av}>
                {av}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end">
          <button
            type="button"
            onClick={resetFilters}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-neutral-700 bg-white border border-neutral-300 hover:bg-neutral-100 rounded-lg transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length > 0 ? (
        <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} business={business} />
          ))}
        </div>
      ) : (
        <div className="mt-10 bg-neutral-50 border border-neutral-200 rounded-xl p-10 text-center">
          <h2 className="font-display font-semibold text-lg text-neutral-900">
            No matching smartphones found
          </h2>
          <p className="mt-2 text-sm text-neutral-600 max-w-md mx-auto">
            {activeBrand && !activeBrand.isMain
              ? `Models for ${activeBrand.name} can be added directly by the owner in the Admin Panel. You can also contact us on WhatsApp to ask about showroom availability.`
              : 'Try clearing a filter or searching with another brand or model name.'}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={resetFilters}
              className="px-4 py-2 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors"
            >
              Clear Filters
            </button>
            <Link
              to="/mobiles"
              className="px-4 py-2 text-sm font-semibold text-neutral-800 bg-white border border-neutral-300 hover:bg-neutral-100 rounded-lg transition-colors"
            >
              View All Models
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};
