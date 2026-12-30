import React from 'react';
import type { CameraLayout } from '../types/showroom';

interface SmartphoneStudioVisualProps {
  modelName: string;
  brandName: string;
  cameraLayout: CameraLayout;
  colorHex: string;
  viewAngle?: 'front' | 'back' | 'angled' | 'side' | 'camera';
  compact?: boolean;
}

function adjustHex(hex: string, amount: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '#3a3f44';
  const num = parseInt(clean, 16);
  const r = Math.min(255, Math.max(0, ((num >> 16) & 255) + amount));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 255) + amount));
  const b = Math.min(255, Math.max(0, (num & 255) + amount));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

function CameraIsland({ layout, colorHex }: { layout: CameraLayout; colorHex: string }) {
  const ringDark = '#111417';
  const lensBlue = '#1d3247';
  const plateColor = adjustHex(colorHex, -22);
  const edgeLight = adjustHex(colorHex, 30);

  if (layout === 'iphone-pro') {
    return (
      <g>
        <rect x="46" y="28" width="54" height="56" rx="14" fill={plateColor} stroke={edgeLight} strokeWidth="1" />
        <circle cx="62" cy="43" r="10.5" fill={ringDark} stroke="#737980" strokeWidth="1.8" />
        <circle cx="62" cy="43" r="5" fill={lensBlue} />
        <circle cx="62" cy="69" r="10.5" fill={ringDark} stroke="#737980" strokeWidth="1.8" />
        <circle cx="62" cy="69" r="5" fill={lensBlue} />
        <circle cx="85" cy="56" r="10.5" fill={ringDark} stroke="#737980" strokeWidth="1.8" />
        <circle cx="85" cy="56" r="5" fill={lensBlue} />
        <circle cx="85" cy="39" r="4" fill="#f3ebd3" />
        <circle cx="85" cy="73" r="3.5" fill="#181a1d" />
      </g>
    );
  }

  if (layout === 'iphone-base') {
    return (
      <g>
        <rect x="49" y="28" width="30" height="56" rx="15" fill={plateColor} stroke={edgeLight} strokeWidth="0.8" />
        <circle cx="64" cy="43" r="10" fill={ringDark} stroke="#777f87" strokeWidth="1.6" />
        <circle cx="64" cy="43" r="4.5" fill={lensBlue} />
        <circle cx="64" cy="69" r="10" fill={ringDark} stroke="#777f87" strokeWidth="1.6" />
        <circle cx="64" cy="69" r="4.5" fill={lensBlue} />
        <circle cx="91" cy="56" r="4" fill="#f3ebd3" />
      </g>
    );
  }

  if (layout === 'samsung-ultra') {
    return (
      <g>
        <circle cx="61" cy="42" r="9.5" fill={ringDark} stroke="#8f9499" strokeWidth="1.8" />
        <circle cx="61" cy="42" r="4.5" fill={lensBlue} />
        <circle cx="61" cy="66" r="9.5" fill={ringDark} stroke="#8f9499" strokeWidth="1.8" />
        <circle cx="61" cy="66" r="4.5" fill={lensBlue} />
        <circle cx="61" cy="90" r="9.5" fill={ringDark} stroke="#8f9499" strokeWidth="1.8" />
        <circle cx="61" cy="90" r="4" fill="#172433" />
        <circle cx="83" cy="42" r="5.5" fill={ringDark} stroke="#8f9499" strokeWidth="1.2" />
        <circle cx="83" cy="54" r="3" fill="#f5ecd6" />
        <circle cx="83" cy="66" r="5.5" fill={ringDark} stroke="#8f9499" strokeWidth="1.2" />
      </g>
    );
  }

  if (layout === 'samsung-s' || layout === 'samsung-a') {
    return (
      <g>
        <circle cx="61" cy="42" r="8.5" fill={ringDark} stroke="#9aa0a6" strokeWidth="1.5" />
        <circle cx="61" cy="42" r="4" fill={lensBlue} />
        <circle cx="61" cy="64" r="8.5" fill={ringDark} stroke="#9aa0a6" strokeWidth="1.5" />
        <circle cx="61" cy="64" r="4" fill={lensBlue} />
        <circle cx="61" cy="86" r={layout === 'samsung-a' ? '6.5' : '8.5'} fill={ringDark} stroke="#9aa0a6" strokeWidth="1.5" />
        <circle cx="61" cy="86" r="3.2" fill={lensBlue} />
        <circle cx="79" cy="53" r="3.2" fill="#f3ebd3" />
      </g>
    );
  }

  if (layout === 'vivo-circle' || layout === 'oppo-circle') {
    return (
      <g>
        <circle cx="96" cy="66" r="34" fill="#191c20" stroke="#a6aeb5" strokeWidth="3" />
        <circle cx="96" cy="66" r="28" fill="#101316" stroke="#3c434a" strokeWidth="1" />
        <circle cx="84" cy="54" r="8" fill="#090c0f" stroke="#535d67" strokeWidth="1.2" />
        <circle cx="84" cy="54" r="3.5" fill={lensBlue} />
        <circle cx="108" cy="54" r="8" fill="#090c0f" stroke="#535d67" strokeWidth="1.2" />
        <circle cx="108" cy="54" r="3.5" fill={lensBlue} />
        <circle cx="84" cy="78" r="8" fill="#090c0f" stroke="#535d67" strokeWidth="1.2" />
        <circle cx="84" cy="78" r="3.5" fill={lensBlue} />
        <rect x="100" y="71" width="16" height="13" rx="3" fill="#0a0e12" stroke="#535d67" strokeWidth="1.2" />
        <circle cx="122" cy="40" r="3.5" fill="#f5ecd6" />
      </g>
    );
  }

  if (layout === 'oneplus-circle') {
    return (
      <g>
        <circle cx="80" cy="62" r="30" fill="#181b1f" stroke="#b3bbc2" strokeWidth="2.8" />
        <circle cx="69" cy="51" r="8" fill="#090b0d" stroke="#4f5963" strokeWidth="1.2" />
        <circle cx="69" cy="51" r="3.6" fill={lensBlue} />
        <circle cx="91" cy="51" r="8" fill="#090b0d" stroke="#4f5963" strokeWidth="1.2" />
        <circle cx="91" cy="51" r="3.6" fill={lensBlue} />
        <circle cx="69" cy="73" r="8" fill="#090b0d" stroke="#4f5963" strokeWidth="1.2" />
        <circle cx="69" cy="73" r="3.6" fill={lensBlue} />
        <circle cx="91" cy="73" r="6" fill="#f0e7cf" />
      </g>
    );
  }

  if (layout === 'realme-circle') {
    return (
      <g>
        <circle cx="96" cy="65" r="30" fill="#1c2024" stroke="#bcc3ca" strokeWidth="2.2" />
        <circle cx="84" cy="55" r="8.5" fill="#0b0d10" stroke="#5b646d" strokeWidth="1.2" />
        <circle cx="84" cy="55" r="3.5" fill={lensBlue} />
        <circle cx="108" cy="55" r="8.5" fill="#0b0d10" stroke="#5b646d" strokeWidth="1.2" />
        <circle cx="108" cy="55" r="3.5" fill={lensBlue} />
        <circle cx="84" cy="76" r="8" fill="#0b0d10" stroke="#5b646d" strokeWidth="1.2" />
        <circle cx="108" cy="76" r="4.5" fill="#f2ead4" />
      </g>
    );
  }

  if (layout === 'oppo-pill') {
    return (
      <g>
        <rect x="49" y="29" width="29" height="58" rx="14.5" fill="#1d2126" stroke={edgeLight} strokeWidth="1" />
        <circle cx="63.5" cy="44" r="9.5" fill="#0b0d0f" stroke="#6f7882" strokeWidth="1.4" />
        <circle cx="63.5" cy="44" r="4" fill={lensBlue} />
        <circle cx="63.5" cy="71" r="9.5" fill="#0b0d0f" stroke="#6f7882" strokeWidth="1.4" />
        <circle cx="63.5" cy="71" r="4" fill={lensBlue} />
        <circle cx="63.5" cy="57.5" r="2.8" fill="#f5eedc" />
      </g>
    );
  }

  // redmi-square & generic
  return (
    <g>
      <rect x="48" y="28" width="52" height="56" rx="12" fill="#1b1f23" stroke={edgeLight} strokeWidth="1.2" />
      <circle cx="63" cy="44" r="9.5" fill="#0b0d0f" stroke="#6f7882" strokeWidth="1.4" />
      <circle cx="63" cy="44" r="4" fill={lensBlue} />
      <circle cx="85" cy="44" r="7" fill="#0b0d0f" stroke="#6f7882" strokeWidth="1.2" />
      <circle cx="63" cy="68" r="9.5" fill="#0b0d0f" stroke="#6f7882" strokeWidth="1.4" />
      <circle cx="63" cy="68" r="4" fill={lensBlue} />
      <circle cx="85" cy="68" r="4" fill="#f5eedc" />
    </g>
  );
}

export const SmartphoneStudioVisual: React.FC<SmartphoneStudioVisualProps> = ({
  modelName,
  brandName,
  cameraLayout,
  colorHex,
  viewAngle = 'angled',
  compact = false,
}) => {
  const safeHex = /^#[0-9a-fA-F]{6}$/.test(colorHex) ? colorHex : '#2f363d';
  const frameColor = adjustHex(safeHex, -32);
  const highlight = adjustHex(safeHex, 34);
  const isSharp = cameraLayout === 'samsung-ultra';
  const rx = isSharp ? 6 : 22;

  const isSide = viewAngle === 'side';
  const isFront = viewAngle === 'front';
  const isCamera = viewAngle === 'camera';

  return (
    <div
      className={`relative w-full h-full flex flex-col items-center justify-center bg-[#f6f7f6] select-none overflow-hidden ${
        compact ? 'p-3' : 'p-6'
      }`}
      role="img"
      aria-label={`${brandName} ${modelName} studio illustration`}
    >
      <svg
        viewBox={isCamera ? '34 18 118 96' : '0 0 220 260'}
        className={compact ? 'w-full h-full max-h-[180px]' : 'w-full h-full max-h-[340px]'}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`body-${cameraLayout}-${safeHex.slice(1)}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={highlight} />
            <stop offset="52%" stopColor={safeHex} />
            <stop offset="100%" stopColor={frameColor} />
          </linearGradient>
          <linearGradient id="screenGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="48%" stopColor="#143d33" />
            <stop offset="100%" stopColor="#0b1f1a" />
          </linearGradient>
          <radialGradient id="floorShadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
        </defs>

        {!isCamera && <ellipse cx="110" cy="240" rx={isSide ? 24 : 74} ry="9" fill="url(#floorShadow)" />}

        {isSide ? (
          <g>
            <rect x="102" y="18" width="16" height="214" rx="8" fill={frameColor} stroke={highlight} strokeWidth="1" />
            <rect x="116" y="64" width="3" height="28" rx="1.5" fill="#9ea5ab" />
            <rect x="116" y="102" width="3" height="18" rx="1.5" fill="#9ea5ab" />
            <rect x="100" y="34" width="4" height="44" rx="2" fill="#1d2126" />
          </g>
        ) : viewAngle === 'angled' ? (
          <g>
            {/* Front screen tucked beside back view */}
            <g transform="translate(86, 20)">
              <rect x="0" y="0" width="96" height="206" rx={isSharp ? 5 : 19} fill="#14171a" stroke="#7c848b" strokeWidth="1.5" />
              <rect x="4" y="4" width="88" height="198" rx={isSharp ? 3 : 16} fill="url(#screenGrad)" />
              {cameraLayout.startsWith('iphone') ? (
                <rect x="34" y="11" width="28" height="8" rx="4" fill="#050607" />
              ) : (
                <circle cx="48" cy="14" r="3.2" fill="#050607" />
              )}
            </g>
            {/* Primary Back View */}
            <g transform="translate(0, 14)">
              <rect
                x="36"
                y="14"
                width="106"
                height="210"
                rx={rx}
                fill={`url(#body-${cameraLayout}-${safeHex.slice(1)})`}
                stroke={frameColor}
                strokeWidth="2"
              />
              <CameraIsland layout={cameraLayout} colorHex={safeHex} />
            </g>
          </g>
        ) : isFront ? (
          <g transform="translate(55, 16)">
            <rect x="0" y="0" width="110" height="218" rx={isSharp ? 6 : 22} fill="#15181b" stroke="#80878e" strokeWidth="2" />
            <rect x="4.5" y="4.5" width="101" height="209" rx={isSharp ? 4 : 18} fill="url(#screenGrad)" />
            {cameraLayout.startsWith('iphone') ? (
              <rect x="39" y="12" width="32" height="9" rx="4.5" fill="#050607" />
            ) : (
              <circle cx="55" cy="16" r="3.8" fill="#050607" />
            )}
            <rect x="38" y="202" width="34" height="3.5" rx="2" fill="rgba(255,255,255,0.45)" />
          </g>
        ) : (
          <g transform={isCamera ? 'translate(-6, 0)' : 'translate(14, 16)'}>
            {!isCamera && (
              <rect
                x="36"
                y="12"
                width="120"
                height="214"
                rx={rx}
                fill={`url(#body-${cameraLayout}-${safeHex.slice(1)})`}
                stroke={frameColor}
                strokeWidth="2.5"
              />
            )}
            <CameraIsland layout={cameraLayout} colorHex={safeHex} />
          </g>
        )}
      </svg>

      {!compact && (
        <span className="mt-2 text-[11px] font-medium text-neutral-500 tracking-wide">
          Illustration preview — upload official photo in Admin
        </span>
      )}
    </div>
  );
};
