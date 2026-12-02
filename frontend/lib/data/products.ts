import { rawProducts, descriptions, showcase as rawShowcase, type RawProduct } from "./catalog";

export interface Product extends RawProduct {
  slug: string;
  weight: number | null;
  kind: "professional" | "accessory" | "set" | "body" | "plate" | "stone" | "object";
  approved: boolean;
  dimensions: null;
  professional: boolean;
}

export interface Collection {
  id: string;
  en: string;
  zh: string;
  ja: string;
  ko: string;
  verb: string;
  image: string;
  object: string;
  ids: number[];
  lead: { en: string; zh: string };
}

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

function assetFor(p: RawProduct): string {
  if (p.asset && p.id > 60) return p.asset;
  if (p.category === "professional") return p.id === 51 ? "bricks" : p.id === 52 ? "wall-panel" : "spa-architecture";
  if (p.category === "cooking") return p.id >= 17 ? "bbq-set" : "cooking";
  if (p.id === 5) return "culinary";
  if (p.category === "food") return "food";
  if (p.id === 27) return "body-polish";
  if (p.id === 25) return "foot-ritual";
  if ([34, 35, 36, 37, 38, 45, 47, 48].includes(p.id)) return "spa-stone-set";
  if ([28, 29].includes(p.id)) return "soap";
  if ([30, 39, 46, 49, 50].includes(p.id)) return "ivory-gift";
  if (p.category === "bath") return "bath";
  if (p.category === "massage" || [44, 45, 47, 48].includes(p.id)) return "massage";
  if (p.id === 42) return "bowl";
  if (p.id === 43) return "mineral-macro";
  return "ivory-candle";
}

const giftIds = [9, 20, 30, 39, 46, 49, 50];

// Approved retail pricing doesn't exist yet (the brief is explicit that it
// "awaits launch"), so these are placeholder NT$ guesses — a single spot to
// edit once real prices are approved. Professional/custom-project items
// stay null; those are quote-based, not a shelf price.
function guessPrice(kind: Product["kind"], weight: number | null, gift: boolean, format?: string): number | null {
  if (kind === "professional") return null;
  if (gift) return 1680;
  if (kind === "set") return 980;
  if (kind === "accessory") {
    if (format === "Crossbody tote") return 880;
    if (format === "Tote + pouch") return 820;
    return 680;
  }
  if (kind === "plate") return 580;
  if (kind === "stone") return 420;
  if (kind === "body") return 320;
  if (weight) {
    if (weight <= 200) return 180;
    if (weight <= 500) return 280;
    return 420;
  }
  return 260;
}

export const products: Product[] = rawProducts.map((p) => {
  const match = p.en.match(/(\d+(?:\.\d+)?)\s*(kg|g)\b/i);
  const weight = match ? Number(match[1]) * (match[2].toLowerCase() === "kg" ? 1000 : 1) : null;
  const kind: Product["kind"] =
    p.category === "professional"
      ? "professional"
      : p.category === "bags"
        ? "accessory"
        : /Set|Kit|Box|Collection|System/.test(p.en)
          ? "set"
          : /Soap|Bar|Polish|Scrub/.test(p.en)
            ? "body"
            : /Plate|Block|Board/.test(p.en)
              ? "plate"
              : /Stone|Egg|Pair/.test(p.en)
                ? "stone"
                : "object";
  const format = p.format || match?.[0] || undefined;
  const gift = giftIds.includes(p.id);
  const price =
    p.id === 69
      ? 980 // Shilajit resin — premium wellness positioning
      : p.id === 70
        ? 680 // Honey
        : guessPrice(kind, weight, gift, format);
  return {
    ...p,
    price,
    slug: slugify(p.en),
    asset: assetFor(p),
    weight,
    kind,
    approved: false,
    dimensions: null,
    format,
    gift,
    professional: p.category === "professional" || /Professional/.test(p.en),
  };
});

export const collections: Collection[] = [
  {
    id: "food",
    en: "Food & Culinary",
    zh: "食尚礦味",
    ja: "フード＆キュリナリー",
    ko: "푸드 & 컬리너리",
    verb: "Savour",
    image: "culinary-scene",
    object: "food",
    ids: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    lead: { en: "A considered table begins with a simple element.", zh: "一抹天然礦味，開啟細緻餐桌。" },
  },
  {
    id: "bath",
    en: "Bath & Body",
    zh: "沐浴與身體",
    ja: "バス＆ボディ",
    ko: "배스 & 바디",
    verb: "Renew",
    image: "spa-architecture",
    object: "bath",
    ids: [21, 22, 23, 24, 25, 26, 27, 28, 29, 30],
    lead: { en: "A little time that belongs entirely to you.", zh: "留一段時光，專屬自己。" },
  },
  {
    id: "massage",
    en: "Massage & SPA",
    zh: "按摩與 SPA",
    ja: "マッサージ＆スパ",
    ko: "마사지 & 스파",
    verb: "Restore",
    image: "mineral-macro",
    object: "massage",
    ids: [31, 32, 33, 34, 35, 36, 37, 38, 39, 40],
    lead: { en: "Natural forms. A more thoughtful touch.", zh: "自然形態，細緻觸感。" },
  },
  {
    id: "home",
    en: "Home & Décor",
    zh: "居家與擺飾",
    ja: "ホームウェルネス",
    ko: "홈 웰니스",
    verb: "Dwell",
    image: "spa-architecture",
    object: "candle",
    ids: [41, 42, 43, 44, 45, 46, 47, 48, 49, 50],
    lead: { en: "Objects that invite a slower rhythm home.", zh: "讓天然礦物，為居家留一點從容。" },
  },
  {
    id: "cooking",
    en: "Cooking & BBQ",
    zh: "料理與燒烤",
    ja: "クッキング＆BBQ",
    ko: "쿠킹 & 바비큐",
    verb: "Create",
    image: "culinary-scene",
    object: "cooking",
    ids: [11, 12, 13, 14, 15, 16, 17, 18, 19, 20],
    lead: { en: "Another expression of mineral at the table.", zh: "以礦物，探索餐桌上的另一種可能。" },
  },
  {
    id: "shilajit",
    en: "Shilajit",
    zh: "喜來芝",
    ja: "シラジット",
    ko: "실라짓",
    verb: "Discover",
    image: "shilajit-concept",
    object: "shilajit",
    ids: [69],
    lead: { en: "Explore the new Shilajit collection concept.", zh: "探索喜來芝系列概念。" },
  },
  {
    id: "honey",
    en: "Honey",
    zh: "蜂蜜",
    ja: "ハニー",
    ko: "허니",
    verb: "Taste",
    image: "honey-concept",
    object: "honey",
    ids: [70],
    lead: { en: "Explore the new honey collection concept.", zh: "探索蜂蜜系列概念。" },
  },
  {
    id: "bags",
    en: "Ladies Bags",
    zh: "女士包袋",
    ja: "レディースバッグ",
    ko: "여성용 가방",
    verb: "Carry",
    image: "bag-rose-noire",
    object: "bags",
    ids: [61, 62, 63, 64, 65, 66, 67, 68],
    lead: {
      en: "Canvas, crossbody and jute bags from Montara's existing range.",
      zh: "探索 MONTARA 現有的帆布、斜背與黃麻托特包。",
    },
  },
  {
    id: "gift",
    en: "The Gift Edit",
    zh: "精選禮遇",
    ja: "ギフトセレクション",
    ko: "기프트 셀렉션",
    verb: "Give",
    image: "gift",
    object: "gift",
    ids: [9, 20, 30, 39, 46, 49, 50],
    lead: { en: "A ritual, thoughtfully shared.", zh: "將日常的美好，贈予在乎的人。" },
  },
  {
    id: "professional",
    en: "Professional",
    zh: "專業系列",
    ja: "プロフェッショナル",
    ko: "프로페셔널",
    verb: "Imagine",
    image: "spa-architecture",
    object: "bricks",
    ids: [51, 52, 53, 54, 55, 56, 57, 58, 59, 60],
    lead: { en: "Mineral experiences, on an architectural scale.", zh: "讓礦物美學，延伸至空間。" },
  },
].sort((a, b) => {
  const order = ["bath", "massage", "home", "food", "cooking", "shilajit", "honey", "bags", "gift", "professional"];
  return order.indexOf(a.id) - order.indexOf(b.id);
});

export const showcase = rawShowcase;
export const featured = [27, 34, 42, 11, 50, 5];

export const findProduct = (id: number | string | null | undefined): Product | undefined =>
  products.find((p) => p.id === Number(id) || p.slug === id);

export const productPath = (p: Product) => "/product/" + p.slug;
export const collectionFor = (id: string | null | undefined) => collections.find((c) => c.id === id);
export const collectionPath = (id: string) => (id === "all" ? "/shop" : "/collections/" + id);
export const collectionProducts = (id: string): Product[] =>
  id === "all" ? products : id === "gift" ? products.filter((p) => p.gift) : products.filter((p) => p.category === id);
export const collectionDescription = descriptions;

export const intentions = [
  { id: "relax", zh: "放慢步調", en: "Relaxation", ja: "リラックス", ko: "휴식", icon: "moon", category: "home", ids: [41, 33, 23] },
  { id: "bath", zh: "沐浴時光", en: "Bath ritual", ja: "バスリチュアル", ko: "목욕 리추얼", icon: "water", category: "bath", ids: [23, 24, 28] },
  { id: "massage", zh: "溫柔觸感", en: "Massage", ja: "マッサージ", ko: "마사지", icon: "hand", category: "massage", ids: [33, 32, 37] },
  { id: "home", zh: "居家 SPA", en: "Home spa", ja: "ホームスパ", ko: "홈 스파", icon: "home", category: "home", ids: [46, 41, 45] },
  { id: "cooking", zh: "細緻餐桌", en: "Cooking", ja: "料理", ko: "요리", icon: "plate", category: "cooking", ids: [11, 5, 8] },
  { id: "bbq", zh: "戶外燒烤", en: "BBQ", ja: "バーベキュー", ko: "바비큐", icon: "sun", category: "cooking", ids: [13, 17, 18] },
  { id: "gift", zh: "用心禮遇", en: "Gifting", ja: "ギフト", ko: "선물", icon: "gift", category: "gift", ids: [30, 39, 50] },
  { id: "meditation", zh: "靜心片刻", en: "Meditation", ja: "瞑想", ko: "명상", icon: "circle", category: "home", ids: [45, 41, 44] },
  { id: "spa", zh: "專業 SPA", en: "Professional spa", ja: "プロ向けスパ", ko: "전문 스파", icon: "spark", category: "professional", ids: [35, 40, 54] },
  { id: "hotel", zh: "飯店與度假村", en: "Hotel / resort", ja: "ホテル・リゾート", ko: "호텔 / 리조트", icon: "building", category: "professional", ids: [46, 56, 60] },
  { id: "restaurant", zh: "餐飲體驗", en: "Restaurant", ja: "レストラン", ko: "레스토랑", icon: "plate", category: "professional", ids: [10, 11, 57] },
];

export const sectors = [
  {
    id: "spa-hotel",
    en: "SPA & hospitality",
    zh: "SPA 與飯店",
    desc: { en: "Mineral objects and spatial concepts for guest experiences.", zh: "為賓客體驗，探索礦物物件與空間提案。" },
    ids: [35, 46, 54, 56],
  },
  {
    id: "culinary",
    en: "Restaurant & culinary",
    zh: "餐飲與料理",
    desc: { en: "Considered materials for the professional table.", zh: "為專業餐桌，選擇細緻的天然材質。" },
    ids: [10, 11, 18, 57],
  },
  {
    id: "retail",
    en: "Retail & wholesale",
    zh: "零售與批發",
    desc: { en: "Explore a mineral collection for your retail concept.", zh: "為你的零售理念，構思礦物系列。" },
    ids: [9, 30, 39, 50],
  },
  {
    id: "interiors",
    en: "Interiors & architecture",
    zh: "室內與建築",
    desc: { en: "A material conversation for your next space.", zh: "以礦物材質，開啟下一個空間計畫。" },
    ids: [51, 52, 58, 59],
  },
  {
    id: "oem",
    en: "OEM & private label",
    zh: "OEM 與品牌客製",
    desc: { en: "Develop a considered object and packaging direction.", zh: "共同構思物件與包裝的細緻方向。" },
    ids: [30, 39, 49, 60],
  },
  {
    id: "corporate",
    en: "Corporate gifting",
    zh: "企業禮贈",
    desc: { en: "Natural materials. A memorable gesture.", zh: "以天然材質，傳遞用心的禮遇。" },
    ids: [9, 30, 39, 50],
  },
];

export const care = {
  en: "Keep mineral objects dry and use each product only for its labelled purpose. Follow the product-specific care and use directions supplied at launch. Decorative, culinary and body-care objects are not interchangeable.",
  zh: "讓礦物物件保持乾燥，並僅依照各商品標示的用途使用。請遵循正式開店時提供的個別產品養護與使用說明。擺飾、食品與身體護理物件不應互相替代。",
  ja: "ミネラル製品は乾燥した場所に保管し、表示された用途でのみ使用してください。発売時に提供される各製品の使用・お手入れ方法をご確認ください。",
  ko: "미네랄 제품은 건조하게 보관하고 표시된 용도로만 사용하세요. 출시 시 제공되는 각 제품의 사용 및 관리 지침을 확인하세요.",
};

export const careByCategory: Record<string, { en: string; zh: string }> = {
  bags: {
    en: "Refer to the approved material label and care instructions for each bag. Avoid assuming every canvas, crossbody or jute design has identical cleaning requirements.",
    zh: "請依各款包袋正式材質標示與養護說明清潔；帆布、斜背與黃麻款式的保養方式可能不同。",
  },
  shilajit: {
    en: "Final ingredients, quality documentation, directions and suitability must be confirmed from the approved product label before use. No health effects are asserted in this preview.",
    zh: "使用前請以品牌核准的成分、品質文件、標示與使用說明為準。本預覽不宣稱任何健康功效。",
  },
  honey: {
    en: "Confirm the final ingredient label, origin, storage and food safety information from the approved packaging before use.",
    zh: "食用與保存方式請以最終核准的成分、產地、儲存與食品安全標示為準。",
  },
};

export const faq = [
  {
    q: { en: "What makes a mineral object individual?", zh: "每件礦物物件有何不同？" },
    a: {
      en: "Natural mineral varies in colour, grain and texture. The collection explores these variations across different intended uses. Preview imagery illustrates the material direction.",
      zh: "天然礦物的色澤、顆粒與肌理各有不同。系列以不同用途，探索這些自然差異。預覽影像呈現材質與設計方向。",
    },
  },
  {
    q: { en: "Can I use any salt object for cooking or bathing?", zh: "所有鹽岩物件都能用於料理或沐浴嗎？" },
    a: {
      en: "No. Use each item only for its labelled purpose. Food, body-care, massage and decorative products have distinct intended uses and require product-specific guidance.",
      zh: "請僅依照商品標示的用途使用。食品、身體護理、按摩與擺飾物件的用途不同，須遵循各自的使用說明。",
    },
  },
  {
    q: { en: "Can I place an order?", zh: "目前可以下單嗎？" },
    a: {
      en: "This is a private collection preview. Ordering is not open. Approved product specifications, prices, availability and delivery choices will accompany the live collection.",
      zh: "這是私人系列體驗預覽，尚未開放訂購。實際產品規格、售價、庫存與配送選項將於正式開店時公布。",
    },
  },
  {
    q: { en: "Where are my selections saved?", zh: "我的收藏儲存在哪裡？" },
    a: {
      en: "Saved objects, recently viewed items and named rituals stay in this browser. They are not orders and are not synchronized to a customer account.",
      zh: "收藏物件、最近瀏覽與命名儀式保留在這個瀏覽器中。它們並非訂單，也不會同步至顧客帳戶。",
    },
  },
  {
    q: { en: "How do professional projects begin?", zh: "專業合作如何開始？" },
    a: {
      en: "Explore the relevant collection, use the architectural light study if useful, and prepare a project brief. You can download or copy the draft; this preview does not send it.",
      zh: "探索相關系列，視需要使用空間光影研究，並整理專案需求。你可以下載或複製草稿；本預覽不會傳送需求。",
    },
  },
];
