import type { BusinessSettings, GalleryPhoto } from '../types/showroom';

import heroBannerImage from '../assets/images/hero_flagship_smartphones_1798601128712.jpg';
import accessoriesStudioImage from '../assets/images/accessories_flatlay_studio_1798601128832.jpg';

export const SHOWROOM_LOGO_URL =
  './assets/aistudio/WhatsApp_Image_2026-12-29_at_21.24.10_177f7db8.jpeg';

export const HERO_BANNER_IMAGE = heroBannerImage;

export const ACCESSORIES_STUDIO_IMAGE = accessoriesStudioImage;

export const EXACT_BUSINESS_INFO: BusinessSettings = {
  businessName: 'Shree Ganesh Mobile Showroom',
  ownerName: 'Dinesh Bhai',
  address: 'Ekta Complex, Main Bazar, Tharad, Gujarat',
  pinCode: '385565',
  mobile: '9978456155',
  whatsapp: '9978456155',
  email: 'dr6860784@gmail.com',
  mapsUrl: 'https://maps.app.goo.gl/NfDPEZuhsjJetp5x9',
  instagramUrl:
    'https://www.instagram.com/shreeganeshmobile4261?jplx=MWtta3p1NGNmMjY3cw==',
  aboutText:
    'Shree Ganesh Mobile Showroom, owned by Dinesh Bhai, is located at Ekta Complex, Main Bazar, Tharad, Gujarat. We offer the latest smartphones across leading brands, genuine mobile accessories, dependable repair services, mobile exchange, old mobile buying, and convenient EMI finance options right in the heart of Tharad. Visit our showroom to experience devices in person and speak directly with our team for honest guidance and current pricing.',
  openingHours: [
    'Monday: 9:00 AM – 8:00 PM',
    'Tuesday: 9:00 AM – 8:00 PM',
    'Wednesday: 9:00 AM – 8:00 PM',
    'Thursday: 9:00 AM – 8:00 PM',
    'Friday: 9:00 AM – 8:00 PM',
    'Saturday: 9:00 AM – 8:00 PM',
    'Sunday: CLOSED',
  ],
};

// Actual owner-provided showroom photographs — never replaced with AI-generated shop images.
// First photo is prominently displayed in the About section.
export const INITIAL_SHOWROOM_GALLERY: GalleryPhoto[] = [
  {
    id: 'showroom-exterior',
    title: 'Shree Ganesh Mobile Showroom Exterior',
    caption: 'Front view of Shree Ganesh Mobile Showroom at Ekta Complex, Main Bazar, Tharad.',
    imageUrl: './assets/aistudio/WhatsApp_Image_2026-12-28_at_18.26.31_6224b675.jpeg',
    isPrimaryAbout: true,
    sortOrder: 1,
  },
  {
    id: 'showroom-counter-owner',
    title: 'Showroom Counter & Brand Wall',
    caption: 'Main showroom counter featuring smartphones from Samsung, OnePlus, Vivo, OPPO, and easy EMI assistance.',
    imageUrl: './assets/aistudio/aa_d1774526.jpeg',
    isPrimaryAbout: false,
    sortOrder: 2,
  },
  {
    id: 'showroom-aisle-view',
    title: 'Inside the Showroom',
    caption: 'Wide interior view showing Vivo, OPPO, and smartphone accessory display counters.',
    imageUrl: './assets/aistudio/WhatsApp_Image_2026-12-28_at__d92c157d.jpeg',
    isPrimaryAbout: false,
    sortOrder: 3,
  },
  {
    id: 'showroom-accessories-wall',
    title: 'Accessories & Display Counter',
    caption: 'Mobile covers, chargers, earphones, tempered glass, and smartphone displays available in store.',
    imageUrl: './assets/aistudio/WhatsApp_Image_2026-12-28_at_18.26.32_0f7ef8f8.jpeg',
    isPrimaryAbout: false,
    sortOrder: 4,
  },
];

// Strictly ONLY these five finance providers as requested.
// Note: HDB means HDB Financial Services (NEVER HDFC Bank).
export interface EmiProvider {
  id: string;
  shortName: string;
  fullName: string;
  monogram: string;
  accentColor: string;
  note: string;
}

export const EMI_PROVIDERS: EmiProvider[] = [
  {
    id: 'bajaj-finance',
    shortName: 'Bajaj Finance',
    fullName: 'Bajaj Finance Limited',
    monogram: 'BF',
    accentColor: '#0056a3',
    note: 'Available in showroom — contact us for current eligibility and documentation.',
  },
  {
    id: 'hdb',
    shortName: 'HDB',
    fullName: 'HDB Financial Services',
    monogram: 'HDB',
    accentColor: '#004c8f',
    note: 'HDB Financial Services consumer durable finance available at our counter.',
  },
  {
    id: 'idfc',
    shortName: 'IDFC',
    fullName: 'IDFC FIRST Bank Consumer Finance',
    monogram: 'IDFC',
    accentColor: '#9c1d26',
    note: 'Ask our showroom team for IDFC finance availability on your selected model.',
  },
  {
    id: 'tvs',
    shortName: 'TVS',
    fullName: 'TVS Credit Services',
    monogram: 'TVS',
    accentColor: '#1b3d8f',
    note: 'TVS Credit smartphone financing available subject to provider approval.',
  },
  {
    id: 'dmi',
    shortName: 'DMI',
    fullName: 'DMI Finance',
    monogram: 'DMI',
    accentColor: '#1e3a5f',
    note: 'DMI Finance options supported — reach out on WhatsApp for requirements.',
  },
];

export interface ShowroomService {
  id: string;
  number: string;
  title: string;
  description: string;
  iconName:
    | 'wrench'
    | 'smartphone'
    | 'banknote'
    | 'refresh'
    | 'credit-card'
    | 'headphones'
    | 'cpu'
    | 'settings';
}

export const SHOWROOM_SERVICES: ShowroomService[] = [
  {
    id: 'mobile-repairing',
    number: '01',
    title: 'Mobile Repairing',
    description:
      'Hardware inspection and dependable repairing for leading smartphone brands. Bring your device to our showroom counter for diagnosis.',
    iconName: 'wrench',
  },
  {
    id: 'screen-replacement',
    number: '02',
    title: 'Screen Replacement',
    description:
      'Display glass and screen replacement services for cracked or unresponsive smartphone screens. Contact us with your model name.',
    iconName: 'smartphone',
  },
  {
    id: 'old-mobile-buying',
    number: '03',
    title: 'Old Mobile Buying',
    description:
      'Looking to sell your current smartphone? Visit Shree Ganesh Mobile Showroom for an in-person inspection and evaluation.',
    iconName: 'banknote',
  },
  {
    id: 'mobile-exchange',
    number: '04',
    title: 'Mobile Exchange',
    description:
      'Upgrade to a newer smartphone by exchanging your existing handset at our Tharad showroom counter.',
    iconName: 'refresh',
  },
  {
    id: 'emi-facility',
    number: '05',
    title: 'EMI Facility',
    description:
      'Finance support available through Bajaj Finance, HDB Financial Services, IDFC, TVS, and DMI. Ask us for required documents.',
    iconName: 'credit-card',
  },
  {
    id: 'mobile-accessories',
    number: '06',
    title: 'Mobile Accessories',
    description:
      'Covers, tempered glass, screen protectors, chargers, charging cables, earphones, headphones, and power banks.',
    iconName: 'headphones',
  },
  {
    id: 'software-services',
    number: '07',
    title: 'Software Services',
    description:
      'Phone setup, data transfer, software updates, backup assistance, and routine troubleshooting support.',
    iconName: 'cpu',
  },
  {
    id: 'other-services',
    number: '08',
    title: 'Other Mobile Services',
    description:
      'General smartphone guidance, accessory fitting, SIM and device support at Ekta Complex, Main Bazar.',
    iconName: 'settings',
  },
];
