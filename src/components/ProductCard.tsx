import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import type { BusinessSettings, Product } from '../types/showroom';
import {
  buildProductWhatsAppUrl,
  buildSafeExternalUrl,
  formatPrice,
} from '../utils/catalogLogic';
import { SmartphoneStudioVisual } from './SmartphoneStudioVisual';

interface ProductCardProps {
  product: Product;
  business: BusinessSettings;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, business }) => {
  const [imgError, setImgError] = useState(false);
  const primaryImage = product.images.find(
    (img) => img.isVerifiedPhoto && buildSafeExternalUrl(img.url) !== ''
  );
  const showRealPhoto = Boolean(primaryImage && !imgError);
  const whatsappUrl = buildProductWhatsAppUrl(
    business.whatsapp,
    business.businessName,
    product.modelName
  );
  const priceText = formatPrice(product.price);

  return (
    <article className="group flex flex-col bg-white border border-neutral-200/80 rounded-xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-emerald-200">
      <Link
        to={`/product/${product.id}`}
        className="relative aspect-[4/3] w-full bg-[#f6f7f6] flex items-center justify-center overflow-hidden border-b border-neutral-100"
        aria-label={`View ${product.modelName} details`}
      >
        {showRealPhoto && primaryImage ? (
          <img
            src={buildSafeExternalUrl(primaryImage.url)}
            alt={product.modelName}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-contain p-3 mix-blend-multiply transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <SmartphoneStudioVisual
            modelName={product.modelName}
            brandName={product.brandName}
            cameraLayout={product.cameraLayout}
            colorHex={product.bodyColorHex}
            viewAngle="angled"
            compact
          />
        )}
      </Link>

      <div className="flex flex-col flex-1 p-4 gap-3">
        <div>
          <p className="text-xs font-medium text-neutral-500">
            <span>{product.brandName}</span>
            <span aria-hidden="true" className="mx-1.5">·</span>
            <span>{product.network}</span>
          </p>
          <Link to={`/product/${product.id}`}>
            <h3 className="mt-1 font-display font-semibold text-neutral-900 text-[15px] leading-snug line-clamp-2 group-hover:text-emerald-700 transition-colors">
              {product.modelName}
            </h3>
          </Link>
        </div>

        <dl className="grid grid-cols-1 gap-1.5 text-xs text-neutral-600">
          <div className="flex items-baseline justify-between gap-2 border-b border-neutral-100 pb-1">
            <dt className="text-neutral-500 shrink-0">RAM / Storage</dt>
            <dd className="text-neutral-900 font-medium text-right truncate tabular-nums">
              {product.ramOptions.join('/')} · {product.storageOptions.join('/')}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-2 border-b border-neutral-100 pb-1">
            <dt className="text-neutral-500 shrink-0">Display</dt>
            <dd className="text-neutral-800 text-right truncate">{product.display}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-2 border-b border-neutral-100 pb-1">
            <dt className="text-neutral-500 shrink-0">Camera</dt>
            <dd className="text-neutral-800 text-right truncate">{product.rearCamera}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <dt className="text-neutral-500 shrink-0">Battery</dt>
            <dd className="text-neutral-800 text-right truncate tabular-nums">{product.battery}</dd>
          </div>
        </dl>

        <div className="mt-auto pt-2 flex flex-col gap-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <span
              className={`font-display font-semibold tabular-nums ${
                product.price ? 'text-base text-neutral-900' : 'text-sm text-emerald-700'
              }`}
            >
              {priceText}
            </span>
            <span className="text-[11px] text-neutral-500 truncate">
              {product.availability}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Link
              to={`/product/${product.id}`}
              className="inline-flex items-center justify-center px-3 py-2 text-xs font-semibold text-neutral-800 bg-neutral-100 hover:bg-neutral-200 rounded-lg transition-colors whitespace-nowrap"
            >
              View Details
            </Link>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap"
              aria-label={`WhatsApp enquiry for ${product.modelName}`}
            >
              <MessageCircle className="w-3.5 h-3.5 shrink-0" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </article>
  );
};
