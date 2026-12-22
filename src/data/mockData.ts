import { GalleryItem, SizeOption, FinishOption, Testimonial, OrderRecord } from '../types';

export const SIZE_OPTIONS: SizeOption[] = [
  {
    id: 'mini',
    name: 'Mini',
    tagline: 'The Pocket Keepsake',
    dimensions: '~3.2 inches',
    dimensionsMetric: '8.0 cm length / height',
    recommendedUse: 'Desktops, curio shelves, subtle executive displays',
    comparisonObject: 'Fits comfortably in the palm of your hand, about the length of a credit card',
    basePrice: 89,
  },
  {
    id: 'classic',
    name: 'Classic',
    tagline: 'The Signature Standard',
    dimensions: '~6.5 inches',
    dimensionsMetric: '16.5 cm length / height',
    recommendedUse: 'Bookcases, mantlepieces, coffee tables. Perfect focal point',
    comparisonObject: 'Roughly the size of a standard smartphone length, rich discernible macro details',
    basePrice: 125,
    popular: true,
  },
  {
    id: 'large',
    name: 'Large',
    tagline: 'The Collector Statement',
    dimensions: '~10.5 inches',
    dimensionsMetric: '26.5 cm length / height',
    recommendedUse: 'Centerpiece display, showroom credenza, architectural showcase',
    comparisonObject: 'About the width of an open hardcover art book, incredible mechanical nuance',
    basePrice: 175,
  },
  {
    id: 'collector',
    name: 'Collector',
    tagline: 'Museum Scale Masterwork',
    dimensions: '~15.5 inches',
    dimensionsMetric: '39.0 cm length / height',
    recommendedUse: 'Galleries, personal museum archives, flagship heirloom commissions',
    comparisonObject: 'Substantial multi-part museum piece commanding an entire pedestal',
    basePrice: 299,
  },
];

export const FINISH_OPTIONS: FinishOption[] = [
  {
    id: 'standard',
    name: 'Raw Sculpt Studio',
    badge: 'Single Color',
    description: 'Smooth, single-color matte grey or off-white resin—clean, detailed, and ready to display as-is.',
    features: [
      'Ultra-fine 22-micron SLA layer resolution',
      'Matte gallery stone-grey or alabaster resin',
      'Smooth hand-finished surface without layer lines',
      'Ideal for design purists and architectural studies'
    ],
    priceMultiplier: 1.0,
    addedCost: 0,
    leadTimeDays: 8,
  },
  {
    id: 'premium_painted',
    name: 'Full Color Artisan Painted',
    badge: 'Most Popular',
    description: 'Hand-painted to match your photos—accurate colors, fine textures, and a protective clear coat.',
    features: [
      'Exact automotive, architectural, or coat color-matching',
      'Micro-brushed textures, badges, highlights & shadows',
      'Realistic weathered patinas or showroom gloss finishes',
      'Dual-layer UV protective matte and gloss clear coats'
    ],
    priceMultiplier: 1.45,
    addedCost: 40,
    leadTimeDays: 14,
  },
  {
    id: 'collector_edition',
    name: 'Collector Museum Edition',
    badge: 'Complete Display',
    description: 'Our full display package: hand-painted finish, solid walnut base, custom engraved brass plaque, and protective display dome.',
    features: [
      'Master-level hand-painted detailing & micro-decals',
      'Solid CNC-machined American Black Walnut display plinth',
      'Custom engraved brushed brass identification plaque',
      'Numbered certificate of authenticity signed by the lead modeler',
      'Handcrafted microfiber polishing cloth & display vault box'
    ],
    priceMultiplier: 1.85,
    addedCost: 100,
    leadTimeDays: 18,
  },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'bmw-m2-competition',
    title: 'Dark Green BMW M2',
    subtitle: 'Deep metallic green coupe miniature',
    category: 'cars',
    originalPhotoUrl: '/assets/showcase/bmw-m2-original.jpg',
    miniaturePhotoUrl: '/assets/showcase/bmw-m2-miniature.jpg',
    description: 'Deep metallic green coupe captured down to its signature front grille, black multi-spoke wheels, and sleek body lines.',
    story: '“Seeing my exact M2 sitting on my desk in 1:18 scale is unreal. Every carbon accent and wheel spoke matches my real car.”',
    dimensions: '18.5 cm × 8.2 cm × 5.6 cm',
    scale: '1:18 Precision Scale',
    finish: 'Artisan Precision Finish',
    turnaroundTime: '12 days',
    customerName: 'Daniel K.',
    customerLocation: 'Cape Town, South Africa',
    tags: ['Automotive', 'BMW M2', 'Hand Painted', 'Custom Spec'],
    featured: true,
  },
  {
    id: 'palm-springs-modern',
    title: 'Modern Family Home',
    subtitle: 'Warm timber & steel architectural miniature',
    category: 'homes',
    originalPhotoUrl: '/assets/showcase/house-original.jpg',
    miniaturePhotoUrl: '/assets/showcase/house-miniature.jpg',
    description: 'Architectural scale model featuring cantilevered overhangs, open breezeblocks, clear acrylic floor-to-ceiling glass, turquoise pool water with micro-ripples, and hand-sculpted desert flora.',
    story: '“Our clients wanted an architectural artifact for their Palm Springs vacation home. MYMINI matched the exact ashlar stone masonry and roof beams from 24 photos we took around the perimeter on our phones.”',
    dimensions: '28.0 cm × 22.0 cm × 8.5 cm',
    scale: '1:50 Architectural Scale',
    finish: 'Collector Museum Edition',
    turnaroundTime: '16 days',
    customerName: 'Elena & Julian Vance',
    customerLocation: 'Palm Springs, California',
    tags: ['Architecture', 'Modern Home', 'Mid-Century', 'Landscape'],
    featured: true,
  },
  {
    id: 'ginger-tabby-milo',
    title: 'Milo the Ginger Tabby',
    subtitle: 'Beloved family cat captured in 1:10 scale',
    category: 'pets',
    originalPhotoUrl: '/assets/showcase/cat-original.jpg',
    miniaturePhotoUrl: '/assets/showcase/cat-miniature.jpg',
    description: 'Every stripe and tuft of fur directionally sculpted and individually shaded. Features his unmistakable ginger coat markings, white paws, and gentle amber eyes.',
    story: '“We wanted a keepsake of Milo sitting right on our living room shelf. The expression, the little white socks, and his exact tabby stripes are spot-on.”',
    dimensions: '11.5 cm × 8.0 cm × 12.0 cm',
    scale: '1:10 Anatomical Life Scale',
    finish: 'Full Color Artisan Painted',
    turnaroundTime: '11 days',
    customerName: 'Claire Thornton',
    customerLocation: 'Oxford, United Kingdom',
    tags: ['Pets', 'Memorial', 'Organic Sculpt', 'Fur Texture'],
    featured: true,
  },
];

export const CATEGORIES_DATA = [
  {
    id: 'cars',
    title: 'Cars',
    tagline: 'Your dream build, daily driver, or classic restoration.',
    heroImage: '/assets/Imagery/Car accordion.jpg',
    highlight: 'Wheel spokes, disc brakes, cabin dash & paint codes',
    count: '1,420+ crafted',
  },
  {
    id: 'motorcycles',
    title: 'Motorcycles',
    tagline: 'Exposed engines, braided lines, and sculpted tanks.',
    heroImage: '/assets/Imagery/Motorcycle Accordion.jpg',
    highlight: 'Exposed cylinder fins, chain drive & exhaust heat tint',
    count: '640+ crafted',
  },
  {
    id: 'homes',
    title: 'Homes',
    tagline: 'Childhood homes, first houses, or architectural builds.',
    heroImage: '/assets/Imagery/home accordion.jpg',
    highlight: 'Brick textures, window mullions & landscape foliage',
    count: '890+ crafted',
  },
  {
    id: 'pets',
    title: 'Pets',
    tagline: 'Dogs, cats, and beloved lifelong companions.',
    heroImage: '/assets/Imagery/Pet Accordion.jpg',
    highlight: 'Individual fur direction, expressive eyes & unique markings',
    count: '1,150+ crafted',
  },
  {
    id: 'people',
    title: 'People',
    tagline: 'Weddings, graduations, family portraits & athletic poses.',
    heroImage: '/assets/Imagery/People Accordion.jpg',
    highlight: 'Facial likeness, garment drape & commemorative poses',
    count: '530+ crafted',
  },
  {
    id: 'businesses',
    title: 'Businesses',
    tagline: 'Storefronts, workshops, historic family bakeries & studios.',
    heroImage: '/assets/Imagery/Business Accordion.jpg',
    highlight: 'Signage typography, window displays & branded awnings',
    count: '380+ crafted',
  },
  {
    id: 'collectibles',
    title: 'Collectibles',
    tagline: 'Guitars, vintage watches, custom instruments & props.',
    heroImage: '/assets/Imagery/Collectibles Accordion.jpg',
    highlight: 'Strings, pickups, fret inlays & woodgrain sunbursts',
    count: '420+ crafted',
  },
  {
    id: 'memories',
    title: 'Memories',
    tagline: 'A grandfather’s wooden rowboat, childhood treehouse, or milestone.',
    heroImage: '/assets/Imagery/Memories Accordion.jpg',
    highlight: 'Weathering, sentimental engravings & custom dioramas',
    count: '310+ crafted',
  },
  {
    id: 'other',
    title: 'Other',
    tagline: 'Custom objects, prototypes, or one-of-a-kind ideas.',
    heroImage: '/assets/Imagery/Collectibles Accordion.jpg',
    highlight: 'Bespoke 3D sculpting & custom scale',
    count: 'Custom',
  }
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 't-1',
    rating: 5,
    quote: 'When the box arrived, the packaging felt like unboxing a bespoke Patek Philippe watch. Opening the velvet pouch and seeing my grandfather’s 1968 Alfa Romeo recreated in 1:18 scale with the exact tiny dent he left in the rear bumper… honestly, my whole family stood silent in awe. Worth ten times what they charge.',
    customerName: 'Henrik Vang',
    location: 'Copenhagen, Denmark',
    miniatureType: '1968 Alfa Romeo Spider Veloce',
    photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    verified: true,
    date: '2 weeks ago',
  },
  {
    id: 't-2',
    rating: 5,
    quote: 'I sent 12 photos taken on an iPhone in rainy Portland of my parents’ 1940s craftsman home before they downsized into assisted living. The 3D model proof they sent me for approval in 4 days was jaw-dropping. The physical miniature arrived today—down to the porch swing and the climbing rose trellis. Unbelievable artistry.',
    customerName: 'Sarah Jenkins-Cole',
    location: 'Portland, OR',
    miniatureType: 'Craftsman Bungalow Residence',
    photoUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80',
    verified: true,
    date: '1 month ago',
  },
  {
    id: 't-3',
    rating: 5,
    quote: 'As an industrial designer, I’m hyper-critical of 3D prints. Most commercial prints have ugly stepping lines and bad paint. MYMINI is in a completely different galaxy. The resin surface is flawless, the clear-coat feels like factory automotive paint, and the weighted walnut plinth anchors it like a museum piece.',
    customerName: 'David Takahashi',
    location: 'Tokyo, Japan',
    miniatureType: 'Custom Ducati 900SS Cafe Racer',
    photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    verified: true,
    date: '3 weeks ago',
  }
];

export const SAMPLE_ORDERS: OrderRecord[] = [
  {
    orderNumber: 'MM-84920',
    customerName: 'Marcus Lindqvist',
    email: 'marcus.l@nordicdesign.com',
    itemTitle: '1971 Porsche 911 2.4 Targa',
    category: 'cars',
    size: 'Classic (~6.5")',
    finish: 'Collector Museum Edition',
    currentStage: 'quality_check',
    estimatedDelivery: 'Oct 14, 2026',
    carrier: 'DHL Express Worldwide',
    trackingNumber: 'DHL-849201934',
    previewPhotoUrl: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=600&q=80',
    digitalModelRenderUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80',
    finalPhotoUrl: 'https://images.unsplash.com/photo-1581235720704-06d3acfcb36f?auto=format&fit=crop&w=600&q=80',
    timeline: [
      {
        stage: 'photo_received',
        label: 'Photos Received & Analyzed',
        date: 'Sept 28, 2026',
        completed: true,
        current: false,
        description: '18 reference angles reviewed. Photogrammetry alignment and scale ratios verified by engineering team.',
        visualIcon: 'Camera',
      },
      {
        stage: 'model_in_progress',
        label: 'Digital 3D Sculpting',
        date: 'Oct 1, 2026',
        completed: true,
        current: false,
        description: 'Our digital artist created a 3.4M polygon digital recreation with custom interior and trim.',
        visualIcon: 'Box',
      },
      {
        stage: 'model_approved',
        label: 'Digital Proof Approved',
        date: 'Oct 3, 2026',
        completed: true,
        current: false,
        description: 'Customer inspected the 360° interactive proof and gave 100% green light for production.',
        visualIcon: 'CheckCircle2',
      },
      {
        stage: 'in_production',
        label: 'High-Resolution 8K SLA Print & Curing',
        date: 'Oct 6, 2026',
        completed: true,
        current: false,
        description: 'Precision layered in photopolymer resin at 22 microns, followed by UV nitrogen bath stabilization.',
        visualIcon: 'Cpu',
      },
      {
        stage: 'quality_check',
        label: 'Hand Finish & Master Quality Audit',
        date: 'Oct 9, 2026',
        completed: false,
        current: true,
        description: 'Final clear-coat curing under infrared lamps, plinth brass plaque mounting, and 30-point optical inspection.',
        visualIcon: 'Sparkles',
      },
      {
        stage: 'shipped',
        label: 'Vault Packaged & Shipped',
        completed: false,
        current: false,
        description: 'Secured inside custom high-density memory foam vault case with tracked courier dispatch.',
        visualIcon: 'Truck',
      },
      {
        stage: 'delivered',
        label: 'Delivered to Customer',
        completed: false,
        current: false,
        description: 'Unboxed and welcomed to your desk or display gallery.',
        visualIcon: 'Gift',
      }
    ]
  },
  {
    orderNumber: 'MM-91044',
    customerName: 'Elena Vance',
    email: 'elena@vancedesign.com',
    itemTitle: 'Kaufman Desert Residence',
    category: 'homes',
    size: 'Large (~10.5")',
    finish: 'Collector Museum Edition',
    currentStage: 'shipped',
    estimatedDelivery: 'Oct 11, 2026',
    carrier: 'FedEx Custom Critical',
    trackingNumber: 'FDX-994820102',
    previewPhotoUrl: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=600&q=80',
    digitalModelRenderUrl: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80',
    timeline: [
      {
        stage: 'photo_received',
        label: 'Photos Received',
        date: 'Sept 20, 2026',
        completed: true,
        current: false,
        description: '24 architectural angles verified.',
        visualIcon: 'Camera',
      },
      {
        stage: 'model_in_progress',
        label: '3D CAD Modeling',
        date: 'Sept 23, 2026',
        completed: true,
        current: false,
        description: 'Complete architectural model built.',
        visualIcon: 'Box',
      },
      {
        stage: 'model_approved',
        label: 'Proof Approved',
        date: 'Sept 25, 2026',
        completed: true,
        current: false,
        description: 'Approved by customer.',
        visualIcon: 'CheckCircle2',
      },
      {
        stage: 'in_production',
        label: '3D Printed',
        date: 'Sept 30, 2026',
        completed: true,
        current: false,
        description: '8K resin print completed.',
        visualIcon: 'Cpu',
      },
      {
        stage: 'quality_check',
        label: 'Artisan Finished',
        date: 'Oct 4, 2026',
        completed: true,
        current: false,
        description: 'Hand-painted masonry & foliage assembled.',
        visualIcon: 'Sparkles',
      },
      {
        stage: 'shipped',
        label: 'In Transit',
        date: 'Oct 7, 2026',
        completed: true,
        current: true,
        description: 'En route via FedEx Custom Critical with tamper seal.',
        visualIcon: 'Truck',
      },
      {
        stage: 'delivered',
        label: 'Delivered',
        completed: false,
        current: false,
        description: 'Out for delivery soon.',
        visualIcon: 'Gift',
      }
    ]
  }
];

export const FAQS = [
  {
    id: 'faq-1',
    category: 'photos',
    question: 'How many photos do I need to send?',
    answer: 'We recommend between 3 and 15 photos from different angles (front, 3/4 front, side, rear, and any special macro details like badges, wheels, or engravings). Even if you only have a single vintage photograph, our senior 3D artists can reconstruct the missing geometry using historical archives and proportional anatomy!'
  },
  {
    id: 'faq-2',
    category: 'process',
    question: 'Do I get to review and approve the 3D model before you print it?',
    answer: 'Yes, 100% unconditionally. Before any resin is poured or printed, we send you a private interactive 3D digital proof that you can rotate on your phone or laptop. You can approve it immediately or request adjustments (e.g. “can we make the car ride height 2mm lower?” or “adjust the dog’s tail angle”). We only print once you are completely thrilled.'
  },
  {
    id: 'faq-3',
    category: 'materials',
    question: 'What materials do you use?',
    answer: 'We manufacture using aerospace-grade photopolymer resins with sub-25-micron SLA layering (roughly 1/4 the thickness of a human hair, meaning zero visible layer lines). Collector editions are mounted on solid CNC-machined American Black Walnut plinths with laser-engraved brushed jeweler brass plaques.'
  },
  {
    id: 'faq-4',
    category: 'process',
    question: 'What is the typical production and delivery timeframe?',
    answer: 'Standard production is typically 10 to 14 business days from digital proof approval to dispatch. If you have a critical anniversary or birthday deadline, we offer a Priority Studio Rush service (5 to 7 business days).'
  },
  {
    id: 'faq-5',
    category: 'shipping',
    question: 'How are the miniatures shipped?',
    answer: 'Every MYMINI ships inside an engineered double-walled shock-absorbent memory foam vault container. We ship insured worldwide via DHL Express and FedEx with direct tracking and signature requirement upon delivery.'
  },
  {
    id: 'faq-6',
    category: 'photos',
    question: 'Can you miniaturize something that no longer exists?',
    answer: 'Absolutely. Many of our most poignant commissions are childhood homes that have been remodeled, vintage family cars that were sold decades ago, or beloved pets who have passed away. As long as you have reference pictures, our artists will bring it back to physical reality.'
  }
];

export const SAMPLE_CART_ITEMS: import('../types').CartItem[] = [
  {
    id: 'cart-item-1',
    title: '1971 Porsche 911 Targa Miniature',
    category: 'cars',
    size: 'classic',
    finish: 'premium_painted',
    price: 374,
    photos: [
      'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=600&q=80'
    ],
    personalizationText: "1971 911 Targa • Dad's 70th",
    includeDisplayPlinth: true,
    rushProduction: false,
    createdAt: Date.now() - 100000
  }
];

