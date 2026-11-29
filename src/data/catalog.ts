import {
  BlogPost,
  CategoryItem,
  Product,
  ProductCategory,
  Testimonial,
} from '../types/store';

export const STORE_CATEGORIES: CategoryItem[] = [
  {
    id: 'cat-thobe',
    name: ProductCategory.MENS_THOBE,
    shortLabel: "Men's Thobe",
    image: '/src/assets/images/product_white_thobe_1795833510093.jpg',
    description: 'Tailored full-length thobes in breathable combed cotton.',
  },
  {
    id: 'cat-kurta',
    name: ProductCategory.MENS_KURTA,
    shortLabel: "Men's Kurta",
    image: '/src/assets/images/hero_emerald_kurta_1795833509516.jpg',
    description: 'Refined mandarin-collar kurtas for daily & prayer wear.',
  },
  {
    id: 'cat-panjabi',
    name: ProductCategory.MENS_PANJABI,
    shortLabel: "Men's Panjabi",
    image: '/src/assets/images/product_beige_panjabi_1795833510015.jpg',
    description: 'Artisanal woven linen Panjabis with tonal collar stitching.',
  },
  {
    id: 'cat-abaya',
    name: ProductCategory.WOMENS_ABAYA,
    shortLabel: "Women's Abaya",
    image: '/src/assets/images/product_black_abaya_1795833510783.jpg',
    description: 'Graceful flowing crepe and silk-blend abayas.',
  },
  {
    id: 'cat-hijab',
    name: ProductCategory.WOMENS_HIJAB,
    shortLabel: "Women's Hijab",
    image: '/src/assets/images/product_burgundy_hijab_1795833511857.jpg',
    description: 'Featherlight breathable chiffon and modal hijabs.',
  },
];

export const STORE_PRODUCTS: Product[] = [
  {
    id: 'prod-white-thobe',
    slug: 'classic-white-thobe',
    name: 'Classic White Thobe',
    category: ProductCategory.MENS_THOBE,
    price: 39.99,
    originalPrice: 49.99,
    image: '/src/assets/images/product_white_thobe_1795833510093.jpg',
    description:
      'Crafted from breathable Japanese spun cotton with delicate champagne-gold placket embroidery and discreet side pockets for effortless daily elegance.',
    fabric: '100% Combed Egyptian & Japanese Cotton Blend',
    care: 'Machine wash cold gentle cycle, hang dry, warm steam.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Ivory White', hex: '#F6F4EE' },
      { name: 'Sandstone', hex: '#D8CBB8' },
    ],
    featured: true,
    stockCount: 28,
    arrivalDate: '2026-09-12',
    tag: 'Bestseller',
  },
  {
    id: 'prod-premium-kurta',
    slug: 'premium-kurta',
    name: 'Premium Kurta',
    category: ProductCategory.MENS_KURTA,
    price: 34.99,
    originalPrice: 44.99,
    image: '/src/assets/images/hero_emerald_kurta_1795833509516.jpg',
    description:
      'Our signature deep forest-emerald mandarin collar kurta tailored with reinforced cuff stitching, mother-of-pearl buttons, and relaxed side slits.',
    fabric: '100% Breathable Organic Slub Cotton',
    care: 'Machine wash cold with like colors, low iron.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Forest Emerald', hex: '#133D2D' },
      { name: 'Deep Charcoal', hex: '#262A28' },
    ],
    featured: true,
    stockCount: 34,
    arrivalDate: '2026-10-04',
    tag: 'Signature Cut',
  },
  {
    id: 'prod-elegant-panjabi',
    slug: 'elegant-panjabi',
    name: 'Elegant Panjabi',
    category: ProductCategory.MENS_PANJABI,
    price: 36.99,
    originalPrice: 46.99,
    image: '/src/assets/images/product_beige_panjabi_1795833510015.jpg',
    description:
      'Woven from cool Belgian flax-cotton in warm sandstone with intricate tonal geometric embroidery along the collar and placket.',
    fabric: '65% Linen / 35% Fine Combed Cotton',
    care: 'Hand wash or delicate cycle cold, dry flat in shade.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Warm Sand', hex: '#CBB898' },
      { name: 'Oatmeal Cream', hex: '#E6DEC8' },
    ],
    featured: true,
    stockCount: 19,
    arrivalDate: '2026-10-18',
    tag: 'Artisanal Weave',
  },
  {
    id: 'prod-noir-abaya',
    slug: 'medina-silk-crepe-abaya',
    name: 'Medina Crepe Abaya',
    category: ProductCategory.WOMENS_ABAYA,
    price: 54.99,
    originalPrice: 68.0,
    image: '/src/assets/images/product_black_abaya_1795833510783.jpg',
    description:
      'Graceful fluid silhouette cut from matte Korean Nida crepe with subtle antique-gold braid cuff detailing and matching shayla scarf.',
    fabric: 'Matte Korean Nida Silk-Crepe',
    care: 'Delicate hand wash cold or dry clean.',
    sizes: ['52', '54', '56', '58', '60'],
    colors: [
      { name: 'Obsidian Charcoal', hex: '#242322' },
      { name: 'Deep Olive', hex: '#2D3A30' },
    ],
    featured: false,
    stockCount: 22,
    arrivalDate: '2026-11-05',
    tag: 'Includes Shayla',
  },
  {
    id: 'prod-merlot-hijab',
    slug: 'royal-chiffon-hijab-set',
    name: 'Merlot Chiffon Hijab Set',
    category: ProductCategory.WOMENS_HIJAB,
    price: 22.99,
    originalPrice: 29.99,
    image: '/src/assets/images/product_burgundy_hijab_1795833511857.jpg',
    description:
      'Non-slip textured silk-chiffon hijab in rich merlot paired with a breathable modal undercap for all-day comfort and effortless drape.',
    fabric: '100% Crepe Georgette Chiffon',
    care: 'Hand wash cold, air dry on hanger.',
    sizes: ['Standard (185×75 cm)', 'Maxi (205×85 cm)'],
    colors: [
      { name: 'Deep Merlot', hex: '#581E27' },
      { name: 'Desert Rose', hex: '#9E6E6B' },
    ],
    featured: false,
    stockCount: 45,
    arrivalDate: '2026-11-16',
    tag: 'Lightweight',
  },
  {
    id: 'prod-courtyard-thobe',
    slug: 'al-noor-tailored-thobe',
    name: 'Al-Noor Tailored Thobe',
    category: ProductCategory.MENS_THOBE,
    price: 44.99,
    originalPrice: 56.0,
    image: '/src/assets/images/editorial_lifestyle_thobe_1795833513065.jpg',
    description:
      'Structured Omani-inspired minimal collar thobe with concealed placket buttons and wrinkle-resistant cool-touch finish for Friday prayers and formal gatherings.',
    fabric: 'Two-Ply Fine Twill Cotton',
    care: 'Machine wash cold, gentle tumble low.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Pure Alabaster', hex: '#F9F8F4' },
      { name: 'Pearl Grey', hex: '#D6D8D5' },
    ],
    featured: false,
    stockCount: 16,
    arrivalDate: '2026-11-24',
    tag: 'New Arrival',
  },
];

export const BLOG_POSTS: BlogPost[] = [
  {
    id: 'blog-modest-fashion',
    title: 'The Importance of Modest Fashion',
    category: 'Style & Values',
    readTime: '4 min read',
    publishedAt: 'November 2026',
    excerpt:
      'How timeless modesty shapes confidence, craftsmanship, and purposeful dressing across every season.',
    visualType: 'mosque',
    relatedCategory: ProductCategory.WOMENS_ABAYA,
    paragraphs: [
      'Modest fashion has always rested on an enduring truth: clothing should honor the wearer without chasing fleeting seasonal excess. When fabric, cut, and proportion are chosen with care, garments offer quiet dignity that lasts for years.',
      'Natural fibers such as combed long-staple cotton, breathable linen blends, and matte Nida crepe allow air to circulate comfortably throughout busy days—whether at work, attending Jumu’ah, or hosting family.',
      'At Islamic Clothing Store.com, every stitch—from reinforced side seams to balanced drape—is designed so comfort and poise naturally reinforce one another.',
    ],
  },
  {
    id: 'blog-islamic-lifestyle',
    title: 'Islamic Lifestyle in Modern Life',
    category: 'Culture & Craft',
    readTime: '5 min read',
    publishedAt: 'November 2026',
    excerpt:
      'Balancing timeless spiritual traditions with contemporary daily schedules, travel, and community life.',
    visualType: 'manuscript',
    relatedCategory: ProductCategory.MENS_THOBE,
    paragraphs: [
      'Modern schedules move briskly between morning study, professional commitments, evening prayers, and community gatherings. Choosing versatile modest attire removes friction from that transition.',
      'A well-tailored mandarin-collar kurta or crisp breathable thobe carries seamlessly from quiet reflection at dawn to welcoming guests in the evening, preserving neatness and ease of movement.',
      'Mindful wardrobe choices reflect inner intention—prioritizing quality over clutter and durability over disposability.',
    ],
  },
  {
    id: 'blog-choosing-attire',
    title: 'Tips for Choosing the Right Attire',
    category: 'Fabric Guide',
    readTime: '3 min read',
    publishedAt: 'October 2026',
    excerpt:
      'A practical guide to selecting breathable weaves, collar profiles, and accurate sizing for every climate.',
    visualType: 'lantern',
    relatedCategory: ProductCategory.MENS_PANJABI,
    paragraphs: [
      'Start with climate and weave density. Lightweight slub cotton and linen-cotton Panjabis excel in warm, humid afternoons, while two-ply twill thobes and layered Nida abayas offer crisp drape in air-conditioned interiors and cooler evenings.',
      'Pay close attention to shoulder seam alignment and sleeve length: a proper thobe or kurta should allow effortless movement during prayer without pulling across the upper back.',
      'Finally, invest in neutral anchor tones—ivory, forest emerald, charcoal, and warm sand—that pair gracefully across occasions.',
    ],
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 'test-1',
    name: 'Ahmed Rahman',
    role: 'Verified Customer',
    location: 'London, UK',
    rating: 5,
    quote:
      "Excellent quality and fast delivery! The emerald kurta fabric feels remarkably breathable and the collar stitching holds its shape wash after wash. I'm really happy with my purchase.",
    initials: 'AR',
  },
  {
    id: 'test-2',
    name: 'Fatima Al-Mansoor',
    role: 'Verified Customer',
    location: 'Toronto, Canada',
    rating: 5,
    quote:
      'The Medina Crepe Abaya drapes beautifully without feeling heavy. Arrived neatly boxed within four days and the sizing guide was spot-on.',
    initials: 'FA',
  },
  {
    id: 'test-3',
    name: 'Yusuf Ibrahim',
    role: 'Verified Customer',
    location: 'Chicago, USA',
    rating: 5,
    quote:
      'Ordered three Classic White Thobes for Eid and Jumu’ah wear. The champagne placket embroidery is understated and refined—easily the best value online.',
    initials: 'YI',
  },
  {
    id: 'test-4',
    name: 'Amina Siddiqui',
    role: 'Verified Customer',
    location: 'Dubai, UAE',
    rating: 5,
    quote:
      'The merlot chiffon hijab stays securely in place all day without needing constant pins, and customer support helped me adjust my shipping address immediately.',
    initials: 'AS',
  },
  {
    id: 'test-5',
    name: 'Tariq Mahmood',
    role: 'Verified Customer',
    location: 'Kuala Lumpur, Malaysia',
    rating: 5,
    quote:
      'Thoughtful craftsmanship from collar to hem. The linen Panjabi is ideal for tropical afternoons and still looks crisp for family dinners.',
    initials: 'TM',
  },
];
