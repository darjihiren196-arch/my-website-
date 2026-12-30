import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useShowroom } from '../context/ShowroomContext';
import { BrandLogoMark } from '../components/BrandLogoMark';

export const BrandsPage: React.FC = () => {
  const { brands, products } = useShowroom();
  const mainBrands = brands.filter((b) => b.isMain);
  const moreBrands = brands.filter((b) => !b.isMain);

  const countFor = (brandId: string) =>
    products.filter((p) => p.brandId === brandId).length;

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="pb-8 border-b border-neutral-200">
        <h1 className="font-display font-bold text-3xl text-neutral-900 tracking-tight">
          Smartphone Brands
        </h1>
        <p className="mt-2 text-base text-neutral-600 max-w-2xl">
          Explore our seven main smartphone brands and additional brands available on showroom enquiry.
        </p>
      </div>

      {/* Seven Main Brands */}
      <section className="py-10">
        <h2 className="font-display font-bold text-xl text-neutral-900 mb-6">
          Main Mobile Brands
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {mainBrands.map((brand) => {
            const count = countFor(brand.id);
            return (
              <Link
                key={brand.id}
                to={`/brands/${brand.slug}`}
                className="group flex flex-col justify-between bg-white border border-neutral-200 rounded-xl p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
              >
                <div className="min-h-[42px] flex items-center">
                  <BrandLogoMark name={brand.name} slug={brand.slug} />
                </div>
                <div className="mt-5">
                  <h3 className="font-display font-semibold text-lg text-neutral-900 group-hover:text-emerald-700 transition-colors">
                    {brand.name}
                  </h3>
                  <p className="mt-1 text-sm text-neutral-600 leading-relaxed">
                    {brand.tagline}
                  </p>
                  <p className="mt-3 text-xs text-neutral-500 tabular-nums">
                    {count} {count === 1 ? 'model' : 'models'} available to browse
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
                    <span>Explore Models</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* More Brands Section */}
      <section id="more-brands" className="pt-10 border-t border-neutral-200 scroll-mt-20">
        <h2 className="font-display font-bold text-xl text-neutral-900 mb-2">
          More Brands
        </h2>
        <p className="text-sm text-neutral-600 mb-6">
          Additional brands supported at Shree Ganesh Mobile Showroom. Ask on WhatsApp for current models and pricing.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {moreBrands.map((brand) => {
            const count = countFor(brand.id);
            return (
              <Link
                key={brand.id}
                to={`/brands/${brand.slug}`}
                className="group bg-[#f6f7f6] border border-neutral-200 rounded-xl p-5 hover:bg-white hover:border-emerald-300 hover:shadow-sm transition-all"
              >
                <h3 className="font-display font-semibold text-base text-neutral-900 group-hover:text-emerald-700 transition-colors">
                  {brand.name}
                </h3>
                <p className="mt-1 text-xs text-neutral-500 tabular-nums">
                  {count > 0 ? `${count} listed` : 'Enquire in store'}
                </p>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
};
