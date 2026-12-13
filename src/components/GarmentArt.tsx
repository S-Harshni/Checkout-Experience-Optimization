import { useId } from 'react';
import type { GarmentShape, Product } from '../lib/types';

/**
 * Generated product artwork: a flat-lay silhouette drawn in SVG from the
 * product's shape and colour. Replaces the hotlinked third-party photos the
 * original project used, so every image ships with the repo and is original.
 */
const PATHS: Record<GarmentShape, string[]> = {
  tee: [
    'M70 40 L52 46 L22 78 L40 100 L58 86 L58 200 L142 200 L142 86 L160 100 L178 78 L148 46 L130 40 Q100 62 70 40 Z',
  ],
  knit: [
    'M72 42 L50 48 L28 120 L28 160 L44 162 L56 110 L58 200 L142 200 L144 110 L156 162 L172 160 L172 120 L150 48 L128 42 Q100 60 72 42 Z',
    'M58 190 L142 190',
  ],
  shirt: [
    'M74 40 L50 48 L26 150 L44 154 L58 100 L58 204 L142 204 L142 100 L156 154 L174 150 L150 48 L126 40 L100 70 Z',
    'M100 70 L100 204',
    'M74 40 L88 62 L100 70 L112 62 L126 40',
  ],
  kurta: [
    'M76 36 L54 44 L30 126 L46 130 L60 90 L54 214 L146 214 L140 90 L154 130 L170 126 L146 44 L124 36 Q100 54 76 36 Z',
    'M100 44 L100 92',
  ],
  dress: [
    'M80 30 L84 62 Q72 74 72 96 L40 214 L160 214 L128 96 Q128 74 116 62 L120 30 L108 30 Q100 44 92 30 Z',
    'M72 96 Q100 104 128 96',
  ],
  jacket: [
    'M72 36 L46 46 L24 168 L44 172 L58 104 L56 206 L144 206 L142 104 L156 172 L176 168 L154 46 L128 36 L112 60 L100 120 L88 60 Z',
    'M100 120 L100 206',
    'M66 150 L88 150 M112 150 L134 150',
  ],
  trousers: [
    'M62 30 L138 30 L150 214 L112 214 L100 90 L88 214 L50 214 Z',
    'M62 44 L138 44',
  ],
  sneaker: [
    'M28 150 Q30 118 56 112 L88 104 Q104 86 120 92 L150 128 Q176 132 178 152 L178 166 L28 166 Z',
    'M28 158 L178 158',
    'M92 108 L104 124 M104 100 L116 118',
  ],
  bag: [
    'M44 88 L156 88 L166 212 L34 212 Z',
    'M72 88 Q72 40 100 40 Q128 40 128 88',
  ],
  scarf: [
    'M40 44 L160 44 L160 164 L40 164 Z',
    'M52 56 L148 56 L148 152 L52 152 Z',
    'M40 164 L36 196 M60 164 L58 198 M80 164 L80 198 M120 164 L120 198 M140 164 L142 198 M160 164 L164 196',
  ],
};

export function GarmentArt({ product, className }: { product: Pick<Product, 'shape' | 'color' | 'tint'>; className?: string }) {
  const id = useId().replace(/:/g, '');
  const [body, ...details] = PATHS[product.shape];
  return (
    <svg className={className} viewBox="0 0 200 240" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid meet">
      <defs>
        <radialGradient id={`bg${id}`} cx="50%" cy="38%" r="75%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.10" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`fab${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.18" />
          <stop offset="55%" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.22" />
        </linearGradient>
      </defs>
      <rect width="200" height="240" fill={product.tint} />
      <rect width="200" height="240" fill={`url(#bg${id})`} />
      <ellipse cx="100" cy="222" rx="70" ry="6" fill="#000" opacity="0.25" />
      <path d={body} fill={product.color} />
      <path d={body} fill={`url(#fab${id})`} />
      {details.map((d) => (
        <path key={d} d={d} fill="none" stroke="#000" strokeOpacity="0.28" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </svg>
  );
}
