import React, { useState } from 'react';
import {
  Clock,
  ExternalLink,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  User,
} from 'lucide-react';
import { useShowroom } from '../context/ShowroomContext';
import { LightboxModal } from '../components/LightboxModal';
import { buildSafeExternalUrl, buildWhatsAppUrl } from '../utils/catalogLogic';

export const ContactPage: React.FC = () => {
  const { business, gallery } = useShowroom();
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const whatsappUrl = buildWhatsAppUrl(
    business.whatsapp,
    `Hello, I want to contact ${business.businessName}, Tharad.`
  );
  const safeMaps = buildSafeExternalUrl(business.mapsUrl);
  const safeInstagram = buildSafeExternalUrl(business.instagramUrl);

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="pb-8 border-b border-neutral-200 max-w-3xl">
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-neutral-900 tracking-tight">
          Contact Us
        </h1>
        <p className="mt-3 text-base text-neutral-600">
          Reach {business.businessName} directly by phone, WhatsApp, or email, or visit us at Ekta Complex, Main Bazar, Tharad.
        </p>
      </div>

      {/* Contact Info + Hours Grid */}
      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 bg-white border border-neutral-200 rounded-2xl p-6 sm:p-8 space-y-6">
          <h2 className="font-display font-bold text-xl text-neutral-900">
            Showroom Details
          </h2>

          <dl className="space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <User className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <dt className="text-neutral-500 text-xs font-medium">Business & Owner</dt>
                <dd className="text-neutral-900 font-semibold mt-0.5">
                  {business.businessName} — Owner: {business.ownerName}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <dt className="text-neutral-500 text-xs font-medium">Complete Address</dt>
                <dd className="text-neutral-900 mt-0.5">
                  {business.address} – {business.pinCode}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <dt className="text-neutral-500 text-xs font-medium">Mobile & WhatsApp</dt>
                <dd className="text-neutral-900 font-semibold mt-0.5 tabular-nums">
                  {business.mobile}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <dt className="text-neutral-500 text-xs font-medium">Email</dt>
                <dd className="text-neutral-900 mt-0.5 break-all">{business.email}</dd>
              </div>
            </div>
          </dl>

          {/* All Required Working Action Buttons */}
          <div className="pt-5 border-t border-neutral-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <a
              href={`tel:+91${business.mobile}`}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors"
            >
              <Phone className="w-4 h-4 shrink-0" />
              <span>Call Now</span>
            </a>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-neutral-900 hover:bg-neutral-800 rounded-lg transition-colors"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>WhatsApp Message</span>
            </a>

            <a
              href={`mailto:${business.email}`}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-neutral-900 bg-neutral-100 hover:bg-neutral-200 rounded-lg transition-colors"
            >
              <Mail className="w-4 h-4 shrink-0" />
              <span>Send Email</span>
            </a>

            {safeMaps && (
              <a
                href={safeMaps}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors"
              >
                <MapPin className="w-4 h-4 shrink-0" />
                <span>Open Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
            )}

            {safeInstagram && (
              <a
                href={safeInstagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-neutral-800 bg-white hover:bg-neutral-50 border border-neutral-300 rounded-lg transition-colors sm:col-span-1 lg:col-span-2"
              >
                <Instagram className="w-4 h-4 shrink-0" />
                <span>Visit Instagram</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
            )}
          </div>
        </div>

        {/* Exact Opening Hours */}
        <div className="lg:col-span-5 bg-[#f6f7f6] border border-neutral-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-5">
              <Clock className="w-5 h-5 text-emerald-700" />
              <h2 className="font-display font-bold text-xl text-neutral-900">
                Opening Hours
              </h2>
            </div>

            <ul className="divide-y divide-neutral-200 text-sm">
              {business.openingHours.map((line) => {
                const isClosed = line.toUpperCase().includes('CLOSED');
                const [day, ...rest] = line.split(':');
                const hours = rest.join(':').trim();
                return (
                  <li
                    key={line}
                    className="py-3 flex items-center justify-between gap-4"
                  >
                    <span className="font-medium text-neutral-800">{day}</span>
                    <span
                      className={`tabular-nums font-semibold ${
                        isClosed ? 'text-red-700' : 'text-neutral-900'
                      }`}
                    >
                      {hours}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          <p className="mt-6 text-xs text-neutral-500">
            Showroom timings may vary on public holidays. Feel free to call or WhatsApp before visiting.
          </p>
        </div>
      </div>

      {/* Showroom Photo Gallery */}
      {gallery.length > 0 && (
        <section className="mt-16 pt-12 border-t border-neutral-200">
          <h2 className="font-display font-bold text-2xl text-neutral-900 mb-2">
            Showroom Photo Gallery
          </h2>
          <p className="text-sm text-neutral-600 mb-6">
            Actual photographs of Shree Ganesh Mobile Showroom in Tharad. Click any image to view full screen.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {gallery.map((photo, idx) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => setLightboxIdx(idx)}
                className="group flex flex-col bg-white border border-neutral-200 rounded-xl overflow-hidden text-left hover:border-emerald-300 transition-colors"
              >
                <div className="aspect-[4/3] w-full bg-neutral-100 overflow-hidden">
                  <img
                    src={buildSafeExternalUrl(photo.imageUrl)}
                    alt={photo.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-3.5">
                  <h3 className="font-display font-semibold text-sm text-neutral-900">
                    {photo.title}
                  </h3>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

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
