import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { auth, db, handleFirestoreError, OperationType, storage } from './client';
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

const SETTINGS_DOC_ID = 'business_info';

function requireUid(): string {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Owner authentication required to perform this action.');
  }
  return uid;
}

export async function fetchAllPublicData(): Promise<{
  products: Product[] | null;
  brands: Brand[] | null;
  accessories: Accessory[] | null;
  gallery: GalleryPhoto[] | null;
  offers: Offer[] | null;
  settings: BusinessSettings | null;
}> {
  const [prodSnap, brandSnap, accSnap, galSnap, offerSnap, settingsSnap] =
    await Promise.all([
      getDocs(query(collection(db, 'products'), limit(200))).catch((err) => {
        handleFirestoreError(err, OperationType.LIST, 'products');
      }),
      getDocs(query(collection(db, 'brands'), limit(60))).catch((err) => {
        handleFirestoreError(err, OperationType.LIST, 'brands');
      }),
      getDocs(query(collection(db, 'accessories'), limit(100))).catch((err) => {
        handleFirestoreError(err, OperationType.LIST, 'accessories');
      }),
      getDocs(query(collection(db, 'gallery'), limit(50))).catch((err) => {
        handleFirestoreError(err, OperationType.LIST, 'gallery');
      }),
      getDocs(query(collection(db, 'offers'), limit(30))).catch((err) => {
        handleFirestoreError(err, OperationType.LIST, 'offers');
      }),
      getDoc(doc(db, 'settings', SETTINGS_DOC_ID)).catch((err) => {
        handleFirestoreError(err, OperationType.GET, `settings/${SETTINGS_DOC_ID}`);
      }),
    ]);

  return {
    products:
      prodSnap && !prodSnap.empty
        ? prodSnap.docs.map((d) => d.data() as Product)
        : null,
    brands:
      brandSnap && !brandSnap.empty
        ? (brandSnap.docs.map((d) => d.data() as Brand).sort((a, b) => a.sortOrder - b.sortOrder))
        : null,
    accessories:
      accSnap && !accSnap.empty
        ? accSnap.docs.map((d) => d.data() as Accessory)
        : null,
    gallery:
      galSnap && !galSnap.empty
        ? (galSnap.docs.map((d) => d.data() as GalleryPhoto).sort((a, b) => a.sortOrder - b.sortOrder))
        : null,
    offers:
      offerSnap && !offerSnap.empty
        ? offerSnap.docs.map((d) => d.data() as Offer)
        : [],
    settings:
      settingsSnap && settingsSnap.exists()
        ? (settingsSnap.data() as BusinessSettings)
        : null,
  };
}

export async function checkIsAdminUser(uid: string, email: string | null, emailVerified: boolean): Promise<boolean> {
  if (!emailVerified) return false;
  if (email === 'darjihiren196@gmail.com') return true;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function saveProduct(product: Product, isNew: boolean): Promise<void> {
  const uid = requireUid();
  const path = `products/${product.id}`;
  const docRef = doc(db, 'products', product.id);
  const payload = {
    id: product.id,
    brandId: product.brandId,
    brandName: product.brandName.slice(0, 80),
    modelName: product.modelName.slice(0, 120),
    price: product.price ?? null,
    ramOptions: product.ramOptions.slice(0, 8),
    storageOptions: product.storageOptions.slice(0, 8),
    colors: product.colors.slice(0, 10),
    display: product.display.slice(0, 180),
    processor: product.processor.slice(0, 140),
    rearCamera: product.rearCamera.slice(0, 180),
    frontCamera: product.frontCamera.slice(0, 120),
    battery: product.battery.slice(0, 120),
    charging: product.charging.slice(0, 120),
    network: product.network,
    os: (product.os || '').slice(0, 100),
    otherSpecs: (product.otherSpecs || '').slice(0, 500),
    availability: product.availability,
    isFeatured: Boolean(product.isFeatured),
    releaseOrder: Number(product.releaseOrder) || 0,
    cameraLayout: product.cameraLayout,
    bodyColorHex: product.bodyColorHex,
    images: product.images.slice(0, 8).map((img) => ({
      url: img.url.slice(0, 600),
      angle: img.angle.slice(0, 60),
      isVerifiedPhoto: Boolean(img.isVerifiedPhoto),
    })),
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  };

  try {
    if (isNew) {
      await setDoc(docRef, { ...payload, createdAt: serverTimestamp() });
    } else {
      await updateDoc(docRef, payload);
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function removeProduct(productId: string): Promise<void> {
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveBrand(brand: Brand): Promise<void> {
  const uid = requireUid();
  const path = `brands/${brand.id}`;
  try {
    await setDoc(doc(db, 'brands', brand.id), {
      id: brand.id,
      name: brand.name.slice(0, 80),
      slug: brand.slug.slice(0, 64),
      isMain: Boolean(brand.isMain),
      tagline: brand.tagline.slice(0, 140),
      sortOrder: Number(brand.sortOrder) || 0,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeBrand(brandId: string): Promise<void> {
  const path = `brands/${brandId}`;
  try {
    await deleteDoc(doc(db, 'brands', brandId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveAccessory(accessory: Accessory): Promise<void> {
  const uid = requireUid();
  const path = `accessories/${accessory.id}`;
  try {
    await setDoc(doc(db, 'accessories', accessory.id), {
      id: accessory.id,
      name: accessory.name.slice(0, 120),
      category: accessory.category,
      price: accessory.price ?? null,
      description: accessory.description.slice(0, 500),
      availability: accessory.availability,
      imageUrl: accessory.imageUrl.slice(0, 600),
      isVerifiedPhoto: Boolean(accessory.isVerifiedPhoto),
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeAccessory(accessoryId: string): Promise<void> {
  const path = `accessories/${accessoryId}`;
  try {
    await deleteDoc(doc(db, 'accessories', accessoryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveGalleryPhoto(photo: GalleryPhoto): Promise<void> {
  const uid = requireUid();
  const path = `gallery/${photo.id}`;
  try {
    await setDoc(doc(db, 'gallery', photo.id), {
      id: photo.id,
      title: photo.title.slice(0, 120),
      caption: photo.caption.slice(0, 240),
      imageUrl: photo.imageUrl.slice(0, 600),
      isPrimaryAbout: Boolean(photo.isPrimaryAbout),
      sortOrder: Number(photo.sortOrder) || 0,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeGalleryPhoto(photoId: string): Promise<void> {
  const path = `gallery/${photoId}`;
  try {
    await deleteDoc(doc(db, 'gallery', photoId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveOffer(offer: Offer): Promise<void> {
  const uid = requireUid();
  const path = `offers/${offer.id}`;
  try {
    await setDoc(doc(db, 'offers', offer.id), {
      id: offer.id,
      title: offer.title.slice(0, 120),
      description: offer.description.slice(0, 500),
      validUntil: (offer.validUntil || '').slice(0, 60),
      isActive: Boolean(offer.isActive),
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeOffer(offerId: string): Promise<void> {
  const path = `offers/${offerId}`;
  try {
    await deleteDoc(doc(db, 'offers', offerId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveBusinessSettings(settings: BusinessSettings): Promise<void> {
  const uid = requireUid();
  const path = `settings/${SETTINGS_DOC_ID}`;
  try {
    await setDoc(doc(db, 'settings', SETTINGS_DOC_ID), {
      businessName: settings.businessName.slice(0, 120),
      ownerName: settings.ownerName.slice(0, 80),
      address: settings.address.slice(0, 240),
      pinCode: settings.pinCode.slice(0, 10),
      mobile: settings.mobile.slice(0, 15),
      whatsapp: settings.whatsapp.slice(0, 15),
      email: settings.email.slice(0, 120),
      mapsUrl: settings.mapsUrl.slice(0, 300),
      instagramUrl: settings.instagramUrl.slice(0, 300),
      aboutText: settings.aboutText.slice(0, 1500),
      openingHours: settings.openingHours.slice(0, 7),
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// Explicit owner-triggered sync of the starter catalog into Firestore (never auto-runs on mount).
export async function syncInitialCatalogToCloud(): Promise<void> {
  const uid = requireUid();
  const batch1 = writeBatch(db);
  for (const brand of INITIAL_BRANDS) {
    batch1.set(doc(db, 'brands', brand.id), {
      ...brand,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  }
  for (const acc of INITIAL_ACCESSORIES) {
    batch1.set(doc(db, 'accessories', acc.id), {
      ...acc,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  }
  for (const photo of INITIAL_SHOWROOM_GALLERY) {
    batch1.set(doc(db, 'gallery', photo.id), {
      ...photo,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  }
  batch1.set(doc(db, 'settings', SETTINGS_DOC_ID), {
    ...EXACT_BUSINESS_INFO,
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  });

  try {
    await batch1.commit();

    const batch2 = writeBatch(db);
    for (const product of INITIAL_PRODUCTS) {
      batch2.set(doc(db, 'products', product.id), {
        ...product,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      });
    }
    await batch2.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch-sync');
  }
}

export async function uploadShowroomImage(
  folder: 'products' | 'accessories' | 'gallery',
  entityId: string,
  file: File
): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (JPEG, PNG, or WebP).');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Image size must be 5 MB or smaller.');
  }
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 64);
  const path = `${folder}/${entityId}/${Date.now()}_${safeName}`;
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, file, { contentType: file.type });
  return getDownloadURL(storageRef);
}
