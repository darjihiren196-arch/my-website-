import React, { useMemo, useState } from 'react';
import {
  BatteryCharging,
  Cable,
  Ear,
  Headphones,
  MessageCircle,
  Package,
  Shield,
  Smartphone,
  Zap,
} from 'lucide-react';
import { useShowroom } from '../context/ShowroomContext';
import { ACCESSORY_CATEGORIES, type AccessoryCategory } from '../types/showroom';
import { ACCESSORIES_STUDIO_IMAGE } from '../data/businessDefaults';
import {
  buildSafeExternalUrl,
  buildWhatsAppUrl,
  formatPrice,
} from '../utils/catalogLogic';

function CategoryIcon({ category }: { category: AccessoryCategory }) {
  switch (category) {
    case 'Mobile Covers':
      return <Smartphone className="w-7 h-7 text-emerald-700" />;
    case 'Screen Protectors':
    case 'Tempered Glass':
      return <Shield className="w-7 h-7 text-emerald-700" />;
    case 'Chargers':
      return <Zap className="w-7 h-7 text-emerald-700" />;
    case 'Charging Cables':
      return <Cable className="w-7 h-7 text-emerald-700" />;
    case 'Earphones':
      return <Ear className="w-7 h-7 text-emerald-700" />;
    case 'Headphones':
      return <Headphones className="w-7 h-7 text-emerald-700" />;
    case 'Power Banks':
      return <BatteryCharging className="w-7 h-7 text-emerald-700" />;
    default:
      return <Package className="w-7 h-7 text-emerald-700" />;
  }
}

export const AccessoriesPage: React.FC = () => {
  const { accessories, business } = useShowroom();
  const [selectedCategory, setSelectedCategory] = useState<'all' | AccessoryCategory>('all');

  const filtered = useMemo(() => {
    if (selectedCategory === 'all') return accessories;
    return accessories.filter((a) => a.category === selectedCategory);
  }, [accessories, selectedCategory]);

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pb-10 border-b border-neutral-200">
        <div className="lg:col-span-7">
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-neutral-900 tracking-tight">
            Mobile Accessories
          </h1>
          <p className="mt-3 text-base text-neutral-600 leading-relaxed max-w-2xl">
            Everyday protection, fast charging, and audio accessories available at Shree Ganesh Mobile Showroom in Tharad. Message us on WhatsApp with your smartphone model to confirm compatibility and price.
          </p>
        </div>
        <div className="lg:col-span-5">
          <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-neutral-200 bg-[#f6f7f6]">
            <img
              src={ACCESSORIES_STUDIO_IMAGE}
              alt="Smartphone protective cover, wall charger, braided cable, wireless earbuds, and power bank"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Accessory categories">
        <button
          type="button"
          role="tab"
          aria-selected={selectedCategory === 'all'}
          onClick={() => setSelectedCategory('all')}
          className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
            selectedCategory === 'all'
              ? 'bg-emerald-700 text-white'
              : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
          }`}
        >
          All Categories
        </button>
        {ACCESSORY_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={selectedCategory === cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              selectedCategory === cat
                ? 'bg-emerald-700 text-white'
                : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid */}
      {filtered.length > 0 ? (
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item) => {
            const safeUrl = buildSafeExternalUrl(item.imageUrl);
            const whatsappUrl = buildWhatsAppUrl(
              business.whatsapp,
              `Hello, I want to enquire about ${item.name} (${item.category}) at ${business.businessName}.`
            );
            return (
              <article
                key={item.id}
                className="flex flex-col bg-white border border-neutral-200 rounded-xl overflow-hidden"
              >
                <div className="aspect-[16/10] bg-[#f6f7f6] flex items-center justify-center border-b border-neutral-100 overflow-hidden">
                  {safeUrl && item.isVerifiedPhoto ? (
                    <img
                      src={safeUrl}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-neutral-500 p-4 text-center">
                      <div className="w-14 h-14 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center">
                        <CategoryIcon category={item.category} />
                      </div>
                      <span className="text-xs font-medium text-neutral-500">
                        {item.category}
                      </span>
                    </div>
                  )}
                </div>

                <div className="p-5 flex flex-col flex-1 gap-3">
                  <div>
                    <p className="text-xs text-neutral-500">
                      <span>{item.category}</span>
                      <span aria-hidden="true" className="mx-1.5">·</span>
                      <span>{item.availability}</span>
                    </p>
                    <h2 className="mt-1 font-display font-semibold text-lg text-neutral-900">
                      {item.name}
                    </h2>
                  </div>
                  <p className="text-sm text-neutral-600 leading-relaxed flex-1">
                    {item.description}
                  </p>
                  <div className="pt-3 border-t border-neutral-100 flex items-center justify-between gap-3">
                    <span
                      className={`font-display font-semibold text-sm tabular-nums ${
                        item.price ? 'text-neutral-900' : 'text-emerald-700'
                      }`}
                    >
                      {formatPrice(item.price)}
                    </span>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Enquire</span>
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="mt-8 bg-neutral-50 border border-neutral-200 rounded-xl p-10 text-center">
          <p className="text-sm text-neutral-600">
            No accessories listed in {selectedCategory} right now. Contact us on WhatsApp to ask about availability.
          </p>
        </div>
      )}
    </div>
  );
};
