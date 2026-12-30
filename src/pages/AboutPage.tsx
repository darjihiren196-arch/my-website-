import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, Phone } from 'lucide-react';
import { useShowroom } from '../context/ShowroomContext';
import { LightboxModal } from '../components/LightboxModal';
import { buildSafeExternalUrl, buildWhatsAppUrl } from '../utils/catalogLogic';

export const AboutPage: React.FC = () => {
  const { business, gallery } = useShowroom();
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const primaryPhoto = gallery.find((g) => g.isPrimaryAbout) || gallery[0] || null;
  const remainingPhotos = gallery.filter((g) => g.id !== primaryPhoto?.id);

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Main About Split with First Actual Showroom Photograph */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center">
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-neutral-900 tracking-tight">
            About {business.businessName}
          </h1>
          <p className="mt-4 text-base text-neutral-700 leading-relaxed">
            {business.aboutText}
          </p>

          <dl className="mt-6 divide-y divide-neutral-200 border-t border-b border-neutral-200 text-sm">
            <div className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
              <dt className="text-neutral-500 font-medium">Business Name</dt>
              <dd className="text-neutral-900 font-semibold">{business.businessName}</dd>
            </div>
            <div className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
              <dt className="text-neutral-500 font-medium">Owner</dt>
              <dd className="text-neutral-900 font-semibold">{business.ownerName}</dd>
            </div>
            <div className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
              <dt className="text-neutral-500 font-medium">Address</dt>
              <dd className="text-neutral-900 text-left sm:text-right">
                {business.address} – {business.pinCode}
              </dd>
            </div>
            <div className="py-3 flex flex-col sm:flex-row sm:justify-between gap-1">
              <dt className="text-neutral-500 font-medium">Mobile / WhatsApp</dt>
              <dd className="text-neutral-900 tabular-nums">{business.mobile}</dd>
            </div>
          </dl>

          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href={buildWhatsAppUrl(
                business.whatsapp,
                `Hello, I want to enquire about ${business.businessName}.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Message</span>
            </a>
            <a
              href={`tel:+91${business.mobile}`}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-neutral-900 bg-neutral-100 hover:bg-neutral-200 rounded-lg tabular-nums"
            >
              <Phone className="w-4 h-4" />
              <span>Call Showroom</span>
            </a>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg"
            >
              <span>Visit Contact Page</span>
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          {primaryPhoto && (
            <button
              type="button"
              onClick={() => setLightboxIdx(0)}
              className="group relative block w-full h-full min-h-[340px] rounded-2xl overflow-hidden border border-neutral-200 text-left"
              aria-label={`Enlarge ${primaryPhoto.title}`}
            >
              <img
                src={buildSafeExternalUrl(primaryPhoto.imageUrl)}
                alt={primaryPhoto.title}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent p-5 text-white">
                <p className="font-display font-semibold text-base">{primaryPhoto.title}</p>
                <p className="text-xs text-neutral-200 mt-0.5">{primaryPhoto.caption}</p>
              </div>
            </button>
          )}
        </div>
      </div>

      {/* Remaining Actual Showroom Photographs */}
      {remainingPhotos.length > 0 && (
        <section className="mt-16 pt-12 border-t border-neutral-200">
          <h2 className="font-display font-bold text-2xl text-neutral-900 mb-2">
            Showroom Photo Gallery
          </h2>
          <p className="text-sm text-neutral-600 mb-6">
            Real photographs from inside {business.businessName}. Click any photograph to enlarge.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {remainingPhotos.map((photo) => {
              const fullIdx = gallery.findIndex((g) => g.id === photo.id);
              return (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxIdx(fullIdx)}
                  className="group flex flex-col bg-white border border-neutral-200 rounded-xl overflow-hidden text-left hover:border-emerald-300 transition-colors"
                >
                  <div className="aspect-[4/3] w-full bg-neutral-100 overflow-hidden">
                    <img
                      src={buildSafeExternalUrl(photo.imageUrl)}
                      alt={photo.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="font-display font-semibold text-sm text-neutral-900">
                      {photo.title}
                    </h3>
                    <p className="mt-1 text-xs text-neutral-600">{photo.caption}</p>
                  </div>
                </button>
              );
            })}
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
