import { useId } from 'react';
import type { Colorway } from '../data/catalog';

interface Props {
  color: Colorway;
  /** Chiều cao cổ tất (cm) – điều chỉnh độ dài phần ống */
  heightCm?: number;
  grip?: boolean;
  className?: string;
  title?: string;
}

/**
 * Minh hoạ tất dạng vector – đổi phối màu tức thì, không phụ thuộc ảnh ngoài,
 * nét và nhẹ trên mọi màn hình.
 */
export function SockArt({ color, heightCm = 21, grip = false, className, title }: Props) {
  const uid = useId().replace(/:/g, '');
  // Ống tất: cổ trung ngắn hơn cổ cao
  const top = 20 + (22 - Math.min(22, Math.max(14, heightCm))) * 9;
  const knit = `knit-${uid}`;
  const shade = `shade-${uid}`;
  const clip = `clip-${uid}`;

  const sock = `M70 ${top} H150 V240 C150 262 160 280 178 292 L232 326 C262 345 268 380 246 404 C228 424 196 426 168 410 L88 362 C66 349 60 330 64 308 L70 270 Z`;

  return (
    <svg viewBox="0 0 300 440" className={className} role="img" aria-label={title ?? `Tất màu ${color.name}`}>
      <defs>
        <pattern id={knit} width="6" height="6" patternUnits="userSpaceOnUse">
          <path d="M0 3 H6" stroke="#000" strokeOpacity="0.06" strokeWidth="1" />
        </pattern>
        <linearGradient id={shade} x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.12" />
          <stop offset="0.35" stopColor="#fff" stopOpacity="0.08" />
          <stop offset="1" stopColor="#000" stopOpacity="0.2" />
        </linearGradient>
        <clipPath id={clip}>
          <path d={sock} />
        </clipPath>
      </defs>

      <ellipse cx="170" cy="420" rx="110" ry="10" fill="#0F1115" opacity="0.12" />

      <g clipPath={`url(#${clip})`}>
        <rect x="0" y="0" width="300" height="440" fill={color.base} />
        {/* Bo cổ gân */}
        <rect x="60" y={top} width="100" height="26" fill={color.base} />
        {Array.from({ length: 12 }).map((_, i) => (
          <rect key={i} x={72 + i * 7} y={top} width="2" height="26" fill="#000" opacity="0.08" />
        ))}
        {/* 2 sọc */}
        <rect x="60" y={top + 34} width="100" height="9" fill={color.accent} />
        <rect x="60" y={top + 49} width="100" height="9" fill={color.accent} />
        {/* Đai nén cổ chân */}
        <path d="M60 236 C100 252 130 252 160 236 L160 262 C130 278 100 278 60 262 Z" fill="#000" opacity="0.07" />
        {/* Đệm gót */}
        <path d="M60 300 C66 352 100 372 128 378 L100 340 C82 330 72 316 70 300 Z" fill={color.cushion} />
        <path d="M58 296 C64 356 104 380 140 384 L150 360 C118 354 90 340 78 296 Z" fill={color.cushion} />
        {/* Đệm mũi */}
        <path d="M218 318 C258 330 276 380 250 410 C232 430 200 428 178 414 L200 372 C214 360 220 340 218 318 Z" fill={color.cushion} />
        {/* Logo vòng cung */}
        <path d="M168 300 C180 288 196 288 210 296" stroke={color.accent} strokeWidth="5" fill="none" strokeLinecap="round" />
        <circle cx="214" cy="298" r="5" fill={color.accent} />
        {grip &&
          Array.from({ length: 14 }).map((_, i) => (
            <circle key={i} cx={110 + (i % 7) * 18} cy={370 + Math.floor(i / 7) * 14 + (i % 7) * 4} r="3.2" fill={color.accent} opacity="0.85" />
          ))}
        <rect x="0" y="0" width="300" height="440" fill={`url(#${knit})`} />
        <rect x="0" y="0" width="300" height="440" fill={`url(#${shade})`} />
      </g>
      <path d={sock} fill="none" stroke="#0F1115" strokeOpacity="0.12" strokeWidth="1.5" />
    </svg>
  );
}
