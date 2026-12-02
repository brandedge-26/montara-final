// Concept adapter only. Shopify will own live products, variants, prices and stock.
export interface RawProduct {
  id: number;
  category: string;
  sku: string;
  en: string;
  zh: string;
  price: number | null;
  image: string;
  asset: string;
  gift: boolean;
  keywords: string;
  material: string;
  concept: boolean;
  format?: string;
  imageStatus?: "reference" | "concept";
}

export const rawCollections = [
  { id: "all", en: "All rituals", zh: "所有系列" },
  { id: "food", en: "Food & Culinary", zh: "食尚礦味" },
  { id: "bath", en: "Bath & Body", zh: "沐浴與身體" },
  { id: "massage", en: "Massage & SPA", zh: "按摩與 SPA" },
  { id: "home", en: "Home Wellness", zh: "居家療癒" },
  { id: "cooking", en: "Cooking & BBQ", zh: "料理與燒烤" },
  { id: "gift", en: "The Gift Edit", zh: "精選禮遇" },
  { id: "professional", en: "Professional", zh: "專業系列" },
  { id: "bags", en: "Ladies Bags", zh: "女士包袋" },
  { id: "shilajit", en: "Shilajit", zh: "喜來芝" },
  { id: "honey", en: "Honey", zh: "蜂蜜" },
];

type FamilyItem = [string, string, number | null];
type Family = [string, string, FamilyItem[]];

const families: Family[] = [
  [
    "food",
    "FS",
    [
      ["Himalayan Pink Salt Fine 500g", "喜馬拉雅細粉紅鹽 500g", null],
      ["Himalayan Pink Salt Fine 1kg", "喜馬拉雅細粉紅鹽 1kg", null],
      ["Himalayan Pink Salt Coarse 500g", "喜馬拉雅粗粉紅鹽 500g", null],
      ["Himalayan Pink Salt Coarse 1kg", "喜馬拉雅粗粉紅鹽 1kg", null],
      ["Himalayan Pink Salt Grinder 200g", "粉紅鹽研磨罐 200g", null],
      ["Himalayan Pink Salt Refill 500g", "粉紅鹽補充包 500g", null],
      ["Himalayan Pink Salt Cooking Salt", "喜馬拉雅料理鹽", null],
      ["Himalayan Pink Salt Seasoning Blend", "粉紅鹽風味調味組", null],
      ["Himalayan Pink Salt Premium Gift Jar", "粉紅鹽典藏禮罐", null],
      ["Himalayan Pink Salt Restaurant Pack", "餐飲專用粉紅鹽", null],
    ],
  ],
  [
    "cooking",
    "BBQ",
    [
      ["Himalayan Salt Cooking Plate", "喜馬拉雅鹽岩料理板", null],
      ["Himalayan Salt Steak Plate", "粉紅鹽岩牛排板", null],
      ["Himalayan Salt BBQ Plate", "喜馬拉雅燒烤鹽板", null],
      ["Himalayan Salt Serving Board", "天然鹽岩盛食板", null],
      ["Himalayan Salt Cooking Block", "喜馬拉雅料理鹽磚", null],
      ["Himalayan Salt Grill Plate", "鹽岩炙烤板", null],
      ["MONTARA BBQ Starter Set", "MONTARA 燒烤入門組", null],
      ["MONTARA Salt Plate + Stand Set", "MONTARA 鹽板與支架組", null],
      ["MONTARA Premium BBQ System", "MONTARA 典藏燒烤組", null],
      ["MONTARA Outdoor Cooking Gift Set", "MONTARA 戶外料理禮盒", null],
    ],
  ],
  [
    "bath",
    "BTH",
    [
      ["Himalayan Bath Salt 500g", "喜馬拉雅礦物浴鹽 500g", null],
      ["Himalayan Bath Salt 1kg", "喜馬拉雅礦物浴鹽 1kg", null],
      ["Premium Mineral Bath Soak", "經典礦物沐浴鹽", null],
      ["Himalayan Foot Soak", "喜馬拉雅足浴鹽", null],
      ["Mineral Foot Bath Set", "礦物足浴儀式組", null],
      ["Himalayan Body Scrub Salt", "喜馬拉雅身體磨砂鹽", null],
      ["Mineral Body Polish", "礦物身體磨砂", null],
      ["Himalayan Salt Soap", "喜馬拉雅鹽皂", null],
      ["Crystal Salt Hand-Cleansing Bar", "晶鹽潔手皂", null],
      ["Premium Bath Ritual Gift Set", "典藏沐浴儀式禮盒", null],
    ],
  ],
  [
    "massage",
    "MST",
    [
      ["Himalayan Massage Stone", "喜馬拉雅按摩鹽石", null],
      ["Himalayan Massage Egg", "喜馬拉雅按摩鹽蛋", null],
      ["Himalayan Massage Pair", "天然礦物按摩雙石", null],
      ["Full Body Massage Stone Set", "全身按摩鹽石組", null],
      ["Professional SPA Massage Set", "專業 SPA 按摩組", null],
      ["Heated Massage Stone Set", "溫石按摩組", null],
      ["MONTARA Massage Ritual Kit", "MONTARA 按摩儀式套組", null],
      ["MONTARA Home Massage Set", "MONTARA 居家按摩組", null],
      ["Premium Massage Gift Box", "典藏按摩禮盒", null],
      ["Professional Refill / Massage Salt Collection", "專業按摩鹽補充系列", null],
    ],
  ],
  [
    "home",
    "HOM",
    [
      ["Himalayan Salt Candle Holder", "喜馬拉雅鹽岩燭台", null],
      ["Himalayan Salt Bowl", "喜馬拉雅鹽岩碗", null],
      ["Himalayan Salt Decorative Crystal", "喜馬拉雅原礦擺飾", null],
      ["Himalayan Salt Wellness Stone", "喜馬拉雅生活礦石", null],
      ["Mineral Meditation Set", "礦物靜心套組", null],
      ["Home SPA Ritual Box", "居家 SPA 儀式禮盒", null],
      ["MONTARA Relaxation Collection", "MONTARA 舒心系列", null],
      ["MONTARA Meditation Collection", "MONTARA 靜心系列", null],
      ["Premium Home Wellness Gift Set", "典藏居家療癒禮盒", null],
      ["MONTARA Luxury Wellness Box", "MONTARA 奢享礦物禮盒", null],
    ],
  ],
  [
    "professional",
    "SW",
    [
      ["Himalayan Salt Bricks", "喜馬拉雅鹽磚", null],
      ["Himalayan Salt Wall Panels", "喜馬拉雅鹽牆板", null],
      ["Salt Room Construction Collection", "鹽室建置系列", null],
      ["SPA Salt Wall System", "SPA 鹽牆系統", null],
      ["Sauna Salt Wall Collection", "三溫暖鹽牆系列", null],
      ["Hotel Wellness Salt Wall", "飯店礦物鹽牆", null],
      ["Restaurant / Commercial Salt Installation", "餐廳與商業鹽岩裝置", null],
      ["Custom Salt Wall Design Service", "客製鹽牆設計", null],
      ["Salt Room Consultation", "鹽室規劃諮詢", null],
      ["MONTARA Professional Wellness Project", "MONTARA 專業礦物空間專案", null],
    ],
  ],
];

const familyImages: Record<string, string> = {
  food: "culinary.webp",
  bath: "bath.webp",
  massage: "massage.webp",
  cooking: "stone-white.webp",
  home: "candle.webp",
  professional: "stone-white.webp",
};

const mineralProducts: RawProduct[] = families.flatMap(([category, prefix, items], group) =>
  items.map(([en, zh, price], i) => {
    const isGift = /Gift|Box|禮/.test(en + " " + zh);
    const image = isGift ? "gift.webp" : familyImages[category];
    return {
      id: group * 10 + i + 1,
      category,
      sku: `MON-${prefix}-${String(i + 1).padStart(2, "0")}`,
      en,
      zh,
      price,
      image,
      asset: image.replace(".webp", ""),
      gift: isGift,
      keywords:
        category === "food"
          ? "pink salt cooking seasoning 食用鹽 粉紅鹽"
          : category === "bath"
            ? "bath soak scrub foot 沐浴 浴鹽 足浴"
            : category === "massage"
              ? "massage stone spa 按摩 鹽石"
              : category === "home"
                ? "home meditation candle gift 居家 靜心 禮物"
                : category === "cooking"
                  ? "bbq plate cooking grill 燒烤 料理 鹽板"
                  : "professional hotel salt wall business spa 飯店 鹽牆 批發",
      material: category === "professional" ? "Himalayan mineral salt / design service" : "Himalayan mineral salt",
      concept: true,
    };
  }),
);

// The eight bag names and product photos are taken from the user's existing Montara
// storefront. Pricing, ratings, stock and specifications are intentionally not copied.
const bagItems: [string, string, string][] = [
  ["Classic Navy Canvas Tote", "經典海軍藍帆布托特包", "bag-classic-navy"],
  ["Rose Noire Crossbody Tote", "玫瑰黑斜背托特包", "bag-rose-noire"],
  ["Bird Nerd Canvas Tote", "鳥語帆布托特包", "bag-bird-nerd"],
  ["Poppy Field Jute Tote", "罌粟花田黃麻托特包", "bag-poppy-field"],
  ["Wildflower Script Jute Tote", "野花字樣黃麻托特包", "bag-wildflower-script"],
  ["Grow in Grace Jute Tote", "優雅成長黃麻托特包", "bag-grow-in-grace"],
  ["Carnation Bouquet Jute Tote", "康乃馨花束黃麻托特包", "bag-carnation-bouquet"],
  ["Butterfly Garden Jute Tote + Pouch", "蝶舞花園黃麻托特包與收納袋", "bag-butterfly-garden"],
];

const bagProducts: RawProduct[] = bagItems.map(([en, zh, asset], i) => ({
  id: 61 + i,
  category: "bags",
  sku: `MON-BAG-${String(i + 1).padStart(2, "0")}`,
  en,
  zh,
  price: null,
  asset,
  image: asset + ".webp",
  format: /Crossbody/.test(en) ? "Crossbody tote" : /Pouch/.test(en) ? "Tote + pouch" : "Tote bag",
  keywords: "ladies bags tote canvas jute handbag accessory 女士包袋 帆布 黃麻 托特包",
  material: "Material and care details pending approval",
  concept: false,
  gift: false,
  imageStatus: "reference",
}));

const pantryProducts: RawProduct[] = [
  {
    id: 69,
    category: "shilajit",
    sku: "MON-SHJ-01",
    en: "MONTARA Shilajit Resin",
    zh: "MONTARA 喜來芝樹脂",
    asset: "shilajit-concept",
    format: "Resin concept",
    keywords: "shilajit resin 喜來芝 樹脂",
    material: "Product details pending approval",
    price: null,
    image: "shilajit-concept.webp",
    concept: true,
    imageStatus: "concept",
    gift: false,
  },
  {
    id: 70,
    category: "honey",
    sku: "MON-HNY-01",
    en: "MONTARA Honey",
    zh: "MONTARA 蜂蜜",
    asset: "honey-concept",
    format: "Honey concept",
    keywords: "honey 蜂蜜",
    material: "Product details pending approval",
    price: null,
    image: "honey-concept.webp",
    concept: true,
    imageStatus: "concept",
    gift: false,
  },
];

export const rawProducts: RawProduct[] = [...mineralProducts, ...bagProducts, ...pantryProducts];

export const featuredIds = [23, 33, 11, 46];

export const ritualProducts: Record<string, number[]> = {
  relax: [23, 33, 41],
  bath: [21, 24, 33],
  massage: [33, 37, 41],
  home: [46, 41, 45],
  cooking: [5, 11, 8],
  bbq: [17, 18, 8],
  gift: [30, 39, 50],
  meditation: [45, 41, 44],
  spa: [35, 40, 54],
  hotel: [46, 56, 60],
  restaurant: [10, 11, 57],
};

export const showcase = [
  { id: 5, asset: "culinary", title: "Pure origin", zh: "純粹礦味", sub: "FOOD & CULINARY", tint: "177,143,100" },
  { id: 23, asset: "bath", title: "Mineral bath", zh: "沐浴時光", sub: "BATH & BODY", tint: "203,147,144" },
  { id: 33, asset: "massage", title: "Quiet touch", zh: "靜謐觸感", sub: "MASSAGE & SPA", tint: "201,194,181" },
  { id: 41, asset: "candle", title: "Inner glow", zh: "溫潤之光", sub: "HOME WELLNESS", tint: "204,159,105" },
  { id: 50, asset: "gift", title: "The ritual box", zh: "典藏儀式", sub: "THE GIFT EDIT", tint: "172,125,142" },
];

export const descriptions: Record<string, { en: string; zh: string }> = {
  food: {
    en: "A simple ingredient. A more considered table. Explore naturally pink Himalayan mineral salt for seasoning and everyday cooking.",
    zh: "從一抹天然粉紅開始，為日常餐桌增添細緻風味。探索喜馬拉雅礦鹽的純粹之美。",
  },
  bath: {
    en: "A quieter ending to the day. Himalayan mineral salt, a warm bath, and a little time that belongs entirely to you.",
    zh: "讓一天，在溫柔的沐浴中慢下來。天然喜馬拉雅礦物，為自己留一段專屬時光。",
  },
  massage: {
    en: "A study in touch. Smooth mineral forms bring the natural character of Himalayan salt into your personal massage ritual.",
    zh: "以觸感，重新認識自然。溫潤的礦石形態，為日常按摩儀式帶來細緻體驗。",
  },
  home: {
    en: "Natural texture. Gentle light. Mineral objects that invite a slower rhythm into the spaces you live in.",
    zh: "自然的肌理，柔和的光。讓天然礦物的美，為居家空間帶來從容的節奏。",
  },
  cooking: {
    en: "From preparation to presentation, explore a different expression of Himalayan mineral at the table.",
    zh: "從料理到盛盤，以喜馬拉雅礦物，探索餐桌上的另一種可能。",
  },
  professional: {
    en: "Mineral experiences for hospitality, wellness spaces and private-label collections. Begin a conversation about your project.",
    zh: "為飯店、SPA、礦物空間與品牌客製，探索專屬的礦物體驗。從你的計畫開始對話。",
  },
  bags: {
    en: "Original Montara bag designs from the existing collection. Explore canvas, crossbody and jute tote styles for everyday carry.",
    zh: "探索 MONTARA 現有包袋系列，從帆布、斜背到黃麻托特包，找到適合日常攜帶的款式。",
  },
  shilajit: {
    en: "A Shilajit resin collection concept. Final origin, composition, testing, directions and packaging await merchant approval.",
    zh: "喜來芝樹脂系列概念。實際產地、成分、檢驗、使用方式與包裝，將以品牌核准資訊為準。",
  },
  honey: {
    en: "A honey collection concept. Floral source, origin, size and product details will be confirmed with approved merchant information.",
    zh: "蜂蜜系列概念。蜜源、產地、容量與產品資訊，將以品牌核准資料為準。",
  },
};
