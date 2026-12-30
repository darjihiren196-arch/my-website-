import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CloudUpload,
  Image as ImageIcon,
  Layers,
  LogOut,
  Pencil,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Smartphone,
  Star,
  Tag,
  Trash2,
  Upload,
} from 'lucide-react';
import { useShowroom } from '../../context/ShowroomContext';
import {
  ACCESSORY_CATEGORIES,
  AVAILABILITY_OPTIONS,
  DEFAULT_ADMIN_EMAIL,
  type Accessory,
  type AccessoryCategory,
  type AvailabilityStatus,
  type Brand,
  type BusinessSettings,
  type GalleryPhoto,
  type Offer,
  type Product,
} from '../../types/showroom';
import { SHOWROOM_LOGO_URL } from '../../data/businessDefaults';
import {
  buildSafeExternalUrl,
  countVerifiedPhotos,
  formatPrice,
  slugify,
} from '../../utils/catalogLogic';
import {
  removeAccessory,
  removeBrand,
  removeGalleryPhoto,
  removeOffer,
  removeProduct,
  saveAccessory,
  saveBrand,
  saveBusinessSettings,
  saveGalleryPhoto,
  saveOffer,
  saveProduct,
  syncInitialCatalogToCloud,
  uploadShowroomImage,
} from '../../firebase/storeService';
import { ProductFormModal } from '../../components/admin/ProductFormModal';

type AdminTab =
  | 'overview'
  | 'products'
  | 'brands'
  | 'accessories'
  | 'gallery'
  | 'offers'
  | 'business';

export const AdminPage: React.FC = () => {
  const {
    products,
    brands,
    accessories,
    gallery,
    offers,
    business,
    hasSeededCloud,
    user,
    authReady,
    isAdmin,
    refreshData,
    signInOwner,
    signOutOwner,
  } = useShowroom();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);

  // Products state
  const [productQuery, setProductQuery] = useState('');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showProductForm, setShowProductForm] = useState(false);
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);

  // Brand form state
  const [newBrandName, setNewBrandName] = useState('');
  const [newBrandTagline, setNewBrandTagline] = useState('');
  const [newBrandIsMain, setNewBrandIsMain] = useState(false);

  // Accessory form state
  const [accName, setAccName] = useState('');
  const [accCategory, setAccCategory] = useState<AccessoryCategory>('Mobile Covers');
  const [accPrice, setAccPrice] = useState('');
  const [accDesc, setAccDesc] = useState('');
  const [accAvailability, setAccAvailability] =
    useState<AvailabilityStatus>('Confirm at Showroom');
  const [accImageUrl, setAccImageUrl] = useState('');

  // Gallery form state
  const [galTitle, setGalTitle] = useState('');
  const [galCaption, setGalCaption] = useState('');
  const [galUrl, setGalUrl] = useState('');
  const [galPrimary, setGalPrimary] = useState(false);

  // Offer form state
  const [offerTitle, setOfferTitle] = useState('');
  const [offerDesc, setOfferDesc] = useState('');
  const [offerValid, setOfferValid] = useState('');

  // Business form state
  const [bizDraft, setBizDraft] = useState<BusinessSettings>(business);

  const notify = (msg: string) => {
    setErrorMsg(null);
    setStatusMsg(msg);
  };

  const notifyError = (err: unknown) => {
    setStatusMsg(null);
    setErrorMsg(err instanceof Error ? err.message : 'Operation failed.');
  };

  const filteredProducts = useMemo(() => {
    const q = productQuery.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.modelName.toLowerCase().includes(q) ||
        p.brandName.toLowerCase().includes(q)
    );
  }, [products, productQuery]);

  // --- Auth Loading Gate ---
  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50 p-6">
        <p className="text-sm text-neutral-600">Checking owner authentication...</p>
      </div>
    );
  }

  // --- Owner Sign-In Gate (Unauthenticated) ---
  if (!user) {
    return (
      <div className="min-h-screen bg-[#f6f7f6] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-neutral-200 rounded-2xl p-8 text-center shadow-sm">
          <span className="w-16 h-16 rounded-full overflow-hidden mx-auto border border-neutral-200 bg-white flex items-center justify-center">
            <img
              src={SHOWROOM_LOGO_URL}
              alt="Shree Ganesh Mobile Showroom"
              className="w-full h-full object-cover scale-[1.35]"
            />
          </span>
          <h1 className="mt-4 font-display font-bold text-2xl text-neutral-900">
            Owner Admin Panel
          </h1>
          <p className="mt-2 text-sm text-neutral-600 leading-relaxed">
            Restricted access for the authorized owner of Shree Ganesh Mobile Showroom. Public customers never need to sign in.
          </p>

          {errorMsg && (
            <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 text-left">
              {errorMsg}
            </div>
          )}

          <button
            type="button"
            onClick={async () => {
              try {
                setErrorMsg(null);
                await signInOwner();
              } catch (err) {
                notifyError(err);
              }
            }}
            className="mt-6 w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl transition-colors"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Sign in with Google (Owner Only)</span>
          </button>

          <Link
            to="/"
            className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 hover:text-neutral-800"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Showroom Website</span>
          </Link>
        </div>
      </div>
    );
  }

  // --- Signed in, but NOT the verified Owner ---
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#f6f7f6] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-neutral-200 rounded-2xl p-8 text-center">
          <h1 className="font-display font-bold text-xl text-neutral-900">
            Unauthorized Account
          </h1>
          <p className="mt-2 text-sm text-neutral-600 leading-relaxed">
            Signed in as <strong>{user.email}</strong>. This account does not have owner permissions to manage Shree Ganesh Mobile Showroom. Expected authorized owner account: {DEFAULT_ADMIN_EMAIL}.
          </p>
          <div className="mt-6 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => void signOutOwner()}
              className="w-full px-4 py-2.5 text-sm font-semibold text-white bg-neutral-900 hover:bg-neutral-800 rounded-lg"
            >
              Sign Out
            </button>
            <Link
              to="/"
              className="w-full px-4 py-2.5 text-sm font-semibold text-neutral-700 bg-neutral-100 hover:bg-neutral-200 rounded-lg"
            >
              Back to Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleSyncCatalog = async () => {
    setSyncing(true);
    try {
      await syncInitialCatalogToCloud();
      await refreshData();
      notify('Starter catalog, brands, accessories, showroom gallery, and business info synced to cloud database.');
    } catch (err) {
      notifyError(err);
    } finally {
      setSyncing(false);
    }
  };

  const handleSaveProduct = async (product: Product, isNew: boolean) => {
    await saveProduct(product, isNew);
    await refreshData();
    notify(`${product.modelName} saved to cloud database.`);
  };

  const handleDeleteProduct = async (product: Product) => {
    try {
      await removeProduct(product.id);
      setConfirmDeleteKey(null);
      await refreshData();
      notify(`${product.modelName} deleted.`);
    } catch (err) {
      notifyError(err);
    }
  };

  const handleToggleFeatured = async (product: Product) => {
    try {
      await saveProduct({ ...product, isFeatured: !product.isFeatured }, false);
      await refreshData();
      notify(`Updated featured status for ${product.modelName}.`);
    } catch (err) {
      notifyError(err);
    }
  };

  const handleAddBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    const slug = slugify(newBrandName);
    if (!slug) {
      notifyError(new Error('Please enter a valid brand name.'));
      return;
    }
    const brand: Brand = {
      id: slug,
      name: newBrandName.trim(),
      slug,
      isMain: newBrandIsMain,
      tagline: newBrandTagline.trim(),
      sortOrder: brands.length + 1,
    };
    try {
      await saveBrand(brand);
      setNewBrandName('');
      setNewBrandTagline('');
      setNewBrandIsMain(false);
      await refreshData();
      notify(`Brand "${brand.name}" saved.`);
    } catch (err) {
      notifyError(err);
    }
  };

  const handleAddAccessory = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = slugify(accName) || `acc-${Date.now()}`;
    const safeImg = buildSafeExternalUrl(accImageUrl);
    const accessory: Accessory = {
      id,
      name: accName.trim(),
      category: accCategory,
      price: accPrice.trim() ? Number(accPrice) : null,
      description: accDesc.trim(),
      availability: accAvailability,
      imageUrl: safeImg,
      isVerifiedPhoto: Boolean(safeImg),
    };
    try {
      await saveAccessory(accessory);
      setAccName('');
      setAccPrice('');
      setAccDesc('');
      setAccImageUrl('');
      await refreshData();
      notify(`Accessory "${accessory.name}" saved.`);
    } catch (err) {
      notifyError(err);
    }
  };

  const handleAddGalleryPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    const safeUrl = buildSafeExternalUrl(galUrl);
    if (!safeUrl) {
      notifyError(new Error('Please provide or upload a valid image URL.'));
      return;
    }
    const photo: GalleryPhoto = {
      id: slugify(galTitle) || `photo-${Date.now()}`,
      title: galTitle.trim(),
      caption: galCaption.trim(),
      imageUrl: safeUrl,
      isPrimaryAbout: galPrimary,
      sortOrder: gallery.length + 1,
    };
    try {
      await saveGalleryPhoto(photo);
      setGalTitle('');
      setGalCaption('');
      setGalUrl('');
      setGalPrimary(false);
      await refreshData();
      notify('Showroom photograph saved.');
    } catch (err) {
      notifyError(err);
    }
  };

  const handleAddOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    const offer: Offer = {
      id: slugify(offerTitle) || `offer-${Date.now()}`,
      title: offerTitle.trim(),
      description: offerDesc.trim(),
      validUntil: offerValid.trim(),
      isActive: true,
    };
    try {
      await saveOffer(offer);
      setOfferTitle('');
      setOfferDesc('');
      setOfferValid('');
      await refreshData();
      notify(`Offer "${offer.title}" published.`);
    } catch (err) {
      notifyError(err);
    }
  };

  const handleSaveBusiness = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await saveBusinessSettings(bizDraft);
      await refreshData();
      notify('Business information updated across the showroom website.');
    } catch (err) {
      notifyError(err);
    }
  };

  const featuredCount = products.filter((p) => p.isFeatured).length;
  const missingPhotosCount = products.filter((p) => countVerifiedPhotos(p) === 0).length;

  const tabs: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Dashboard', icon: <ShieldCheck className="w-4 h-4" /> },
    { id: 'products', label: 'Products', icon: <Smartphone className="w-4 h-4" /> },
    { id: 'brands', label: 'Brands', icon: <Layers className="w-4 h-4" /> },
    { id: 'accessories', label: 'Accessories', icon: <Tag className="w-4 h-4" /> },
    { id: 'gallery', label: 'Gallery', icon: <ImageIcon className="w-4 h-4" /> },
    { id: 'offers', label: 'Offers', icon: <Star className="w-4 h-4" /> },
    { id: 'business', label: 'Business Info', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#f6f7f6]">
      {/* Admin Top Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-neutral-200 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-9 h-9 rounded-full overflow-hidden border border-neutral-200 shrink-0 bg-white inline-flex items-center justify-center">
            <img
              src={SHOWROOM_LOGO_URL}
              alt="Logo"
              className="w-full h-full object-cover scale-[1.35]"
            />
          </span>
          <div className="min-w-0">
            <h1 className="font-display font-bold text-sm sm:text-base text-neutral-900 truncate">
              Admin Dashboard — {business.businessName}
            </h1>
            <p className="text-[11px] text-neutral-500 truncate">{user.email}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/"
            className="px-3 py-1.5 text-xs font-semibold text-neutral-700 bg-neutral-100 hover:bg-neutral-200 rounded-lg whitespace-nowrap"
          >
            View Website
          </Link>
          <button
            type="button"
            onClick={() => void signOutOwner()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 rounded-lg whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Tabs */}
        <nav aria-label="Admin sections" className="flex flex-wrap gap-1.5 mb-6">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id);
                if (t.id === 'business') setBizDraft(business);
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                tab === t.id
                  ? 'bg-emerald-700 text-white'
                  : 'bg-white border border-neutral-200 text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </nav>

        {/* Notifications */}
        {statusMsg && (
          <div className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900">
            {statusMsg}
          </div>
        )}
        {errorMsg && (
          <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
            {errorMsg}
          </div>
        )}

        {/* OVERVIEW */}
        {tab === 'overview' && (
          <div className="space-y-6">
            {!hasSeededCloud && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display font-semibold text-base text-amber-950">
                    Initialize Cloud Database
                  </h2>
                  <p className="text-xs sm:text-sm text-amber-900 mt-1">
                    Sync the 32 starter smartphones, 16 brands, 9 accessory categories, 4 showroom photos, and exact business details to your persistent cloud database so edits appear across all devices.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={syncing}
                  onClick={() => void handleSyncCatalog()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 rounded-lg shrink-0"
                >
                  <CloudUpload className="w-4 h-4" />
                  <span>{syncing ? 'Syncing...' : 'Sync Starter Catalog'}</span>
                </button>
              </div>
            )}

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-neutral-200 rounded-xl p-5">
                <p className="text-xs text-neutral-500 font-medium">Total Products</p>
                <p className="mt-2 font-display font-bold text-3xl text-neutral-900 tabular-nums">
                  {products.length}
                </p>
              </div>
              <div className="bg-white border border-neutral-200 rounded-xl p-5">
                <p className="text-xs text-neutral-500 font-medium">Total Brands</p>
                <p className="mt-2 font-display font-bold text-3xl text-neutral-900 tabular-nums">
                  {brands.length}
                </p>
              </div>
              <div className="bg-white border border-neutral-200 rounded-xl p-5">
                <p className="text-xs text-neutral-500 font-medium">Featured Products</p>
                <p className="mt-2 font-display font-bold text-3xl text-emerald-700 tabular-nums">
                  {featuredCount}
                </p>
              </div>
              <div className="bg-white border border-neutral-200 rounded-xl p-5">
                <p className="text-xs text-neutral-500 font-medium">Awaiting Official Photos</p>
                <p className="mt-2 font-display font-bold text-3xl text-amber-700 tabular-nums">
                  {missingPhotosCount}
                </p>
              </div>
            </div>

            <div className="bg-white border border-neutral-200 rounded-xl p-6">
              <h2 className="font-display font-semibold text-base text-neutral-900 mb-3">
                Quick Actions
              </h2>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setEditingProduct(null);
                    setShowProductForm(true);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add New Mobile</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTab('gallery')}
                  className="px-4 py-2.5 text-sm font-semibold text-neutral-800 bg-neutral-100 hover:bg-neutral-200 rounded-lg"
                >
                  Manage Showroom Gallery
                </button>
                <button
                  type="button"
                  onClick={() => setTab('offers')}
                  className="px-4 py-2.5 text-sm font-semibold text-neutral-800 bg-neutral-100 hover:bg-neutral-200 rounded-lg"
                >
                  Manage Offers ({offers.length})
                </button>
              </div>
            </div>
          </div>
        )}

        {/* PRODUCTS TAB */}
        {tab === 'products' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                <input
                  type="search"
                  value={productQuery}
                  onChange={(e) => setProductQuery(e.target.value)}
                  placeholder="Filter smartphones..."
                  className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-neutral-300 rounded-lg"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingProduct(null);
                  setShowProductForm(true);
                }}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Mobile</span>
              </button>
            </div>

            <div className="bg-white border border-neutral-200 rounded-xl overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-neutral-50 border-b border-neutral-200 text-xs text-neutral-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Model</th>
                    <th className="px-4 py-3 font-semibold">Brand</th>
                    <th className="px-4 py-3 font-semibold">Price</th>
                    <th className="px-4 py-3 font-semibold">Photos</th>
                    <th className="px-4 py-3 font-semibold">Featured</th>
                    <th className="px-4 py-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {filteredProducts.map((product) => {
                    const photoCount = countVerifiedPhotos(product);
                    return (
                      <tr key={product.id} className="hover:bg-neutral-50">
                        <td className="px-4 py-3 font-medium text-neutral-900">
                          {product.modelName}
                        </td>
                        <td className="px-4 py-3 text-neutral-600">{product.brandName}</td>
                        <td className="px-4 py-3 tabular-nums text-neutral-800">
                          {formatPrice(product.price)}
                        </td>
                        <td className="px-4 py-3 text-xs tabular-nums">
                          {photoCount > 0 ? (
                            <span className="text-emerald-700 font-medium">
                              {photoCount} uploaded
                            </span>
                          ) : (
                            <span className="text-amber-700 font-medium">
                              Missing photo
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => void handleToggleFeatured(product)}
                            className={`text-xs font-semibold px-2.5 py-1 rounded-md ${
                              product.isFeatured
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                : 'bg-neutral-100 text-neutral-600'
                            }`}
                          >
                            {product.isFeatured ? 'Featured' : 'Standard'}
                          </button>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingProduct(product);
                                setShowProductForm(true);
                              }}
                              aria-label={`Edit ${product.modelName}`}
                              className="p-1.5 rounded-md text-neutral-700 hover:bg-neutral-200"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            {confirmDeleteKey === `prod:${product.id}` ? (
                              <span className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteProduct(product)}
                                  className="px-2 py-1 text-[11px] font-semibold bg-red-600 text-white rounded hover:bg-red-700"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteKey(null)}
                                  className="px-2 py-1 text-[11px] font-semibold bg-neutral-200 text-neutral-800 rounded"
                                >
                                  Cancel
                                </button>
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteKey(`prod:${product.id}`)}
                                aria-label={`Delete ${product.modelName}`}
                                className="p-1.5 rounded-md text-red-600 hover:bg-red-50"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* BRANDS TAB */}
        {tab === 'brands' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleAddBrand}
              className="lg:col-span-4 bg-white border border-neutral-200 rounded-xl p-5 space-y-4 h-fit"
            >
              <h2 className="font-display font-semibold text-base text-neutral-900">
                Add New Brand
              </h2>
              <div>
                <label htmlFor="br-name" className="block text-xs font-semibold text-neutral-700 mb-1">
                  Brand Name *
                </label>
                <input
                  id="br-name"
                  type="text"
                  required
                  value={newBrandName}
                  onChange={(e) => setNewBrandName(e.target.value)}
                  placeholder="e.g. Google Pixel"
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                />
              </div>
              <div>
                <label htmlFor="br-tag" className="block text-xs font-semibold text-neutral-700 mb-1">
                  Short Tagline
                </label>
                <input
                  id="br-tag"
                  type="text"
                  value={newBrandTagline}
                  onChange={(e) => setNewBrandTagline(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-neutral-700">
                <input
                  type="checkbox"
                  checked={newBrandIsMain}
                  onChange={(e) => setNewBrandIsMain(e.target.checked)}
                  className="accent-emerald-700"
                />
                <span>Show in Main Brands section</span>
              </label>
              <button
                type="submit"
                className="w-full py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg"
              >
                Save Brand
              </button>
            </form>

            <div className="lg:col-span-8 bg-white border border-neutral-200 rounded-xl divide-y divide-neutral-100">
              {brands.map((brand) => (
                <div
                  key={brand.id}
                  className="px-5 py-3.5 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-semibold text-sm text-neutral-900">
                      {brand.name}{' '}
                      <span className="text-xs font-normal text-neutral-500">
                        · {brand.isMain ? 'Main Brand' : 'More Brands'}
                      </span>
                    </p>
                    {brand.tagline && (
                      <p className="text-xs text-neutral-500 mt-0.5">{brand.tagline}</p>
                    )}
                  </div>
                  {confirmDeleteKey === `brand:${brand.id}` ? (
                    <span className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await removeBrand(brand.id);
                            setConfirmDeleteKey(null);
                            await refreshData();
                            notify(`Deleted brand ${brand.name}.`);
                          } catch (err) {
                            notifyError(err);
                          }
                        }}
                        className="px-2 py-1 text-[11px] font-semibold bg-red-600 text-white rounded"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteKey(null)}
                        className="px-2 py-1 text-[11px] font-semibold bg-neutral-200 text-neutral-800 rounded"
                      >
                        Cancel
                      </button>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteKey(`brand:${brand.id}`)}
                      aria-label={`Delete ${brand.name}`}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-md"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ACCESSORIES TAB */}
        {tab === 'accessories' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleAddAccessory}
              className="lg:col-span-5 bg-white border border-neutral-200 rounded-xl p-5 space-y-3 h-fit"
            >
              <h2 className="font-display font-semibold text-base text-neutral-900">
                Add Accessory
              </h2>
              <input
                type="text"
                required
                value={accName}
                onChange={(e) => setAccName(e.target.value)}
                placeholder="Accessory name"
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
              />
              <select
                value={accCategory}
                onChange={(e) => setAccCategory(e.target.value as AccessoryCategory)}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg bg-white"
              >
                {ACCESSORY_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <input
                type="number"
                value={accPrice}
                onChange={(e) => setAccPrice(e.target.value)}
                placeholder="Price in ₹ (optional)"
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
              />
              <select
                value={accAvailability}
                onChange={(e) => setAccAvailability(e.target.value as AvailabilityStatus)}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg bg-white"
              >
                {AVAILABILITY_OPTIONS.map((av) => (
                  <option key={av} value={av}>{av}</option>
                ))}
              </select>
              <textarea
                rows={2}
                required
                value={accDesc}
                onChange={(e) => setAccDesc(e.target.value)}
                placeholder="Short description"
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
              />
              <input
                type="url"
                value={accImageUrl}
                onChange={(e) => setAccImageUrl(e.target.value)}
                placeholder="Image URL (optional)"
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
              />
              <button
                type="submit"
                className="w-full py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg"
              >
                Save Accessory
              </button>
            </form>

            <div className="lg:col-span-7 bg-white border border-neutral-200 rounded-xl divide-y divide-neutral-100">
              {accessories.map((acc) => (
                <div key={acc.id} className="px-5 py-3.5 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-sm text-neutral-900">{acc.name}</p>
                    <p className="text-xs text-neutral-500">
                      {acc.category} · {formatPrice(acc.price)} · {acc.availability}
                    </p>
                  </div>
                  {confirmDeleteKey === `acc:${acc.id}` ? (
                    <span className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await removeAccessory(acc.id);
                            setConfirmDeleteKey(null);
                            await refreshData();
                            notify(`Deleted ${acc.name}.`);
                          } catch (err) {
                            notifyError(err);
                          }
                        }}
                        className="px-2 py-1 text-[11px] font-semibold bg-red-600 text-white rounded"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteKey(null)}
                        className="px-2 py-1 text-[11px] font-semibold bg-neutral-200 text-neutral-800 rounded"
                      >
                        Cancel
                      </button>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteKey(`acc:${acc.id}`)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-md"
                      aria-label={`Delete ${acc.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* GALLERY TAB */}
        {tab === 'gallery' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleAddGalleryPhoto}
              className="lg:col-span-4 bg-white border border-neutral-200 rounded-xl p-5 space-y-3 h-fit"
            >
              <h2 className="font-display font-semibold text-base text-neutral-900">
                Add Showroom Photo
              </h2>
              <input
                type="text"
                required
                value={galTitle}
                onChange={(e) => setGalTitle(e.target.value)}
                placeholder="Photo title"
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
              />
              <textarea
                rows={2}
                value={galCaption}
                onChange={(e) => setGalCaption(e.target.value)}
                placeholder="Short caption"
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
              />
              <input
                type="url"
                value={galUrl}
                onChange={(e) => setGalUrl(e.target.value)}
                placeholder="Paste image URL or upload file below"
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
              />
              <label className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg cursor-pointer">
                <Upload className="w-4 h-4" />
                <span>Upload Photo File</span>
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    try {
                      const url = await uploadShowroomImage('gallery', slugify(galTitle) || 'showroom', f);
                      setGalUrl(url);
                      notify('Image uploaded! Click Save Photo to add it to the gallery.');
                    } catch (err) {
                      notifyError(err);
                    }
                  }}
                />
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-medium text-neutral-700">
                <input
                  type="checkbox"
                  checked={galPrimary}
                  onChange={(e) => setGalPrimary(e.target.checked)}
                  className="accent-emerald-700"
                />
                <span>Use as Primary About Photo</span>
              </label>
              <button
                type="submit"
                className="w-full py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg"
              >
                Save Photo
              </button>
            </form>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {gallery.map((photo) => (
                <div
                  key={photo.id}
                  className="bg-white border border-neutral-200 rounded-xl overflow-hidden flex flex-col"
                >
                  <img
                    src={buildSafeExternalUrl(photo.imageUrl)}
                    alt={photo.title}
                    className="aspect-[4/3] w-full object-cover"
                  />
                  <div className="p-4 flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-sm text-neutral-900">{photo.title}</p>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        {photo.isPrimaryAbout ? 'Primary About Photo' : 'Gallery Photo'}
                      </p>
                    </div>
                    {confirmDeleteKey === `gal:${photo.id}` ? (
                      <span className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await removeGalleryPhoto(photo.id);
                              setConfirmDeleteKey(null);
                              await refreshData();
                              notify('Gallery photo removed.');
                            } catch (err) {
                              notifyError(err);
                            }
                          }}
                          className="px-2 py-1 text-[11px] font-semibold bg-red-600 text-white rounded"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteKey(null)}
                          className="px-2 py-1 text-[11px] font-semibold bg-neutral-200 text-neutral-800 rounded"
                        >
                          Cancel
                        </button>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteKey(`gal:${photo.id}`)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-md"
                        aria-label={`Delete ${photo.title}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* OFFERS TAB */}
        {tab === 'offers' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleAddOffer}
              className="lg:col-span-4 bg-white border border-neutral-200 rounded-xl p-5 space-y-3 h-fit"
            >
              <h2 className="font-display font-semibold text-base text-neutral-900">
                Add Showroom Offer
              </h2>
              <p className="text-xs text-neutral-500">
                Only offers added here are shown publicly on the homepage.
              </p>
              <input
                type="text"
                required
                value={offerTitle}
                onChange={(e) => setOfferTitle(e.target.value)}
                placeholder="Offer title"
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
              />
              <textarea
                rows={3}
                required
                value={offerDesc}
                onChange={(e) => setOfferDesc(e.target.value)}
                placeholder="Offer details"
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
              />
              <input
                type="text"
                value={offerValid}
                onChange={(e) => setOfferValid(e.target.value)}
                placeholder="Valid until (optional)"
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
              />
              <button
                type="submit"
                className="w-full py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg"
              >
                Publish Offer
              </button>
            </form>

            <div className="lg:col-span-8 bg-white border border-neutral-200 rounded-xl p-5">
              {offers.length === 0 ? (
                <p className="text-sm text-neutral-500 py-8 text-center">
                  No offers created yet. The public homepage hides the offers section until you publish a real offer.
                </p>
              ) : (
                <div className="divide-y divide-neutral-100">
                  {offers.map((offer) => (
                    <div
                      key={offer.id}
                      className="py-3.5 flex items-start justify-between gap-4"
                    >
                      <div>
                        <p className="font-semibold text-sm text-neutral-900">{offer.title}</p>
                        <p className="text-xs text-neutral-600 mt-1">{offer.description}</p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await removeOffer(offer.id);
                            await refreshData();
                            notify('Offer removed.');
                          } catch (err) {
                            notifyError(err);
                          }
                        }}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-md"
                        aria-label={`Delete ${offer.title}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* BUSINESS INFO TAB */}
        {tab === 'business' && (
          <form
            onSubmit={handleSaveBusiness}
            className="max-w-3xl bg-white border border-neutral-200 rounded-xl p-6 space-y-4"
          >
            <h2 className="font-display font-semibold text-lg text-neutral-900">
              Showroom Business Information
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">Business Name</label>
                <input
                  type="text"
                  required
                  value={bizDraft.businessName}
                  onChange={(e) => setBizDraft((p) => ({ ...p, businessName: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">Owner Name</label>
                <input
                  type="text"
                  required
                  value={bizDraft.ownerName}
                  onChange={(e) => setBizDraft((p) => ({ ...p, ownerName: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-neutral-700 mb-1">Address</label>
                <input
                  type="text"
                  required
                  value={bizDraft.address}
                  onChange={(e) => setBizDraft((p) => ({ ...p, address: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">PIN Code</label>
                <input
                  type="text"
                  required
                  value={bizDraft.pinCode}
                  onChange={(e) => setBizDraft((p) => ({ ...p, pinCode: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">Mobile Number</label>
                <input
                  type="text"
                  required
                  value={bizDraft.mobile}
                  onChange={(e) => setBizDraft((p) => ({ ...p, mobile: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">WhatsApp Number</label>
                <input
                  type="text"
                  required
                  value={bizDraft.whatsapp}
                  onChange={(e) => setBizDraft((p) => ({ ...p, whatsapp: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={bizDraft.email}
                  onChange={(e) => setBizDraft((p) => ({ ...p, email: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-neutral-700 mb-1">Google Maps URL</label>
                <input
                  type="url"
                  value={bizDraft.mapsUrl}
                  onChange={(e) => setBizDraft((p) => ({ ...p, mapsUrl: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-neutral-700 mb-1">Instagram URL</label>
                <input
                  type="url"
                  value={bizDraft.instagramUrl}
                  onChange={(e) => setBizDraft((p) => ({ ...p, instagramUrl: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-neutral-700 mb-1">About Introduction</label>
                <textarea
                  rows={4}
                  value={bizDraft.aboutText}
                  onChange={(e) => setBizDraft((p) => ({ ...p, aboutText: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                />
              </div>
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg"
            >
              Save Business Details
            </button>
          </form>
        )}
      </div>

      {showProductForm && (
        <ProductFormModal
          initial={editingProduct}
          brands={brands}
          onClose={() => setShowProductForm(false)}
          onSave={handleSaveProduct}
        />
      )}
    </div>
  );
};
