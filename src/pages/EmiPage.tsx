import React from 'react';
import { MessageCircle, Phone } from 'lucide-react';
import { useShowroom } from '../context/ShowroomContext';
import { EMI_PROVIDERS } from '../data/businessDefaults';
import { buildWhatsAppUrl } from '../utils/catalogLogic';

export const EmiPage: React.FC = () => {
  const { business } = useShowroom();
  const whatsappUrl = buildWhatsAppUrl(
    business.whatsapp,
    `Hello, I want to enquire about EMI finance options at ${business.businessName}.`
  );

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="pb-8 border-b border-neutral-200 max-w-3xl">
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-neutral-900 tracking-tight">
          EMI Finance Facility
        </h1>
        <p className="mt-3 text-base text-neutral-600 leading-relaxed">
          Shree Ganesh Mobile Showroom supports smartphone financing exclusively through the following five finance providers. Exact eligibility, documentation, and terms are confirmed directly at the showroom counter by the respective provider.
        </p>
      </div>

      {/* Strictly ONLY these 5 finance providers (HDB = HDB Financial Services) */}
      <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
        {EMI_PROVIDERS.map((provider) => (
          <article
            key={provider.id}
            className="flex flex-col justify-between bg-white border border-neutral-200 rounded-xl p-6 text-center"
          >
            <div>
              <div className="h-16 flex items-center justify-center mb-3">
                <span
                  className="font-display font-extrabold text-3xl tracking-tight"
                  style={{ color: provider.accentColor }}
                >
                  {provider.monogram}
                </span>
              </div>
              <h2 className="font-display font-bold text-lg text-neutral-900">
                {provider.shortName}
              </h2>
              <p className="text-xs font-medium text-neutral-500 mt-0.5">
                {provider.fullName}
              </p>
              <p className="mt-3 text-xs text-neutral-600 leading-relaxed">
                {provider.note}
              </p>
            </div>
          </article>
        ))}
      </div>

      {/* Enquiry Strip */}
      <div className="mt-12 bg-[#f6f7f6] border border-neutral-200 rounded-2xl p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="max-w-xl">
          <h2 className="font-display font-bold text-xl text-neutral-900">
            Enquire About EMI Availability
          </h2>
          <p className="mt-2 text-sm text-neutral-600 leading-relaxed">
            Share the smartphone model you are interested in via WhatsApp or call our showroom to check which documents to bring with you. Approval, down payment, and interest terms depend on the selected finance provider.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp Enquiry</span>
          </a>
          <a
            href={`tel:+91${business.mobile}`}
            className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-neutral-900 bg-white border border-neutral-300 hover:bg-neutral-100 rounded-lg transition-colors tabular-nums"
          >
            <Phone className="w-4 h-4" />
            <span>Call Now</span>
          </a>
        </div>
      </div>
    </div>
  );
};
