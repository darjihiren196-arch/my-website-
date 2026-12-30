import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronRight,
  Headphones,
  MessageCircle,
  Phone,
  Wrench,
} from 'lucide-react';
import { useShowroom } from '../context/ShowroomContext';
import {
  ACCESSORIES_STUDIO_IMAGE,
  EMI_PROVIDERS,
  HERO_BANNER_IMAGE,
} from '../data/businessDefaults';
import { BrandLogoMark } from '../components/BrandLogoMark';
import { ProductCard } from '../components/ProductCard';
import { LightboxModal } from '../components/LightboxModal';
import { buildSafeExternalUrl, buildWhatsAppUrl } from '../utils/catalogLogic';

export const HomePage: React.FC = () => {
  const { products, brands, gallery, offers, business } = useShowroom();
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const mainBrands = brands.filter((b) => b.isMain).slice(0, 7);
  const moreBrands = brands.filter((b) => !b.isMain);
  const activeOffers = offers.filter((o) => o.isActive);

  const featuredProducts = products.filter((p) => p.isFeatured);
  const showcaseProducts =
    featuredProducts.length >= 4
      ? featuredProducts.slice(0, 4)
      : [...featuredProducts, ...products.filter((p) => !p.isFeatured)].slice(0, 4);

  const primaryAboutPhoto =
    gallery.find((g) => g.isPrimaryAbout) || gallery[0] || null;
  const secondaryGallery = gallery.filter((g) => g.id !== primaryAboutPhoto?.id);

  const countByBrand = (brandId: string) =>
    products.filter((p) => p.brandId === brandId).length;

  const whatsappUrl = buildWhatsAppUrl(
    business.whatsapp,
    `Hello, I want to enquire about smartphones at ${business.businessName}.`
  );

  return (
    <div>
      {/* Hero Banner */}
      <section className="relative w-full min-h-[500px] lg:min-h-[560px] flex items-center bg-neutral-100 overflow-hidden border-b border-neutral-200">
        <img
          src={HERO_BANNER_IMAGE}
          alt="Latest flagship smartphones displayed on a clean showroom plinth"
          className="absolute inset-0 w-full h-full object-cover object-[65%_center]"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-neutral-950/75 via-neutral-950/60 to-neutral-950/70 sm:bg-gradient-to-r sm:from-neutral-950/88 sm:via-neutral-950/60 sm:to-neutral-950/15"
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-[1320px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="max-w-xl">
            <p className="text-xs sm:text-sm font-medium text-emerald-300 tracking-wide mb-3">
              Ekta Complex, Main Bazar · Tharad, Gujarat
            </p>
            <h1 className="font-display font-bold text-white text-3xl sm:text-5xl lg:text-[52px] leading-[1.08] tracking-tight">
              Welcome to Shree Ganesh Mobile Showroom
            </h1>
            <p className="mt-4 text-base sm:text-lg text-neutral-200 leading-relaxed max-w-xl">
              Discover the Latest Smartphones, Accessories and Mobile Services.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to="/mobiles"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors whitespace-nowrap"
              >
                <span>Explore Smartphones</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/30 rounded-lg transition-colors whitespace-nowrap"
              >
                <span>Contact Us</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Active Offers — ONLY shown if owner explicitly added offers in Admin */}
      {activeOffers.length > 0 && (
        <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-12">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display font-bold text-2xl text-neutral-900">
                Current Showroom Offers
              </h2>
              <p className="text-sm text-neutral-600 mt-1">
                Updated directly by {business.businessName}.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {activeOffers.map((offer) => (
              <div
                key={offer.id}
                className="bg-emerald-50 border border-emerald-200 rounded-xl p-5"
              >
                <h3 className="font-display font-semibold text-lg text-emerald-950">
                  {offer.title}
                </h3>
                <p className="mt-2 text-sm text-emerald-900 leading-relaxed">
                  {offer.description}
                </p>
                {offer.validUntil && (
                  <p className="mt-3 text-xs font-medium text-emerald-800">
                    Valid until: {offer.validUntil}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Seven Main Mobile Brands */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-neutral-900 tracking-tight">
              Main Mobile Brands
            </h2>
            <p className="mt-1.5 text-sm sm:text-base text-neutral-600">
              Browse verified smartphone lineups from our seven core showroom brands.
            </p>
          </div>
          <Link
            to="/brands"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800 whitespace-nowrap"
          >
            <span>View all brands</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          {mainBrands.map((brand) => {
            const count = countByBrand(brand.id);
            return (
              <Link
                key={brand.id}
                to={`/brands/${brand.slug}`}
                className="group flex flex-col justify-between bg-white border border-neutral-200 rounded-xl p-5 min-h-[164px] transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-2 min-h-[40px]">
                  <BrandLogoMark name={brand.name} slug={brand.slug} />
                </div>
                <div className="mt-4">
                  <h3 className="font-display font-semibold text-base text-neutral-900 group-hover:text-emerald-700 transition-colors">
                    {brand.name}
                  </h3>
                  <p className="text-xs text-neutral-500 mt-1 tabular-nums">
                    {count} {count === 1 ? 'model' : 'models'} listed
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                    <span>Explore Models</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            );
          })}

          {/* Clean anchor tile to More Brands */}
          <Link
            to="/brands#more-brands"
            className="group flex flex-col justify-between bg-neutral-50 border border-dashed border-neutral-300 rounded-xl p-5 min-h-[164px] transition-all duration-200 hover:border-emerald-500 hover:bg-emerald-50/40"
          >
            <div className="text-xs font-semibold text-neutral-500 tracking-wide">
              Extended Lineup
            </div>
            <div>
              <h3 className="font-display font-semibold text-base text-neutral-900 group-hover:text-emerald-700 transition-colors">
                More Brands
              </h3>
              <p className="text-xs text-neutral-600 mt-1">
                Xiaomi, Motorola, Nothing, iQOO, POCO, Tecno, Infinix, Itel & more.
              </p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                <span>Browse More Brands</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>
        </div>

        {/* Quiet inline directory for More Brands */}
        {moreBrands.length > 0 && (
          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-neutral-600 pt-5 border-t border-neutral-100">
            <span className="font-semibold text-neutral-900">More Brands:</span>
            {moreBrands.map((brand) => (
              <Link
                key={brand.id}
                to={`/brands/${brand.slug}`}
                className="hover:text-emerald-700 underline-offset-4 hover:underline transition-colors"
              >
                {brand.name}
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Featured Smartphones */}
      <section className="bg-[#f6f7f6] border-y border-neutral-200/80 py-16">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-neutral-900 tracking-tight">
                Featured Smartphones
              </h2>
              <p className="mt-1.5 text-sm sm:text-base text-neutral-600">
                Explore specifications and message us on WhatsApp for latest showroom price and availability.
              </p>
            </div>
            <Link
              to="/mobiles"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800 whitespace-nowrap"
            >
              <span>View all {products.length} smartphones</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {showcaseProducts.map((product) => (
              <ProductCard key={product.id} product={product} business={business} />
            ))}
          </div>
        </div>
      </section>

      {/* Accessories & Services Split */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="flex flex-col sm:flex-row bg-white border border-neutral-200 rounded-xl overflow-hidden">
            <div className="sm:w-2/5 aspect-[4/3] sm:aspect-auto bg-neutral-100 shrink-0">
              <img
                src={ACCESSORIES_STUDIO_IMAGE}
                alt="Mobile covers, charger, cable, wireless earbuds, and power bank"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-6 flex flex-col justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 mb-2">
                  <Headphones className="w-4 h-4" />
                  <span>Genuine Essentials</span>
                </div>
                <h2 className="font-display font-bold text-xl text-neutral-900">
                  Mobile Accessories
                </h2>
                <p className="mt-2 text-sm text-neutral-600 leading-relaxed">
                  Covers, tempered glass, screen protectors, fast chargers, cables, earphones, headphones, and power banks for every popular phone.
                </p>
              </div>
              <Link
                to="/accessories"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
              >
                <span>Browse Accessories</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-between bg-emerald-900 text-white rounded-xl p-6 sm:p-8">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-300 mb-2">
                <Wrench className="w-4 h-4" />
                <span>In-Store Counter Support</span>
              </div>
              <h2 className="font-display font-bold text-2xl">
                Mobile Services & Repairing
              </h2>
              <p className="mt-2.5 text-sm text-emerald-100 leading-relaxed max-w-lg">
                Mobile repairing, screen replacement, old mobile buying, mobile exchange, software services, and accessory fitting directly at our Tharad showroom.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to="/services"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-white text-emerald-900 hover:bg-emerald-50 rounded-lg transition-colors"
              >
                <span>Explore Services</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={`tel:+91${business.mobile}`}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white border border-white/30 hover:bg-white/10 rounded-lg transition-colors tabular-nums"
              >
                <Phone className="w-4 h-4" />
                <span>{business.mobile}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* EMI Finance Providers — ONLY the 5 exact providers */}
      <section className="bg-[#f6f7f6] border-y border-neutral-200/80 py-14">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-display font-bold text-2xl text-neutral-900">
                EMI Finance Partners
              </h2>
              <p className="mt-1 text-sm text-neutral-600">
                Finance support available at our showroom counter through these five providers.
              </p>
            </div>
            <Link
              to="/emi"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800 whitespace-nowrap"
            >
              <span>EMI details & enquiry</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {EMI_PROVIDERS.map((provider) => (
              <div
                key={provider.id}
                className="bg-white border border-neutral-200 rounded-xl p-5 flex flex-col items-center text-center justify-center gap-2"
              >
                <span
                  className="font-display font-extrabold text-xl tracking-tight"
                  style={{ color: provider.accentColor }}
                >
                  {provider.monogram}
                </span>
                <p className="text-xs font-medium text-neutral-700">
                  {provider.fullName}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About & Actual Showroom Gallery */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {primaryAboutPhoto && (
            <div className="lg:col-span-6">
              <button
                type="button"
                onClick={() => setLightboxIdx(0)}
                className="group relative block w-full h-full min-h-[300px] rounded-xl overflow-hidden border border-neutral-200 text-left"
                aria-label={`Enlarge ${primaryAboutPhoto.title}`}
              >
                <img
                  src={buildSafeExternalUrl(primaryAboutPhoto.imageUrl)}
                  alt={primaryAboutPhoto.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent p-5 text-white">
                  <p className="font-display font-semibold text-base">
                    {primaryAboutPhoto.title}
                  </p>
                  <p className="text-xs text-neutral-200 mt-0.5">
                    Click to enlarge photograph
                  </p>
                </div>
              </button>
            </div>
          )}

          <div className="lg:col-span-6 flex flex-col justify-between gap-6">
            <div>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-neutral-900 tracking-tight">
                Visit {business.businessName}
              </h2>
              <p className="mt-3 text-sm sm:text-base text-neutral-600 leading-relaxed">
                {business.aboutText}
              </p>
              <div className="mt-5 text-sm text-neutral-700 space-y-1">
                <p><strong className="text-neutral-900">Owner:</strong> {business.ownerName}</p>
                <p><strong className="text-neutral-900">Address:</strong> {business.address} – {business.pinCode}</p>
                <p className="tabular-nums"><strong className="text-neutral-900">Mobile / WhatsApp:</strong> {business.mobile}</p>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp Enquiry</span>
                </a>
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-neutral-800 bg-neutral-100 hover:bg-neutral-200 rounded-lg transition-colors"
                >
                  <span>About Our Showroom</span>
                </Link>
              </div>
            </div>

            {secondaryGallery.length > 0 && (
              <div className="grid grid-cols-3 gap-3">
                {secondaryGallery.map((photo) => {
                  const fullIdx = gallery.findIndex((g) => g.id === photo.id);
                  return (
                    <button
                      key={photo.id}
                      type="button"
                      onClick={() => setLightboxIdx(fullIdx)}
                      className="group relative aspect-[4/3] rounded-lg overflow-hidden border border-neutral-200 bg-neutral-100"
                      aria-label={`Enlarge ${photo.title}`}
                    >
                      <img
                        src={buildSafeExternalUrl(photo.imageUrl)}
                        alt={photo.title}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Lightbox for real showroom photographs */}
      {lightboxIdx !== null && gallery[lightboxIdx] && (
        <LightboxModal
          isOpen
          onClose={() => setLightboxIdx(null)}
          title={gallery[lightboxIdx].title}
          caption={gallery[lightboxIdx].caption}
          onPrev={
            gallery.length > 1
              ? () => setLightboxIdx((lightboxIdx - 1 + gallery.length) % gallery.length)
              : undefined
          }
          onNext={
            gallery.length > 1
              ? () => setLightboxIdx((lightboxIdx + 1) % gallery.length)
              : undefined
          }
        >
          <img
            src={buildSafeExternalUrl(gallery[lightboxIdx].imageUrl)}
            alt={gallery[lightboxIdx].title}
            className="max-h-[74vh] w-auto object-contain"
          />
        </LightboxModal>
      )}
    </div>
  );
};
