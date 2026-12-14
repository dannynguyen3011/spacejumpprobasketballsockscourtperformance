export type Category = 'crew' | 'mid-crew' | 'compression';
export type Size = 'M' | 'L';

export interface Colorway {
  name: string;
  /** Màu thân tất */
  base: string;
  /** Màu sọc / logo */
  accent: string;
  /** Màu vùng đệm gót & mũi */
  cushion: string;
}

export interface Product {
  id: string;
  name: string;
  edition: string;
  category: Category;
  price: number;
  compareAt?: number;
  badge: string;
  cushion: string;
  height: string;
  heightCm: number;
  material: string;
  description: string;
  rating: number;
  reviews: number;
  colors: Colorway[];
}

export interface Combo {
  id: string;
  name: string;
  tag: string;
  pairs: number;
  price: number;
  compareAt: number;
  description: string;
  includes: string[];
  gift: string;
  sizeOptions: string[];
  featured?: boolean;
  preview: Colorway[];
}

export const CATEGORY_LABEL: Record<Category, string> = {
  crew: 'Cổ cao (Crew)',
  'mid-crew': 'Cổ trung (Mid-Crew)',
  compression: 'Ép cơ (Compression)',
};

export const SIZE_LABEL: Record<Size, string> = {
  M: 'M · EU 38–41',
  L: 'L · EU 42–45',
};

const c = (name: string, base: string, accent: string, cushion: string): Colorway => ({ name, base, accent, cushion });

export const PRODUCTS: Product[] = [
  {
    id: 'pro-crew-dunk',
    name: 'Pro Crew',
    edition: 'Dunk Edition',
    category: 'crew',
    price: 149_000,
    badge: 'Bán chạy #1',
    cushion: 'Đệm gót & mũi 4mm mật độ kép',
    height: 'Cổ cao 21 cm · Khóa cổ chân 360°',
    heightCm: 21,
    material: '68% CoolMax® Polyester · 22% Combed Cotton · 7% Nylon · 3% Spandex',
    description: 'Dòng chủ lực: đệm 4mm chống sốc khi tiếp đất, đai nén cổ chân giữ ổn định khi tranh chấp dưới rổ.',
    rating: 4.9,
    reviews: 1284,
    colors: [
      c('Trắng sọc đen', '#F4F6F8', '#0F1115', '#D9DEE5'),
      c('Đen Carbon', '#16181D', '#FF4D00', '#2A2E36'),
      c('Cam sân đấu', '#FF4D00', '#0F1115', '#D63F00'),
      c('Đỏ Crimson', '#C81E1E', '#F4F6F8', '#9F1717'),
    ],
  },
  {
    id: 'elite-mid-crossover',
    name: 'Elite Mid-Crew',
    edition: 'Crossover',
    category: 'mid-crew',
    price: 139_000,
    badge: 'Dành cho Guard',
    cushion: 'Đệm phản hồi nhanh 3.2mm',
    height: 'Cổ trung 15 cm · Hợp giày low-top',
    heightCm: 15,
    material: '70% CoolMax® · 20% Nylon chống mài mòn · 10% Elastane',
    description: 'Cổ trung 15cm, nhẹ và linh hoạt cho PG/SG cần tốc độ đổi hướng và cảm giác bóng.',
    rating: 4.8,
    reviews: 742,
    colors: [
      c('Trắng tinh', '#FFFFFF', '#1D4ED8', '#E3E7EE'),
      c('Đen xám', '#27272A', '#D9F99D', '#3A3A3F'),
      c('Xanh Cobalt', '#1D4ED8', '#FFFFFF', '#1A3FB0'),
      c('Vàng Volt', '#C7F36B', '#0F1115', '#A9D84A'),
    ],
  },
  {
    id: 'aero-mesh-4q',
    name: 'Aero-Mesh',
    edition: '4th Quarter',
    category: 'mid-crew',
    price: 159_000,
    badge: 'Siêu thoáng khí',
    cushion: 'Đệm vùng chịu lực + lưới Aero-Mesh',
    height: 'Cổ trung 16 cm · Sợi Ion bạc',
    heightCm: 16,
    material: '74% CoolMax® Aero-Mesh · 18% Silver-Ion Nylon · 8% Spandex',
    description: 'Lưới thoáng khí mật độ cao dọc mu bàn chân giữ chân khô ráo đến tận hiệp phụ.',
    rating: 4.8,
    reviews: 515,
    colors: [
      c('Trắng bạc', '#E8ECF1', '#64748B', '#CBD3DD'),
      c('Đen tuyền', '#0F1115', '#94A3B8', '#22262E'),
      c('Xanh Navy', '#1E3A8A', '#D9F99D', '#172E6E'),
    ],
  },
  {
    id: 'ankle-lock-rim',
    name: 'Ankle-Lock',
    edition: 'Rim Protector',
    category: 'compression',
    price: 179_000,
    badge: 'Đai Figure-8',
    cushion: 'Đệm Max-Impact 4.5mm + đai Figure-8',
    height: 'Cổ cao 22 cm · Ép cơ phân vùng',
    heightCm: 22,
    material: '62% Compression Nylon · 28% CoolMax® · 10% Elastane',
    description: 'Cấu trúc dệt hình số 8 mô phỏng băng quấn cổ chân, tối ưu độ ổn định cho Center & Forward.',
    rating: 4.9,
    reviews: 638,
    colors: [
      c('Đen cam', '#16181D', '#FF4D00', '#FF4D00'),
      c('Trắng đỏ', '#F4F6F8', '#DC2626', '#DC2626'),
      c('Xám Titan', '#475569', '#E2E8F0', '#334155'),
    ],
  },
  {
    id: 'grip-sole-breaker',
    name: 'Grip-Sole',
    edition: 'Ankle Breaker',
    category: 'compression',
    price: 169_000,
    badge: 'Hạt chống trượt',
    cushion: 'Đệm 3.5mm + 42 hạt silicone',
    height: 'Cổ cao 20 cm · Bám lót giày',
    heightCm: 20,
    material: '65% CoolMax® · 25% Nylon · 10% Spandex + hạt silicone',
    description: '42 hạt silicone dưới lòng bàn chân khóa chân với lót giày, không trượt khi step-back.',
    rating: 4.7,
    reviews: 466,
    colors: [
      c('Đen Carbon', '#16181D', '#D9F99D', '#2A2E36'),
      c('Trắng sọc cam', '#F4F6F8', '#FF6B2B', '#FF6B2B'),
      c('Xanh rêu', '#1E3A2F', '#D9F99D', '#152A22'),
    ],
  },
  {
    id: 'streetball-blacktop',
    name: 'Streetball Crew',
    edition: 'Blacktop',
    category: 'crew',
    price: 145_000,
    compareAt: 165_000,
    badge: 'Bền sân ngoài trời',
    cushion: 'Đệm Full-Terry 4mm chống mài mòn',
    height: 'Cổ cao 21 cm · Sợi Cordura® gia cường',
    heightCm: 21,
    material: '60% Combed Cotton · 25% Cordura® Nylon · 12% CoolMax® · 3% Lycra',
    description: 'Làm riêng cho sân xi măng: gót và mũi gia cường Cordura® chống rách sau nhiều mùa cày sân.',
    rating: 4.8,
    reviews: 903,
    colors: [
      c('Xám bê tông', '#6B7686', '#FF4D00', '#556070'),
      c('Đen cam', '#16181D', '#FF4D00', '#FF4D00'),
      c('Trắng ngà', '#F5F5F0', '#0F1115', '#E2E1D8'),
    ],
  },
];

export const COMBOS: Combo[] = [
  {
    id: 'combo-starter',
    name: 'Starter Pack',
    tag: '3 đôi Pro Crew',
    pairs: 3,
    price: 399_000,
    compareAt: 447_000,
    description: '3 đôi Pro Crew “Dunk Edition” phối màu cơ bản: Trắng, Đen Carbon, Cam sân đấu.',
    includes: ['3× Pro Crew đệm 4mm (Trắng / Đen / Cam)'],
    gift: 'Tặng túi zip chống ẩm',
    sizeOptions: ['M · EU 38–41', 'L · EU 42–45'],
    preview: [PRODUCTS[0].colors[0], PRODUCTS[0].colors[1], PRODUCTS[0].colors[2]],
  },
  {
    id: 'combo-allstar',
    name: 'All-Star Pack',
    tag: '5 đôi mix dòng',
    pairs: 5,
    price: 629_000,
    compareAt: 745_000,
    description: '2 Pro Crew + 2 Elite Mid-Crew + 1 Grip-Sole — đủ cho cả tập luyện lẫn thi đấu.',
    includes: ['5 phối màu bán chạy nhất', 'Miễn phí vận chuyển'],
    gift: 'Tặng băng cổ tay SPACE JUMP',
    sizeOptions: ['M · EU 38–41', 'L · EU 42–45'],
    featured: true,
    preview: [PRODUCTS[0].colors[2], PRODUCTS[1].colors[2], PRODUCTS[4].colors[0]],
  },
  {
    id: 'combo-team',
    name: 'Team Roster Pack',
    tag: '10 đôi cho CLB',
    pairs: 10,
    price: 1_190_000,
    compareAt: 1_490_000,
    description: 'Đồng phục tất thi đấu cho đội phong trào, CLB trường học và giải đấu.',
    includes: ['10× Pro Crew — chỉ 119.000đ/đôi'],
    gift: 'Chia size theo danh sách đội',
    sizeOptions: ['Mix 5M + 5L', 'Ghi chú khi đặt'],
    preview: [PRODUCTS[1].colors[2], PRODUCTS[0].colors[0], PRODUCTS[1].colors[2]],
  },
];

export const REVIEWS = [
  {
    initials: 'ĐK',
    name: 'Đăng Khoa',
    meta: 'Point Guard · Size L',
    product: 'Grip-Sole',
    text: 'Mình hay step-back và crossover nên rất sợ trượt chân trong giày. Hạt silicone bám chắc, đá 3 tiếng sân ngoài trời vẫn khô.',
  },
  {
    initials: 'HM',
    name: 'Hoàng Minh',
    meta: 'Power Forward · Size L',
    product: 'Pro Crew',
    text: 'Đệm gót 4mm khác biệt rõ khi tranh rebound. Tiếp đất êm, cổ tất ôm chắc nên đi giày cổ cao rất tự tin.',
  },
  {
    initials: 'TQ',
    name: 'Trần Quang',
    meta: 'Đội trưởng CLB · Size M & L',
    product: 'Team Roster Pack',
    text: 'Đội đặt gói 10 đôi cho mùa giải. Giao nhanh, đóng gói từng đôi, giặt máy liên tục vẫn giữ độ đàn hồi.',
  },
];

export const FREE_SHIP_THRESHOLD = 300_000;
export const SHIPPING_FEE = 30_000;

export interface Promo {
  code: string;
  type: 'fixed' | 'percent';
  value: number;
  label: string;
  minSubtotal?: number;
  maxDiscount?: number;
}

export const PROMOS: Promo[] = [
  { code: 'SPACEJUMP20', type: 'fixed', value: 20_000, label: 'Giảm 20.000đ', minSubtotal: 149_000 },
  { code: 'BALLER10', type: 'percent', value: 10, label: 'Giảm 10% (tối đa 100.000đ)', maxDiscount: 100_000 },
];
