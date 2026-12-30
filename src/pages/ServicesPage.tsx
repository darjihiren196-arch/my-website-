import React from 'react';
import {
  Banknote,
  Cpu,
  CreditCard,
  Headphones,
  MessageCircle,
  Phone,
  RefreshCw,
  Settings,
  Smartphone,
  Wrench,
} from 'lucide-react';
import { useShowroom } from '../context/ShowroomContext';
import { SHOWROOM_SERVICES, type ShowroomService } from '../data/businessDefaults';
import { buildWhatsAppUrl } from '../utils/catalogLogic';

function ServiceIcon({ name }: { name: ShowroomService['iconName'] }) {
  const cls = 'w-6 h-6 text-emerald-700';
  switch (name) {
    case 'wrench':
      return <Wrench className={cls} />;
    case 'smartphone':
      return <Smartphone className={cls} />;
    case 'banknote':
      return <Banknote className={cls} />;
    case 'refresh':
      return <RefreshCw className={cls} />;
    case 'credit-card':
      return <CreditCard className={cls} />;
    case 'headphones':
      return <Headphones className={cls} />;
    case 'cpu':
      return <Cpu className={cls} />;
    default:
      return <Settings className={cls} />;
  }
}

export const ServicesPage: React.FC = () => {
  const { business } = useShowroom();

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="pb-8 border-b border-neutral-200 max-w-3xl">
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-neutral-900 tracking-tight">
          Mobile Services
        </h1>
        <p className="mt-3 text-base text-neutral-600 leading-relaxed">
          Visit Shree Ganesh Mobile Showroom at {business.address} for dependable smartphone servicing, repairs, exchanges, and in-store support. Contact us for service estimates based on your exact phone model.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {SHOWROOM_SERVICES.map((service) => {
          const whatsappUrl = buildWhatsAppUrl(
            business.whatsapp,
            `Hello, I want to enquire about ${service.title} at ${business.businessName}.`
          );
          return (
            <article
              key={service.id}
              className="flex flex-col bg-white border border-neutral-200 rounded-xl p-6 transition-all hover:border-emerald-300 hover:shadow-sm"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center">
                  <ServiceIcon name={service.iconName} />
                </div>
                <span className="font-display font-semibold text-xs text-neutral-400 tabular-nums">
                  {service.number}
                </span>
              </div>

              <h2 className="font-display font-semibold text-lg text-neutral-900">
                {service.title}
              </h2>
              <p className="mt-2 text-sm text-neutral-600 leading-relaxed flex-1">
                {service.description}
              </p>

              <div className="mt-5 pt-4 border-t border-neutral-100">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Contact for {service.title}</span>
                </a>
              </div>
            </article>
          );
        })}
      </div>

      {/* Direct Support Callout */}
      <div className="mt-14 bg-neutral-950 text-white rounded-2xl p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="font-display font-bold text-2xl">
            Need help with your smartphone?
          </h2>
          <p className="mt-1.5 text-sm text-neutral-300 max-w-xl">
            Speak directly with {business.ownerName} and our showroom team during opening hours (Monday to Saturday, 9:00 AM – 8:00 PM).
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <a
            href={`tel:+91${business.mobile}`}
            className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold bg-white text-neutral-900 hover:bg-neutral-100 rounded-lg tabular-nums"
          >
            <Phone className="w-4 h-4" />
            <span>Call {business.mobile}</span>
          </a>
          <a
            href={buildWhatsAppUrl(
              business.whatsapp,
              `Hello, I need assistance with a mobile service at ${business.businessName}.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg"
          >
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp Us</span>
          </a>
        </div>
      </div>
    </div>
  );
};
