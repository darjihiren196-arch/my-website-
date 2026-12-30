import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, MessageCircle, Search, X } from 'lucide-react';
import { useShowroom } from '../context/ShowroomContext';
import { SHOWROOM_LOGO_URL } from '../data/businessDefaults';
import { buildWhatsAppUrl } from '../utils/catalogLogic';

const NAV_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/mobiles', label: 'Mobiles' },
  { to: '/brands', label: 'Brands' },
  { to: '/accessories', label: 'Accessories' },
  { to: '/services', label: 'Services' },
  { to: '/emi', label: 'EMI' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export const Header: React.FC = () => {
  const { business } = useShowroom();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');

  const whatsappUrl = buildWhatsAppUrl(
    business.whatsapp,
    `Hello, I want to enquire about smartphones at ${business.businessName}.`
  );

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = quickQuery.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    if (trimmed) {
      navigate(`/mobiles?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/mobiles');
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-neutral-200">
      <div className="max-w-[1320px] mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4 overflow-hidden">
        {/* Left: Circular Showroom Logo + Name */}
        <Link
          to="/"
          className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1 lg:flex-initial focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 rounded-md"
        >
          <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-full overflow-hidden border border-neutral-200 shrink-0 bg-white inline-flex items-center justify-center">
            <img
              src={SHOWROOM_LOGO_URL}
              alt={business.businessName}
              className="w-full h-full object-cover scale-[1.35]"
            />
          </span>
          <span className="font-display font-bold text-neutral-900 text-xs sm:text-[15px] tracking-tight whitespace-nowrap truncate">
            {business.businessName}
          </span>
        </Link>

        {/* Center: Desktop Navigation */}
        <nav
          aria-label="Primary"
          className="hidden lg:flex items-center gap-5 xl:gap-6 shrink-0"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `text-sm font-medium whitespace-nowrap shrink-0 transition-colors border-b-2 py-1 ${
                  isActive
                    ? 'text-emerald-700 border-emerald-700'
                    : 'text-neutral-700 border-transparent hover:text-emerald-700 hover:border-emerald-200'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right: Search Icon + WhatsApp Icon + Mobile Hamburger */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label={searchOpen ? 'Close search' : 'Search smartphones'}
            aria-expanded={searchOpen}
            className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-lg text-neutral-700 hover:text-emerald-700 hover:bg-neutral-100 transition-colors"
          >
            {searchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
          </button>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open WhatsApp chat"
            className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-lg text-white bg-emerald-700 hover:bg-emerald-800 transition-colors"
          >
            <MessageCircle className="w-5 h-5" />
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg text-neutral-700 hover:bg-neutral-100 transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-neutral-100 bg-neutral-50 px-4 sm:px-6 lg:px-8 py-3">
          <form
            onSubmit={handleSearchSubmit}
            className="max-w-2xl mx-auto flex items-center gap-2"
          >
            <label htmlFor="header-search-input" className="sr-only">
              Search by brand, model, RAM, storage, or price
            </label>
            <input
              id="header-search-input"
              type="search"
              autoFocus
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder="Search brand, model, RAM, storage (e.g. Samsung, 12GB, iPhone 16)..."
              className="flex-1 px-3.5 py-2.5 text-sm bg-white border border-neutral-300 rounded-lg text-neutral-900 placeholder:text-neutral-500 focus:outline-none focus:border-emerald-700"
            />
            <button
              type="submit"
              className="px-4 py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-neutral-200 bg-white px-4 py-3"
        >
          <div className="flex flex-col divide-y divide-neutral-100">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `py-3 px-2 text-base font-medium rounded-md transition-colors ${
                    isActive
                      ? 'text-emerald-700 bg-emerald-50'
                      : 'text-neutral-800 hover:bg-neutral-50'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
};
