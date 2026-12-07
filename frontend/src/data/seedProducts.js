export const SEED_PRODUCTS = [
  {
    _id: 'prod-1',
    name: 'Cotton Kurta',
    category: 'Ethnic Wear',
    price: 799,
    stock: 120,
    rating: 4.5,
    reviews: 120,
    size: 'M',
    image: '/images/cotton-kurta.jpg',
    description: 'Hand-block printed indigo cotton kurta crafted for breathable everyday comfort.',
  },
  {
    _id: 'prod-2',
    name: 'Handloom Dupatta',
    category: 'Ethnic Wear',
    price: 549,
    stock: 85,
    rating: 4.8,
    reviews: 85,
    size: 'Free Size',
    image: '/images/handloom-dupatta.jpg',
    description: 'Vibrant Rajasthani handloom woven dupatta with traditional zari border.',
  },
  {
    _id: 'prod-3',
    name: 'Leather Jutti',
    category: 'Footwear',
    price: 1199,
    stock: 8,
    rating: 4.4,
    reviews: 54,
    size: 'UK 8',
    image: '/images/leather-jutti.jpg',
    description: 'Artisanal tan leather mojari jutti accented with hand-stitched ethnic detailing.',
  },
  {
    _id: 'prod-4',
    name: 'Brass Lamp',
    category: 'Home Decor',
    price: 649,
    stock: 15,
    rating: 4.7,
    reviews: 104,
    size: '10 inch',
    image: '/images/brass-lamp.jpg',
    description: 'Traditional peacock-motif solid brass standing diya for festive decor.',
  },
  {
    _id: 'prod-5',
    name: 'Jaipuri Block Kurta',
    category: 'Ethnic Wear',
    price: 899,
    stock: 42,
    rating: 4.6,
    reviews: 67,
    size: 'L',
    image: '/images/cotton-kurta.jpg',
    description: 'Classic straight-cut cotton kurta featuring heritage Sanganeri print.',
  },
  {
    _id: 'prod-6',
    name: 'Festive Silk Dupatta',
    category: 'Ethnic Wear',
    price: 949,
    stock: 6,
    rating: 4.9,
    reviews: 92,
    size: 'Free Size',
    image: '/images/handloom-dupatta.jpg',
    description: 'Lightweight festive drape with rich multi-tone woven patterns.',
  },
  {
    _id: 'prod-7',
    name: 'Embroidered Mojari',
    category: 'Footwear',
    price: 1399,
    stock: 0,
    rating: 4.5,
    reviews: 41,
    size: 'UK 9',
    image: '/images/leather-jutti.jpg',
    description: 'Cushioned festive footwear handmade by Jaipur leather artisans.',
  },
  {
    _id: 'prod-8',
    name: 'Antique Temple Diya',
    category: 'Home Decor',
    price: 749,
    stock: 28,
    rating: 4.8,
    reviews: 76,
    size: '12 inch',
    image: '/images/brass-lamp.jpg',
    description: 'Hand-cast antique finish brass oil lamp ideal for home mandir and gifting.',
  },
];

export function resolveProductImage(product, index = 0) {
  const raw = product?.image || product?.imageUrl || product?.img;
  if (raw && (raw.startsWith('http://') || raw.startsWith('https://') || raw.startsWith('/'))) {
    return raw;
  }
  const lower = `${product?.name || ''} ${product?.category || ''}`.toLowerCase();
  if (lower.includes('kurta') || lower.includes('kurti')) return '/images/cotton-kurta.jpg';
  if (lower.includes('dupatta') || lower.includes('shawl') || lower.includes('saree')) return '/images/handloom-dupatta.jpg';
  if (lower.includes('jutti') || lower.includes('shoe') || lower.includes('footwear') || lower.includes('mojari')) return '/images/leather-jutti.jpg';
  if (lower.includes('lamp') || lower.includes('diya') || lower.includes('brass') || lower.includes('decor')) return '/images/brass-lamp.jpg';
  const fallbacks = [
    '/images/cotton-kurta.jpg',
    '/images/handloom-dupatta.jpg',
    '/images/leather-jutti.jpg',
    '/images/brass-lamp.jpg',
  ];
  return fallbacks[index % fallbacks.length];
}
