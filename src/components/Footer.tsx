import React from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useShowroom } from '../context/ShowroomContext';
import { SHOWROOM_LOGO_URL } from '../data/businessDefaults';
import { buildSafeExternalUrl, buildWhatsAppUrl } from '../utils/catalogLogic';

export const Footer: React.FC = () => {
  const { business, brands } = useShowroom();
  const mainBrands = brands.filter((b) => b.isMain).slice(0, 7);
  const whatsappUrl = buildWhatsAppUrl(
    business.whatsapp,
    `Hello, I want to enquire about smartphones at ${business.businessName}.`
  );
  const safeMaps = buildSafeExternalUrl(business.mapsUrl);
  const safeInstagram = buildSafeExternalUrl(business.instagramUrl);

  return (
    <footer className="bg-neutral-950 text-neutral-300 border-t border-neutral-800 mt-20">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Showroom Brand Column */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-3">
              <span className="w-12 h-12 rounded-full overflow-hidden bg-white border border-neutral-700 shrink-0 inline-flex items-center justify-center">
                <img
                  src={SHOWROOM_LOGO_URL}
                  alt={business.businessName}
                  className="w-full h-full object-cover scale-[1.35]"
                />
              </span>
              <div>
                <p className="font-display font-bold text-white text-base leading-tight">
                  {business.businessName}
                </p>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Owner: {business.ownerName}
                </p>
              </div>
            </Link>
            <p className="text-sm text-neutral-400 leading-relaxed">
              Your local destination in Tharad, Gujarat for the latest smartphones, genuine accessories, mobile repairs, exchange, and EMI facility.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
              {safeInstagram && (
                <a
                  href={safeInstagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white transition-colors"
                >
                  <Instagram className="w-4 h-4" />
                </a>
              )}
              {safeMaps && (
                <a
                  href={safeMaps}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Google Maps location"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white transition-colors"
                >
                  <MapPin className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          {/* Quick Navigation */}
          <div>
            <h2 className="font-display font-semibold text-white text-sm tracking-wide mb-4">
              Quick Navigation
            </h2>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/" className="hover:text-emerald-400 transition-colors">Home</Link></li>
              <li><Link to="/mobiles" className="hover:text-emerald-400 transition-colors">Mobiles</Link></li>
              <li><Link to="/brands" className="hover:text-emerald-400 transition-colors">Brands</Link></li>
              <li><Link to="/accessories" className="hover:text-emerald-400 transition-colors">Accessories</Link></li>
              <li><Link to="/services" className="hover:text-emerald-400 transition-colors">Services</Link></li>
              <li><Link to="/emi" className="hover:text-emerald-400 transition-colors">EMI Finance</Link></li>
              <li><Link to="/about" className="hover:text-emerald-400 transition-colors">About Us</Link></li>
              <li><Link to="/contact" className="hover:text-emerald-400 transition-colors">Contact</Link></li>
            </ul>
          </div>

          {/* Main Brands */}
          <div>
            <h2 className="font-display font-semibold text-white text-sm tracking-wide mb-4">
              Main Mobile Brands
            </h2>
            <ul className="space-y-2.5 text-sm">
              {mainBrands.map((brand) => (
                <li key={brand.id}>
                  <Link
                    to={`/brands/${brand.slug}`}
                    className="hover:text-emerald-400 transition-colors"
                  >
                    {brand.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/brands#more-brands"
                  className="text-emerald-400 hover:text-emerald-300 transition-colors"
                >
                  More Brands
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Hours */}
          <div className="space-y-5">
            <div>
              <h2 className="font-display font-semibold text-white text-sm tracking-wide mb-3">
                Contact Information
              </h2>
              <div className="space-y-2 text-sm text-neutral-400">
                <p>
                  {business.address} – {business.pinCode}
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <a href={`tel:+91${business.mobile}`} className="text-neutral-200 hover:text-emerald-400 tabular-nums">
                    {business.mobile}
                  </a>
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <a href={`mailto:${business.email}`} className="text-neutral-200 hover:text-emerald-400 break-all">
                    {business.email}
                  </a>
                </p>
              </div>
            </div>

            <div>
              <h2 className="font-display font-semibold text-white text-sm tracking-wide mb-2">
                Opening Hours
              </h2>
              <ul className="space-y-1 text-xs text-neutral-400 tabular-nums">
                {business.openingHours.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-neutral-500">
          <p>
            © {new Date().getFullYear()} {business.businessName}, Tharad. All rights reserved.
          </p>
          <Link
            to="/admin"
            className="text-neutral-500 hover:text-neutral-300 transition-colors"
          >
            Owner Admin Login
          </Link>
        </div>
      </div>
    </footer>
  );
};
