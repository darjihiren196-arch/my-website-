import React, { useState } from 'react';
import { ImagePlus, Trash2, Upload, X } from 'lucide-react';
import {
  AVAILABILITY_OPTIONS,
  CAMERA_LAYOUT_OPTIONS,
  IMAGE_ANGLES,
  type AvailabilityStatus,
  type Brand,
  type CameraLayout,
  type NetworkType,
  type Product,
  type ProductImage,
} from '../../types/showroom';
import {
  buildSafeExternalUrl,
  parseCommaList,
  slugify,
  validateProductDraft,
} from '../../utils/catalogLogic';
import { uploadShowroomImage } from '../../firebase/storeService';

interface ProductFormModalProps {
  initial: Product | null;
  brands: Brand[];
  onClose: () => void;
  onSave: (product: Product, isNew: boolean) => Promise<void>;
}

export const ProductFormModal: React.FC<ProductFormModalProps> = ({
  initial,
  brands,
  onClose,
  onSave,
}) => {
  const isNew = !initial;
  const defaultBrand = brands[0];

  const [brandId, setBrandId] = useState(initial?.brandId || defaultBrand?.id || '');
  const [modelName, setModelName] = useState(initial?.modelName || '');
  const [customId, setCustomId] = useState(initial?.id || '');
  const [priceInput, setPriceInput] = useState(
    initial?.price !== null && initial?.price !== undefined ? String(initial.price) : ''
  );
  const [ramText, setRamText] = useState(initial?.ramOptions.join(', ') || '8GB, 12GB');
  const [storageText, setStorageText] = useState(
    initial?.storageOptions.join(', ') || '128GB, 256GB'
  );
  const [colorsText, setColorsText] = useState(initial?.colors.join(', ') || 'Black');
  const [display, setDisplay] = useState(initial?.display || '');
  const [processor, setProcessor] = useState(initial?.processor || '');
  const [rearCamera, setRearCamera] = useState(initial?.rearCamera || '');
  const [frontCamera, setFrontCamera] = useState(initial?.frontCamera || '');
  const [battery, setBattery] = useState(initial?.battery || '');
  const [charging, setCharging] = useState(initial?.charging || '');
  const [network, setNetwork] = useState<NetworkType>(initial?.network || '5G');
  const [os, setOs] = useState(initial?.os || '');
  const [otherSpecs, setOtherSpecs] = useState(initial?.otherSpecs || '');
  const [availability, setAvailability] = useState<AvailabilityStatus>(
    initial?.availability || 'Confirm at Showroom'
  );
  const [isFeatured, setIsFeatured] = useState(initial?.isFeatured || false);
  const [releaseOrder, setReleaseOrder] = useState(String(initial?.releaseOrder ?? 95));
  const [cameraLayout, setCameraLayout] = useState<CameraLayout>(
    initial?.cameraLayout || 'generic'
  );
  const [bodyColorHex, setBodyColorHex] = useState(initial?.bodyColorHex || '#2c3539');
  const [images, setImages] = useState<ProductImage[]>(initial?.images || []);

  const [newImgAngle, setNewImgAngle] = useState<string>(IMAGE_ANGLES[0]);
  const [newImgUrl, setNewImgUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedBrand = brands.find((b) => b.id === brandId);
  const effectiveId = isNew
    ? (customId.trim() || slugify(modelName) || 'new-product')
    : initial.id;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    if (images.length + files.length > 8) {
      setError('A product can have up to 8 photographs.');
      return;
    }
    setError(null);
    setUploading(true);
    try {
      const uploaded: ProductImage[] = [];
      for (let i = 0; i < files.length; i++) {
        const url = await uploadShowroomImage('products', effectiveId, files[i]);
        uploaded.push({
          url,
          angle: i === 0 ? newImgAngle : IMAGE_ANGLES[(images.length + i) % IMAGE_ANGLES.length],
          isVerifiedPhoto: true,
        });
      }
      setImages((prev) => [...prev, ...uploaded].slice(0, 8));
    } catch (err) {
      setError(
        err instanceof Error
          ? `${err.message} (You can also paste a direct HTTPS image URL below if Storage rules need enabling.)`
          : 'Image upload failed.'
      );
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleAddImageUrl = () => {
    const safe = buildSafeExternalUrl(newImgUrl);
    if (!safe) {
      setError('Please enter a valid http(s) or local image URL.');
      return;
    }
    if (images.length >= 8) {
      setError('Maximum 8 photographs per product.');
      return;
    }
    setError(null);
    setImages((prev) => [
      ...prev,
      { url: safe, angle: newImgAngle, isVerifiedPhoto: true },
    ]);
    setNewImgUrl('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const validationErr = validateProductDraft({
      id: effectiveId,
      brandId,
      modelName,
      priceInput,
      bodyColorHex,
    });
    if (validationErr) {
      setError(validationErr);
      return;
    }
    if (!selectedBrand) {
      setError('Please choose a valid brand.');
      return;
    }

    const parsedPrice = priceInput.trim() === '' ? null : Number(priceInput);
    const productPayload: Product = {
      id: effectiveId,
      brandId: selectedBrand.id,
      brandName: selectedBrand.name,
      modelName: modelName.trim(),
      price: parsedPrice,
      ramOptions: parseCommaList(ramText, 8),
      storageOptions: parseCommaList(storageText, 8),
      colors: parseCommaList(colorsText, 10),
      display: display.trim(),
      processor: processor.trim(),
      rearCamera: rearCamera.trim(),
      frontCamera: frontCamera.trim(),
      battery: battery.trim(),
      charging: charging.trim(),
      network,
      os: os.trim(),
      otherSpecs: otherSpecs.trim(),
      availability,
      isFeatured,
      releaseOrder: Number(releaseOrder) || 0,
      cameraLayout,
      bodyColorHex,
      images,
    };

    setSaving(true);
    try {
      await onSave(productPayload, isNew);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={isNew ? 'Add New Mobile' : `Edit ${initial.modelName}`}
    >
      <div className="bg-white rounded-2xl border border-neutral-200 w-full max-w-3xl max-h-[92vh] overflow-y-auto shadow-xl">
        <div className="sticky top-0 z-10 bg-white border-b border-neutral-200 px-6 py-4 flex items-center justify-between">
          <h2 className="font-display font-bold text-lg text-neutral-900">
            {isNew ? 'Add New Smartphone' : `Edit ${initial.modelName}`}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close form"
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg hover:bg-neutral-100 text-neutral-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="pf-brand" className="block text-xs font-semibold text-neutral-700 mb-1">
                Brand *
              </label>
              <select
                id="pf-brand"
                value={brandId}
                onChange={(e) => setBrandId(e.target.value)}
                required
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg bg-white"
              >
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} {b.isMain ? '(Main)' : '(More Brands)'}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="pf-model" className="block text-xs font-semibold text-neutral-700 mb-1">
                Exact Model Name *
              </label>
              <input
                id="pf-model"
                type="text"
                value={modelName}
                onChange={(e) => setModelName(e.target.value)}
                required
                maxLength={120}
                placeholder="e.g. Samsung Galaxy S25 Ultra"
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
              />
            </div>

            {isNew && (
              <div>
                <label htmlFor="pf-id" className="block text-xs font-semibold text-neutral-700 mb-1">
                  Product Slug / ID (optional)
                </label>
                <input
                  id="pf-id"
                  type="text"
                  value={customId}
                  onChange={(e) => setCustomId(e.target.value)}
                  placeholder="Auto-generated from model name"
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
                />
              </div>
            )}

            <div>
              <label htmlFor="pf-price" className="block text-xs font-semibold text-neutral-700 mb-1">
                Price in ₹ (leave blank for Contact for Price)
              </label>
              <input
                id="pf-price"
                type="number"
                min="0"
                max="500000"
                value={priceInput}
                onChange={(e) => setPriceInput(e.target.value)}
                placeholder="Contact for Price"
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="pf-ram" className="block text-xs font-semibold text-neutral-700 mb-1">
                RAM Variants (comma separated)
              </label>
              <input
                id="pf-ram"
                type="text"
                value={ramText}
                onChange={(e) => setRamText(e.target.value)}
                placeholder="8GB, 12GB"
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
              />
            </div>

            <div>
              <label htmlFor="pf-storage" className="block text-xs font-semibold text-neutral-700 mb-1">
                Storage Variants (comma separated)
              </label>
              <input
                id="pf-storage"
                type="text"
                value={storageText}
                onChange={(e) => setStorageText(e.target.value)}
                placeholder="128GB, 256GB, 512GB"
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
              />
            </div>

            <div>
              <label htmlFor="pf-colors" className="block text-xs font-semibold text-neutral-700 mb-1">
                Colours (comma separated)
              </label>
              <input
                id="pf-colors"
                type="text"
                value={colorsText}
                onChange={(e) => setColorsText(e.target.value)}
                placeholder="Black, Silver, Green"
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
              />
            </div>

            <div>
              <label htmlFor="pf-network" className="block text-xs font-semibold text-neutral-700 mb-1">
                Network
              </label>
              <select
                id="pf-network"
                value={network}
                onChange={(e) => setNetwork(e.target.value as NetworkType)}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg bg-white"
              >
                <option value="5G">5G</option>
                <option value="4G">4G</option>
              </select>
            </div>

            <div>
              <label htmlFor="pf-availability" className="block text-xs font-semibold text-neutral-700 mb-1">
                Availability
              </label>
              <select
                id="pf-availability"
                value={availability}
                onChange={(e) => setAvailability(e.target.value as AvailabilityStatus)}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg bg-white"
              >
                {AVAILABILITY_OPTIONS.map((av) => (
                  <option key={av} value={av}>
                    {av}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="pf-display" className="block text-xs font-semibold text-neutral-700 mb-1">
                Display
              </label>
              <input
                id="pf-display"
                type="text"
                value={display}
                onChange={(e) => setDisplay(e.target.value)}
                maxLength={180}
                placeholder='e.g. 6.7" FHD+ AMOLED, 120Hz'
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
              />
            </div>

            <div>
              <label htmlFor="pf-processor" className="block text-xs font-semibold text-neutral-700 mb-1">
                Processor
              </label>
              <input
                id="pf-processor"
                type="text"
                value={processor}
                onChange={(e) => setProcessor(e.target.value)}
                maxLength={140}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
              />
            </div>

            <div>
              <label htmlFor="pf-rear" className="block text-xs font-semibold text-neutral-700 mb-1">
                Rear Camera
              </label>
              <input
                id="pf-rear"
                type="text"
                value={rearCamera}
                onChange={(e) => setRearCamera(e.target.value)}
                maxLength={180}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
              />
            </div>

            <div>
              <label htmlFor="pf-front" className="block text-xs font-semibold text-neutral-700 mb-1">
                Front Camera
              </label>
              <input
                id="pf-front"
                type="text"
                value={frontCamera}
                onChange={(e) => setFrontCamera(e.target.value)}
                maxLength={120}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
              />
            </div>

            <div>
              <label htmlFor="pf-battery" className="block text-xs font-semibold text-neutral-700 mb-1">
                Battery
              </label>
              <input
                id="pf-battery"
                type="text"
                value={battery}
                onChange={(e) => setBattery(e.target.value)}
                maxLength={120}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
              />
            </div>

            <div>
              <label htmlFor="pf-charging" className="block text-xs font-semibold text-neutral-700 mb-1">
                Charging
              </label>
              <input
                id="pf-charging"
                type="text"
                value={charging}
                onChange={(e) => setCharging(e.target.value)}
                maxLength={120}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
              />
            </div>

            <div>
              <label htmlFor="pf-os" className="block text-xs font-semibold text-neutral-700 mb-1">
                Operating System
              </label>
              <input
                id="pf-os"
                type="text"
                value={os}
                onChange={(e) => setOs(e.target.value)}
                maxLength={100}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
              />
            </div>

            <div>
              <label htmlFor="pf-release" className="block text-xs font-semibold text-neutral-700 mb-1">
                Sort Priority (Higher = Newer)
              </label>
              <input
                id="pf-release"
                type="number"
                value={releaseOrder}
                onChange={(e) => setReleaseOrder(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="pf-layout" className="block text-xs font-semibold text-neutral-700 mb-1">
                Camera Silhouette (Fallback Preview)
              </label>
              <select
                id="pf-layout"
                value={cameraLayout}
                onChange={(e) => setCameraLayout(e.target.value as CameraLayout)}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg bg-white"
              >
                {CAMERA_LAYOUT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="pf-hex" className="block text-xs font-semibold text-neutral-700 mb-1">
                Primary Colour Hex (Fallback Preview)
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="pf-hex"
                  type="text"
                  value={bodyColorHex}
                  onChange={(e) => setBodyColorHex(e.target.value)}
                  maxLength={7}
                  className="flex-1 px-3 py-2 text-sm border border-neutral-300 rounded-lg font-mono"
                />
                <input
                  type="color"
                  aria-label="Pick color"
                  value={/^#[0-9a-fA-F]{6}$/.test(bodyColorHex) ? bodyColorHex : '#2c3539'}
                  onChange={(e) => setBodyColorHex(e.target.value)}
                  className="w-10 h-10 rounded border border-neutral-300 p-0.5 bg-white"
                />
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="pf-other" className="block text-xs font-semibold text-neutral-700 mb-1">
              Other Verified Specifications
            </label>
            <textarea
              id="pf-other"
              rows={2}
              maxLength={500}
              value={otherSpecs}
              onChange={(e) => setOtherSpecs(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg"
            />
          </div>

          <label className="inline-flex items-center gap-2.5 text-sm font-medium text-neutral-800 cursor-pointer">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="w-4 h-4 accent-emerald-700"
            />
            <span>Feature this smartphone on the Homepage</span>
          </label>

          {/* Multiple Product Photographs Uploader */}
          <div className="pt-4 border-t border-neutral-200 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display font-semibold text-sm text-neutral-900">
                Product Photographs ({images.length}/8)
              </h3>
              <span className="text-xs text-neutral-500">
                Upload Front, Back, Angled, Side, or Camera Close-up views
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
              <div className="sm:col-span-4">
                <label htmlFor="pf-angle" className="block text-[11px] font-semibold text-neutral-600 mb-1">
                  Photo Angle
                </label>
                <select
                  id="pf-angle"
                  value={newImgAngle}
                  onChange={(e) => setNewImgAngle(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs border border-neutral-300 rounded-lg bg-white"
                >
                  {IMAGE_ANGLES.map((angle) => (
                    <option key={angle} value={angle}>
                      {angle}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-5">
                <label htmlFor="pf-img-url" className="block text-[11px] font-semibold text-neutral-600 mb-1">
                  Paste Verified Image URL
                </label>
                <input
                  id="pf-img-url"
                  type="url"
                  value={newImgUrl}
                  onChange={(e) => setNewImgUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-2.5 py-2 text-xs border border-neutral-300 rounded-lg"
                />
              </div>
              <div className="sm:col-span-3 flex gap-2">
                <button
                  type="button"
                  onClick={handleAddImageUrl}
                  className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-2 text-xs font-semibold bg-neutral-900 text-white rounded-lg hover:bg-neutral-800"
                >
                  <ImagePlus className="w-3.5 h-3.5" />
                  <span>Add URL</span>
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 rounded-lg cursor-pointer transition-colors">
                <Upload className="w-4 h-4" />
                <span>{uploading ? 'Uploading...' : 'Upload Image File(s)'}</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={uploading}
                  onChange={handleFileUpload}
                  className="sr-only"
                />
              </label>
              <span className="text-xs text-neutral-500">Max 5 MB each (JPEG, PNG, WebP)</span>
            </div>

            {images.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {images.map((img, idx) => (
                  <div
                    key={`${img.url}-${idx}`}
                    className="relative border border-neutral-200 rounded-lg overflow-hidden bg-neutral-50"
                  >
                    <img
                      src={buildSafeExternalUrl(img.url)}
                      alt={img.angle}
                      className="w-full aspect-square object-contain p-1.5"
                    />
                    <div className="p-1.5 bg-white border-t border-neutral-100 flex items-center justify-between gap-1">
                      <span className="text-[10px] font-medium text-neutral-700 truncate">
                        {img.angle}
                      </span>
                      <button
                        type="button"
                        onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                        aria-label={`Remove ${img.angle}`}
                        className="text-red-600 hover:text-red-800 p-0.5 shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="sticky bottom-0 bg-white pt-4 border-t border-neutral-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold text-neutral-700 bg-neutral-100 hover:bg-neutral-200 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="px-5 py-2 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 rounded-lg"
            >
              {saving ? 'Saving...' : isNew ? 'Add Smartphone' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
