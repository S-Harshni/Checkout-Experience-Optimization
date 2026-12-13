import type { Product } from '../lib/types';

// Every label and product here is invented for this demo store. Artwork is
// generated in-browser by <GarmentArt>, so no product photography is used.
const APPAREL = ['XS', 'S', 'M', 'L', 'XL'];
const TROUSERS = ['28', '30', '32', '34', '36'];
const SHOES = ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10'];

export const PRODUCTS: Product[] = [
  {
    id: 'p01', name: 'Heavyweight boxy tee', label: 'Loomline Studio', category: 'tops', audience: 'unisex',
    price: 899, mrp: 1299, sizes: APPAREL, colorName: 'Bone', color: '#e8e1d3', tint: '#2a2622', shape: 'tee',
    material: '240 GSM combed cotton', description: 'A dense, dry-hand cotton tee with a dropped shoulder and a cropped, boxy body.',
    popularity: 98, added: '2026-10-02',
  },
  {
    id: 'p02', name: 'Washed oxford shirt', label: 'Northfold', category: 'shirts', audience: 'men',
    price: 1799, mrp: 2499, sizes: APPAREL, colorName: 'Sky', color: '#9fb7d4', tint: '#1d2430', shape: 'shirt',
    material: '100% cotton oxford', description: 'Garment-washed for a broken-in feel, with a soft button-down collar.',
    popularity: 87, added: '2026-08-14',
  },
  {
    id: 'p03', name: 'Linen midi dress', label: 'Kiln & Co', category: 'dresses', audience: 'women',
    price: 2899, mrp: 3999, sizes: APPAREL, colorName: 'Terracotta', color: '#c0643f', tint: '#2d1f19', shape: 'dress',
    material: 'European linen', description: 'A relaxed A-line midi in breathable linen with side-seam pockets.',
    popularity: 93, added: '2026-11-20',
  },
  {
    id: 'p04', name: 'Waxed field jacket', label: 'Northfold', category: 'outerwear', audience: 'unisex',
    price: 5499, mrp: 6999, sizes: APPAREL, colorName: 'Olive', color: '#6b6a3c', tint: '#1f2018', shape: 'jacket',
    material: 'Waxed cotton canvas', description: 'Water-resistant waxed canvas with a corduroy collar and four utility pockets.',
    popularity: 76, added: '2026-09-30',
  },
  {
    id: 'p05', name: 'Pleated wide trousers', label: 'Loomline Studio', category: 'trousers', audience: 'women',
    price: 2199, mrp: 2799, sizes: TROUSERS, colorName: 'Charcoal', color: '#4a4846', tint: '#26231f', shape: 'trousers',
    material: 'Wool-blend twill', description: 'High-rise, double-pleated and cut wide through the leg for an easy drape.',
    popularity: 81, added: '2026-07-11',
  },
  {
    id: 'p06', name: 'Court sneaker', label: 'Paceform', category: 'footwear', audience: 'unisex',
    price: 3299, mrp: 3999, sizes: SHOES, colorName: 'Chalk', color: '#efece6', tint: '#232628', shape: 'sneaker',
    material: 'Full-grain leather upper', description: 'A clean low-top on a cushioned cupsole, stitched for resoling.',
    popularity: 95, added: '2026-10-28',
  },
  {
    id: 'p07', name: 'Block-print kurta', label: 'Kiln & Co', category: 'tops', audience: 'women',
    price: 1499, mrp: 2199, sizes: APPAREL, colorName: 'Indigo', color: '#3f4f8c', tint: '#1b1f2c', shape: 'kurta',
    material: 'Hand block-printed cotton', description: 'Straight-cut kurta with a mandarin collar and a hand block-printed motif.',
    popularity: 90, added: '2026-11-05',
  },
  {
    id: 'p08', name: 'Merino crew knit', label: 'Northfold', category: 'tops', audience: 'men',
    price: 2499, mrp: 3299, sizes: APPAREL, colorName: 'Rust', color: '#a4552e', tint: '#2a1d17', shape: 'knit',
    material: 'Extra-fine merino wool', description: 'A lightweight, temperature-regulating crew neck for layering.',
    popularity: 72, added: '2026-10-15',
  },
  {
    id: 'p09', name: 'Canvas tote', label: 'Loomline Studio', category: 'accessories', audience: 'unisex',
    price: 799, mrp: 999, sizes: ['One size'], colorName: 'Natural', color: '#d6c7a6', tint: '#28251f', shape: 'bag',
    material: '16 oz cotton canvas', description: 'A structured everyday tote with an inner zip pocket.',
    popularity: 84, added: '2026-06-21',
  },
  {
    id: 'p10', name: 'Camp-collar shirt', label: 'Paceform', category: 'shirts', audience: 'men',
    price: 1599, mrp: 1999, sizes: APPAREL, colorName: 'Sage', color: '#8fa58a', tint: '#1c221d', shape: 'shirt',
    material: 'Tencel-cotton blend', description: 'A fluid, short-sleeve camp collar shirt for warm evenings.',
    popularity: 79, added: '2026-11-25',
  },
  {
    id: 'p11', name: 'Slip dress', label: 'Loomline Studio', category: 'dresses', audience: 'women',
    price: 2399, mrp: 2399, sizes: APPAREL, colorName: 'Ink', color: '#2b3040', tint: '#181a20', shape: 'dress',
    material: 'Recycled satin', description: 'A bias-cut slip with adjustable straps. Full price, never discounted.',
    popularity: 68, added: '2026-09-09',
  },
  {
    id: 'p12', name: 'Quilted liner jacket', label: 'Paceform', category: 'outerwear', audience: 'men',
    price: 3999, mrp: 5499, sizes: APPAREL, colorName: 'Navy', color: '#2f3d5c', tint: '#171c26', shape: 'jacket',
    material: 'Recycled nylon, light fill', description: 'A packable diamond-quilted liner that works alone or under a shell.',
    popularity: 74, added: '2026-10-08',
  },
  {
    id: 'p13', name: 'Straight selvedge jeans', label: 'Northfold', category: 'trousers', audience: 'men',
    price: 3499, mrp: 4499, sizes: TROUSERS, colorName: 'Raw indigo', color: '#2e3a5e', tint: '#191d28', shape: 'trousers',
    material: '13.5 oz selvedge denim', description: 'Unwashed selvedge denim in a mid-rise straight cut.',
    popularity: 88, added: '2026-08-03',
  },
  {
    id: 'p14', name: 'Trail runner', label: 'Paceform', category: 'footwear', audience: 'unisex',
    price: 4299, mrp: 5999, sizes: SHOES, colorName: 'Moss', color: '#5f7350', tint: '#1b2019', shape: 'sneaker',
    material: 'Recycled mesh, rubber lug sole', description: 'A grippy, breathable runner for dirt paths and city streets.',
    popularity: 83, added: '2026-11-12',
  },
  {
    id: 'p15', name: 'Silk-blend scarf', label: 'Kiln & Co', category: 'accessories', audience: 'unisex',
    price: 1199, mrp: 1599, sizes: ['One size'], colorName: 'Saffron', color: '#d09a2f', tint: '#2a2316', shape: 'scarf',
    material: 'Silk-modal blend', description: 'A lightweight square scarf with a hand-rolled edge.',
    popularity: 61, added: '2026-07-29',
  },
  {
    id: 'p16', name: 'Ribbed tank', label: 'Loomline Studio', category: 'tops', audience: 'women',
    price: 599, mrp: 799, sizes: APPAREL, colorName: 'Black', color: '#1f1f22', tint: '#5a554c', shape: 'tee',
    material: 'Organic cotton rib', description: 'A close-fitting ribbed tank, built to layer.',
    popularity: 91, added: '2026-11-30',
  },
];

export const CATEGORY_LABELS: Record<Product['category'], string> = {
  tops: 'Tops',
  shirts: 'Shirts',
  dresses: 'Dresses',
  outerwear: 'Outerwear',
  trousers: 'Trousers',
  footwear: 'Footwear',
  accessories: 'Accessories',
};

const BY_ID = new Map(PRODUCTS.map((p) => [p.id, p]));

export function getProduct(id: string): Product | undefined {
  return BY_ID.get(id);
}
