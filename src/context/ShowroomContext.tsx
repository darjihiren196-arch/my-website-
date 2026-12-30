import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { auth, googleProvider } from '../firebase/client';
import { checkIsAdminUser, fetchAllPublicData } from '../firebase/storeService';
import type {
  Accessory,
  Brand,
  BusinessSettings,
  GalleryPhoto,
  Offer,
  Product,
} from '../types/showroom';
import { INITIAL_ACCESSORIES, INITIAL_BRANDS, INITIAL_PRODUCTS } from '../data/initialCatalog';
import { EXACT_BUSINESS_INFO, INITIAL_SHOWROOM_GALLERY } from '../data/businessDefaults';

interface ShowroomContextValue {
  products: Product[];
  brands: Brand[];
  accessories: Accessory[];
  gallery: GalleryPhoto[];
  offers: Offer[];
  business: BusinessSettings;
  loading: boolean;
  cloudConnected: boolean;
  hasSeededCloud: boolean;
  loadError: string | null;
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  refreshData: () => Promise<void>;
  signInOwner: () => Promise<void>;
  signOutOwner: () => Promise<void>;
}

const ShowroomContext = createContext<ShowroomContextValue | null>(null);

export const ShowroomProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [brands, setBrands] = useState<Brand[]>(INITIAL_BRANDS);
  const [accessories, setAccessories] = useState<Accessory[]>(INITIAL_ACCESSORIES);
  const [gallery, setGallery] = useState<GalleryPhoto[]>(INITIAL_SHOWROOM_GALLERY);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [business, setBusiness] = useState<BusinessSettings>(EXACT_BUSINESS_INFO);
  const [loading, setLoading] = useState<boolean>(true);
  const [cloudConnected, setCloudConnected] = useState<boolean>(false);
  const [hasSeededCloud, setHasSeededCloud] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);

  const refreshData = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await fetchAllPublicData();
      setCloudConnected(true);
      const seeded = Boolean(data.products && data.products.length > 0);
      setHasSeededCloud(seeded);
      if (data.products && data.products.length > 0) setProducts(data.products);
      else setProducts(INITIAL_PRODUCTS);
      if (data.brands && data.brands.length > 0) setBrands(data.brands);
      else setBrands(INITIAL_BRANDS);
      if (data.accessories && data.accessories.length > 0) setAccessories(data.accessories);
      else setAccessories(INITIAL_ACCESSORIES);
      if (data.gallery && data.gallery.length > 0) setGallery(data.gallery);
      else setGallery(INITIAL_SHOWROOM_GALLERY);
      setOffers(data.offers || []);
      if (data.settings) setBusiness(data.settings);
      else setBusiness(EXACT_BUSINESS_INFO);
    } catch (err) {
      setCloudConnected(false);
      setLoadError(
        err instanceof Error
          ? 'Showing showroom catalog. Live cloud sync could not be reached right now.'
          : 'Could not reach live cloud data.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshData();
  }, [refreshData]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        const adminOk = await checkIsAdminUser(
          nextUser.uid,
          nextUser.email,
          nextUser.emailVerified
        );
        setIsAdmin(adminOk);
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const signInOwner = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signOutOwner = useCallback(async () => {
    await signOut(auth);
  }, []);

  return (
    <ShowroomContext.Provider
      value={{
        products,
        brands,
        accessories,
        gallery,
        offers,
        business,
        loading,
        cloudConnected,
        hasSeededCloud,
        loadError,
        user,
        authReady,
        isAdmin,
        refreshData,
        signInOwner,
        signOutOwner,
      }}
    >
      {children}
    </ShowroomContext.Provider>
  );
};

export function useShowroom(): ShowroomContextValue {
  const ctx = useContext(ShowroomContext);
  if (!ctx) {
    throw new Error('useShowroom must be used inside ShowroomProvider');
  }
  return ctx;
}
