import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useShowroom } from '../context/ShowroomContext';
import { buildWhatsAppUrl } from '../utils/catalogLogic';

export const FloatingWhatsApp: React.FC = () => {
  const { business } = useShowroom();
  const url = buildWhatsAppUrl(
    business.whatsapp,
    `Hello, I want to enquire about smartphones at ${business.businessName}.`
  );

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Chat on WhatsApp with ${business.businessName}`}
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white font-display font-semibold text-sm shadow-lg transition-transform duration-200 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
    >
      <MessageCircle className="w-5 h-5 shrink-0" />
      <span className="hidden sm:inline whitespace-nowrap">WhatsApp</span>
    </a>
  );
};
