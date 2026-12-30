import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Maximize2,
  MessageCircle,
  Phone,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useShowroom } from '../context/ShowroomContext';
import { IMAGE_ANGLES } from '../types/showroom';
import {
  buildProductWhatsAppUrl,
  buildSafeExternalUrl,
  formatPrice,
} from '../utils/catalogLogic';
import { SmartphoneStudioVisual } from '../components/SmartphoneStudioVisual';
import { LightboxModal } from '../components/LightboxModal';
import { ProductCard } from '../components/ProductCard';

type AngleKey = 'front' | 'back' | 'angled' | 'side' | 'camera';

const ANGLE_MAP: { label: string; key: AngleKey }[] = [
  { label: IMAGE_ANGLES[0], key: 'front' },
  { label: IMAGE_ANGLES[1], key: 'back' },
  { label: IMAGE_ANGLES[2], key: 'angled' },
  { label: IMAGE_ANGLES[3], key: 'side' },
  { label: IMAGE_ANGLES[4], key: 'camera' },
];

export const ProductDetailPage: React.FC = () => {
  const { productId } = useParams<{ productId: string }>();
  const { products, brands, business } = useShowroom();

  const product = useMemo(
    () => products.find((p) => p.id === productId),
    [products, productId]
  );

  const [selectedIdx, setSelectedIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [selectedRam, setSelectedRam] = useState<string | null>(null);
  const [selectedStorage, setSelectedStorage] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);

  const gallerySlides = useMemo(() => {
    if (!product) return [];
    const verified = product.images.filter(
      (img) => img.isVerifiedPhoto && buildSafeExternalUrl(img.url) !== ''
    );
    const slides: {
      id: string;
      label: string;
      type: 'photo' | 'illustration';
      url?: string;
      angleKey: AngleKey;
    }[] = verified.map((img, i) => ({
      id: `photo-${i}`,
      label: img.angle || 'Official Photo',
      type: 'photo',
      url: buildSafeExternalUrl(img.url),
      angleKey: 'angled',
    }));

    // Fill remaining angle views cleanly with studio illustrations until owner uploads all 5 official photos
    for (const angle of ANGLE_MAP) {
      const alreadyHasAngle = verified.some(
        (img) => img.angle.toLowerCase() === angle.label.toLowerCase()
      );
      if (!alreadyHasAngle) {
        slides.push({
          id: `illust-${angle.key}`,
          label: angle.label,
          type: 'illustration',
          angleKey: angle.key,
        });
      }
    }
    return slides.slice(0, 6);
  }, [product]);

  if (!product) {
    return (
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <h1 className="font-display font-bold text-2xl text-neutral-900">
          Smartphone not found
        </h1>
        <p className="mt-2 text-sm text-neutral-600">
          This model may have been removed or renamed in the showroom catalog.
        </p>
        <Link
          to="/mobiles"
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Smartphones</span>
        </Link>
      </div>
    );
  }

  const brand = brands.find((b) => b.id === product.brandId);
  const currentSlide = gallerySlides[selectedIdx] || gallerySlides[0];
  const activeRam = selectedRam ?? product.ramOptions[0] ?? '';
  const activeStorage = selectedStorage ?? product.storageOptions[0] ?? '';
  const activeColor = selectedColor ?? product.colors[0] ?? '';

  const enquiryVariant = [
    product.modelName,
    activeRam && activeStorage ? `(${activeRam}/${activeStorage})` : '',
    activeColor ? `- ${activeColor}` : '',
  ]
    .filter(Boolean)
    .join(' ');

  const whatsappUrl = buildProductWhatsAppUrl(
    business.whatsapp,
    business.businessName,
    enquiryVariant
  );

  const related = products
    .filter((p) => p.brandId === product.brandId && p.id !== product.id)
    .slice(0, 4);

  const verifiedCount = product.images.filter(
    (img) => img.isVerifiedPhoto && buildSafeExternalUrl(img.url) !== ''
  ).length;

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-neutral-500 mb-6 flex flex-wrap items-center gap-1.5">
        <Link to="/" className="hover:text-emerald-700">Home</Link>
        <span>/</span>
        <Link to="/mobiles" className="hover:text-emerald-700">Mobiles</Link>
        <span>/</span>
        <Link
          to={brand ? `/brands/${brand.slug}` : '/brands'}
          className="hover:text-emerald-700"
        >
          {product.brandName}
        </Link>
        <span>/</span>
        <span className="text-neutral-900 font-medium">{product.modelName}</span>
      </nav>

      {/* Main Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left: Product Image Gallery */}
        <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-4">
          <div className="relative aspect-[4/3] w-full bg-[#f6f7f6] border border-neutral-200 rounded-2xl overflow-hidden flex items-center justify-center">
            {currentSlide.type === 'photo' && currentSlide.url ? (
              <img
                src={currentSlide.url}
                alt={`${product.modelName} - ${currentSlide.label}`}
                referrerPolicy="no-referrer"
                onClick={() => setZoomed((prev) => !prev)}
                className={`w-full h-full object-contain p-4 mix-blend-multiply cursor-zoom-in transition-transform duration-300 ${
                  zoomed ? 'scale-150 cursor-zoom-out' : 'scale-100'
                }`}
              />
            ) : (
              <div
                className={`w-full h-full transition-transform duration-300 ${
                  zoomed ? 'scale-125' : 'scale-100'
                }`}
              >
                <SmartphoneStudioVisual
                  modelName={product.modelName}
                  brandName={product.brandName}
                  cameraLayout={product.cameraLayout}
                  colorHex={product.bodyColorHex}
                  viewAngle={currentSlide.angleKey}
                />
              </div>
            )}

            {/* Gallery View Controls */}
            <div className="absolute top-3 right-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setZoomed((prev) => !prev)}
                aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/90 hover:bg-white text-neutral-800 border border-neutral-200 shadow-sm transition-colors"
              >
                {zoomed ? <ZoomOut className="w-4 h-4" /> : <ZoomIn className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label="Open full-screen view"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/90 hover:bg-white text-neutral-800 border border-neutral-200 shadow-sm transition-colors"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Angle Label + Missing Photo Notice */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-600 px-1">
            <span>
              Viewing: <strong className="text-neutral-900">{currentSlide.label}</strong>
            </span>
            <span className="tabular-nums">
              {verifiedCount > 0
                ? `${verifiedCount} studio/official photo${verifiedCount === 1 ? '' : 's'} uploaded`
                : 'Awaiting official showroom photos'}
            </span>
          </div>

          {/* Thumbnail Strip */}
          <div className="grid grid-cols-5 gap-2.5">
            {gallerySlides.slice(0, 5).map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => {
                  setSelectedIdx(idx);
                  setZoomed(false);
                }}
                aria-label={`View ${slide.label}`}
                aria-current={idx === selectedIdx ? 'true' : undefined}
                className={`group relative aspect-square rounded-lg overflow-hidden border transition-all bg-[#f6f7f6] ${
                  idx === selectedIdx
                    ? 'border-emerald-700 ring-2 ring-emerald-700/20'
                    : 'border-neutral-200 hover:border-neutral-400'
                }`}
              >
                {slide.type === 'photo' && slide.url ? (
                  <img
                    src={slide.url}
                    alt={slide.label}
                    className="w-full h-full object-contain p-1"
                  />
                ) : (
                  <SmartphoneStudioVisual
                    modelName={product.modelName}
                    brandName={product.brandName}
                    cameraLayout={product.cameraLayout}
                    colorHex={product.bodyColorHex}
                    viewAngle={slide.angleKey}
                    compact
                  />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Right: Contiguous Product Info & Enquiry Actions */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <p className="text-xs font-medium text-neutral-500">
              <span>{product.brandName}</span>
              <span aria-hidden="true" className="mx-1.5">·</span>
              <span>{product.network}</span>
              <span aria-hidden="true" className="mx-1.5">·</span>
              <span>{product.availability}</span>
            </p>
            <h1 className="mt-1.5 font-display font-bold text-2xl sm:text-4xl text-neutral-900 tracking-tight">
              {product.modelName}
            </h1>
            <p
              className={`mt-3 font-display font-bold text-2xl tabular-nums ${
                product.price ? 'text-neutral-900' : 'text-emerald-700'
              }`}
            >
              {formatPrice(product.price)}
            </p>
            {!product.price && (
              <p className="mt-1 text-xs text-neutral-500">
                Contact Shree Ganesh Mobile Showroom for today’s showroom price and availability.
              </p>
            )}
          </div>

          {/* Interactive Variant Selectors */}
          <div className="space-y-4 pt-4 border-t border-neutral-200">
            {product.ramOptions.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-neutral-700 mb-2">RAM Variants</p>
                <div className="flex flex-wrap gap-2">
                  {product.ramOptions.map((ram) => (
                    <button
                      key={ram}
                      type="button"
                      onClick={() => setSelectedRam(ram)}
                      className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors tabular-nums ${
                        activeRam === ram
                          ? 'bg-emerald-700 text-white border-emerald-700'
                          : 'bg-white text-neutral-800 border-neutral-300 hover:border-emerald-500'
                      }`}
                    >
                      {ram}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.storageOptions.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-neutral-700 mb-2">Storage Variants</p>
                <div className="flex flex-wrap gap-2">
                  {product.storageOptions.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setSelectedStorage(st)}
                      className={`px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors tabular-nums ${
                        activeStorage === st
                          ? 'bg-emerald-700 text-white border-emerald-700'
                          : 'bg-white text-neutral-800 border-neutral-300 hover:border-emerald-500'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.colors.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-neutral-700 mb-2">
                  Colour Options: <span className="font-normal text-neutral-600">{activeColor}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                        activeColor === color
                          ? 'border-emerald-700 bg-emerald-50 text-emerald-900'
                          : 'border-neutral-300 bg-white text-neutral-700 hover:border-neutral-400'
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Primary Enquiry CTAs — NO Cart, Checkout, or Online Payment */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl transition-colors"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>WhatsApp Enquiry</span>
            </a>
            <a
              href={`tel:+91${business.mobile}`}
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold text-neutral-900 bg-neutral-100 hover:bg-neutral-200 rounded-xl transition-colors tabular-nums"
            >
              <Phone className="w-4 h-4 shrink-0" />
              <span>Call Showroom ({business.mobile})</span>
            </a>
          </div>

          {/* Full Specifications Table */}
          <div className="pt-6 border-t border-neutral-200">
            <h2 className="font-display font-bold text-lg text-neutral-900 mb-4">
              Specifications
            </h2>
            <dl className="divide-y divide-neutral-200 border border-neutral-200 rounded-xl overflow-hidden bg-white text-sm">
              {[
                ['Display', product.display],
                ['Processor', product.processor],
                ['Rear Camera', product.rearCamera],
                ['Front Camera', product.frontCamera],
                ['Battery', product.battery],
                ['Charging', product.charging],
                ['Network Connectivity', product.network],
                ...(product.os ? [['Operating System', product.os]] : []),
                ['RAM Variants', product.ramOptions.join(', ')],
                ['Storage Variants', product.storageOptions.join(', ')],
                ...(product.otherSpecs ? [['Other Verified Details', product.otherSpecs]] : []),
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 px-4 py-3"
                >
                  <dt className="text-neutral-500 font-medium">{label}</dt>
                  <dd className="sm:col-span-2 text-neutral-900">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      {/* Related Brand Models */}
      {related.length > 0 && (
        <section className="mt-16 pt-12 border-t border-neutral-200">
          <h2 className="font-display font-bold text-2xl text-neutral-900 mb-6">
            More from {product.brandName}
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} business={business} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Lightbox */}
      <LightboxModal
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        title={`${product.modelName} — ${currentSlide.label}`}
        onPrev={
          gallerySlides.length > 1
            ? () =>
                setSelectedIdx(
                  (selectedIdx - 1 + gallerySlides.length) % gallerySlides.length
                )
            : undefined
        }
        onNext={
          gallerySlides.length > 1
            ? () => setSelectedIdx((selectedIdx + 1) % gallerySlides.length)
            : undefined
        }
      >
        <div className="w-full h-[65vh] flex items-center justify-center bg-[#f6f7f6] p-4">
          {currentSlide.type === 'photo' && currentSlide.url ? (
            <img
              src={currentSlide.url}
              alt={`${product.modelName} - ${currentSlide.label}`}
              className="max-h-full max-w-full object-contain"
            />
          ) : (
            <SmartphoneStudioVisual
              modelName={product.modelName}
              brandName={product.brandName}
              cameraLayout={product.cameraLayout}
              colorHex={product.bodyColorHex}
              viewAngle={currentSlide.angleKey}
            />
          )}
        </div>
      </LightboxModal>
    </div>
  );
};
