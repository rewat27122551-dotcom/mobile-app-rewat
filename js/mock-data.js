/**
 * mock-data.js
 * ข้อมูลจำลอง (Mock Data) ตามดีไซน์โทนสีม่วงเข้ม ม่วงนีออน ขาว และฟ้าอ่อน (Anime Gaming Theme)
 * รักษาโครงสร้างข้อมูลและตัวแปรเดิมทั้งหมด 100%
 */

// ภาพประกอบแนวอนิเมะเกมมิ่ง (Anime Cyber Gamer Character Illustration)
const SVG_ANIME_GAMER_MASCOT =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" width="240" height="220" viewBox="0 0 240 220">
    <defs>
      <linearGradient id="neonBg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#7c1cff" stop-opacity="0.35"/>
        <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.25"/>
      </linearGradient>
      <linearGradient id="hairGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#c084fc"/>
        <stop offset="60%" stop-color="#6d28d9"/>
        <stop offset="100%" stop-color="#38bdf8"/>
      </linearGradient>
      <linearGradient id="visorGrad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#38bdf8"/>
        <stop offset="50%" stop-color="#e0f2fe"/>
        <stop offset="100%" stop-color="#c084fc"/>
      </linearGradient>
    </defs>
    <!-- วงแหวนนีออนไซเบอร์ด้านหลัง -->
    <circle cx="125" cy="115" r="82" fill="url(#neonBg)" stroke="#38bdf8" stroke-width="2" stroke-dasharray="10 6"/>
    <circle cx="125" cy="115" r="68" fill="none" stroke="#c084fc" stroke-width="1.5" opacity="0.7"/>
    <!-- เสื้อแจ็คเก็ตเกมเมอร์ไซเบอร์ -->
    <path d="M65 215 L82 158 L125 172 L168 158 L185 215 Z" fill="#1e1145" stroke="#38bdf8" stroke-width="2.5"/>
    <path d="M105 166 L125 210 L145 166" fill="none" stroke="#c084fc" stroke-width="3"/>
    <!-- ทรงผมอนิเมะด้านหลัง -->
    <path d="M68 115 C55 60, 95 28, 125 30 C155 28, 195 60, 182 115 C188 135, 175 158, 162 165 L88 165 C75 158, 62 135, 68 115 Z" fill="url(#hairGrad)"/>
    <!-- ใบหน้าอนิเมะ -->
    <path d="M88 92 C88 136, 104 156, 125 160 C146 156, 162 136, 162 92 Z" fill="#fde8e8"/>
    <!-- ดวงตาสไตล์อนิเมะสีฟ้าอ่อนเรืองแสง -->
    <ellipse cx="107" cy="116" rx="8" ry="10" fill="#1e1b4b"/>
    <ellipse cx="107" cy="114" rx="6" ry="7" fill="#38bdf8"/>
    <circle cx="104" cy="111" r="2.5" fill="#ffffff"/>
    <ellipse cx="143" cy="116" rx="8" ry="10" fill="#1e1b4b"/>
    <ellipse cx="143" cy="114" rx="6" ry="7" fill="#38bdf8"/>
    <circle cx="140" cy="111" r="2.5" fill="#ffffff"/>
    <!-- รอยยิ้มมั่นใจ -->
    <path d="M118 140 Q125 146 133 140" fill="none" stroke="#9333ea" stroke-width="2.2" stroke-linecap="round"/>
    <!-- ปอยผมหน้าม้าอนิเมะ -->
    <path d="M82 88 L96 112 L108 86 L125 114 L142 86 L154 110 L168 88 C158 55, 92 55, 82 88 Z" fill="url(#hairGrad)"/>
    <!-- แว่น Cyber Visor คาดหน้าผาก -->
    <rect x="82" y="68" width="86" height="20" rx="10" fill="url(#visorGrad)" stroke="#ffffff" stroke-width="1.5" opacity="0.92"/>
    <!-- หูฟังเกมมิ่งนีออนมีหูแมวไซเบอร์ -->
    <polygon points="75,65 92,32 106,55" fill="#1e1145" stroke="#38bdf8" stroke-width="2.5"/>
    <polygon points="82,58 92,40 100,54" fill="#c084fc"/>
    <polygon points="175,65 158,32 144,55" fill="#1e1145" stroke="#38bdf8" stroke-width="2.5"/>
    <polygon points="168,58 158,40 150,54" fill="#c084fc"/>
    <rect x="62" y="95" width="18" height="36" rx="9" fill="#1e1145" stroke="#38bdf8" stroke-width="2.5"/>
    <circle cx="71" cy="113" r="4" fill="#c084fc"/>
    <rect x="170" y="95" width="18" height="36" rx="9" fill="#1e1145" stroke="#38bdf8" stroke-width="2.5"/>
    <circle cx="179" cy="113" r="4" fill="#c084fc"/>
    <!-- ไมโครโฟนหูฟัง -->
    <path d="M72 128 Q85 150 112 146" fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="114" cy="146" r="3.5" fill="#38bdf8"/>
  </svg>
`);

// สร้างภาพ SVG จำลองสินค้า (หูฟังเกมมิ่งนีออน และ เมาส์เกมมิ่งสีขาวไฟ RGB)
const SVG_HEADPHONE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" width="320" height="260" viewBox="0 0 320 260">
    <defs>
      <radialGradient id="hpGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#c084fc" stop-opacity="0.35"/>
        <stop offset="100%" stop-color="#0f0722" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="neonArc" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#38bdf8"/>
        <stop offset="50%" stop-color="#a855f7"/>
        <stop offset="100%" stop-color="#ec4899"/>
      </linearGradient>
    </defs>
    <rect width="320" height="260" fill="#160c30" rx="20"/>
    <circle cx="160" cy="130" r="105" fill="url(#hpGlow)"/>
    <ellipse cx="160" cy="225" rx="58" ry="8" fill="#2e1963"/>
    <!-- โครงหูฟังพร้อมไฟ RGB -->
    <path d="M102 150 C96 60, 224 60, 218 150" fill="none" stroke="url(#neonArc)" stroke-width="18" stroke-linecap="round"/>
    <path d="M105 148 C100 65, 220 65, 215 148" fill="none" stroke="#1e1b4b" stroke-width="12" stroke-linecap="round"/>
    <!-- ฟองน้ำครอบหูซ้าย-ขวา + วงแหวนนีออน -->
    <ellipse cx="106" cy="162" rx="22" ry="34" transform="rotate(-10 106 162)" fill="#0f172a" stroke="#38bdf8" stroke-width="2.5"/>
    <ellipse cx="110" cy="162" rx="12" ry="22" transform="rotate(-10 110 162)" fill="#312e81"/>
    <ellipse cx="214" cy="162" rx="22" ry="34" transform="rotate(10 214 162)" fill="#0f172a" stroke="#c084fc" stroke-width="2.5"/>
    <ellipse cx="210" cy="162" rx="12" ry="22" transform="rotate(10 210 162)" fill="#312e81"/>
  </svg>
`);

const SVG_GAMING_MOUSE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" width="360" height="260" viewBox="0 0 360 260">
    <defs>
      <linearGradient id="bgGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#1e1145"/>
        <stop offset="100%" stop-color="#0f0722"/>
      </linearGradient>
      <linearGradient id="rgbGlow" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#38bdf8"/>
        <stop offset="50%" stop-color="#c084fc"/>
        <stop offset="100%" stop-color="#ec4899"/>
      </linearGradient>
    </defs>
    <rect width="360" height="260" fill="url(#bgGrad)" rx="22"/>
    <circle cx="180" cy="130" r="95" fill="#7c1cff" opacity="0.18"/>
    <!-- ตัวเมาส์เกมมิ่งสีขาว ทรงล้ำสมัยพร้อมเส้นไฟ RGB -->
    <g transform="translate(180, 132) rotate(-28) translate(-180, -132)">
      <ellipse cx="180" cy="138" rx="58" ry="88" fill="#38bdf8" opacity="0.35"/>
      <ellipse cx="180" cy="134" rx="54" ry="84" fill="#f8fafc" stroke="url(#rgbGlow)" stroke-width="4"/>
      <path d="M145 85 L180 110 L215 85" fill="none" stroke="#38bdf8" stroke-width="3"/>
      <path d="M132 135 L165 145 M228 135 L195 145" stroke="#a855f7" stroke-width="3" stroke-linecap="round"/>
      <rect x="174" y="68" width="12" height="28" rx="6" fill="#38bdf8" stroke="#0284c7" stroke-width="2"/>
      <circle cx="180" cy="175" r="14" fill="none" stroke="url(#rgbGlow)" stroke-width="3"/>
      <path d="M174 175 L180 167 L186 175 L180 183 Z" fill="#38bdf8"/>
    </g>
  </svg>
`);

const SVG_GAMING_MOUSE_ALT =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" width="360" height="260" viewBox="0 0 360 260">
    <rect width="360" height="260" fill="#1e1145" rx="22"/>
    <ellipse cx="180" cy="130" rx="52" ry="82" fill="#ffffff" stroke="#38bdf8" stroke-width="4"/>
    <rect x="174" y="65" width="12" height="26" rx="6" fill="#7c1cff"/>
    <path d="M140 120 Q180 140 220 120" fill="none" stroke="#c084fc" stroke-width="3"/>
    <circle cx="180" cy="170" r="12" fill="#e0f2fe" stroke="#38bdf8" stroke-width="3"/>
  </svg>
`);

const SVG_SMARTPHONE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" width="320" height="260" viewBox="0 0 320 260">
    <rect width="320" height="260" fill="#160c30" rx="20"/>
    <rect x="115" y="35" width="90" height="190" rx="16" fill="#0f172a" stroke="#38bdf8" stroke-width="3"/>
    <rect x="121" y="45" width="78" height="170" rx="10" fill="#311068"/>
    <circle cx="160" cy="125" r="28" fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-dasharray="6 4"/>
    <circle cx="160" cy="54" r="4" fill="#38bdf8"/>
  </svg>
`);

const SVG_SHIRT =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" width="320" height="260" viewBox="0 0 320 260">
    <rect width="320" height="260" fill="#160c30" rx="20"/>
    <path d="M115 65 L140 55 C150 68, 170 68, 180 55 L205 65 L225 100 L200 112 L192 92 L192 200 L128 200 L128 92 L120 112 L95 100 Z" fill="#7c1cff" stroke="#38bdf8" stroke-width="3"/>
    <polygon points="160,95 148,125 162,125 154,152 174,118 160,118" fill="#38bdf8"/>
  </svg>
`);

const CATEGORIES = [
  { id: "ALL", name: "ทั้งหมด", icon: "✨" },
  { id: "mobile", name: "มือถือ", icon: "📱" },
  { id: "headphone", name: "หูฟัง", icon: "🎧" },
  { id: "gaming", name: "เกมมิ่ง", icon: "🎮" },
  { id: "fashion", name: "เสื้อผ้า", icon: "👕" }
];

const MOCK_PRODUCTS = [
  {
    id: "PRD-001",
    sku: "HP-3590",
    name: "Smart Head Phone (หูฟังสมาร์ท ซาวเบส)",
    shortName: "Smart Head Phone\n(หูฟังสมาร์ท ซาวเบส)",
    category: "headphone",
    price: 3590,
    badge: "HOT • 7.1 RGB",
    stock: 42,
    rating: "4.8",
    reviews: 96,
    description: "หูฟังไร้สายพลังเบสแน่น ตัดเสียงรบกวนอัจฉริยะ แบตเตอรี่ใช้งานต่อเนื่อง 30 ชั่วโมง พร้อมไฟ Neon RGB",
    image: SVG_HEADPHONE,
    thumbs: [SVG_HEADPHONE, SVG_GAMING_MOUSE_ALT]
  },
  {
    id: "PRD-002",
    sku: "GM-G305",
    name: "EWEADN Gaming Mouse รุ่น G305 / Q13",
    shortName: "EWEADN Gaming\nMouse รุ่น G305 / Q13",
    category: "gaming",
    price: 290,
    badge: "PRO GAMING",
    stock: 85,
    rating: "4.9",
    reviews: 128,
    description: "เสียงคมชัด ไฟ RGB และความสบายสำหรับทุกแมตช์ รองรับการปรับ DPI ได้หลายระดับ เซ็นเซอร์ความแม่นยำสูง",
    image: SVG_GAMING_MOUSE,
    thumbs: [SVG_GAMING_MOUSE, SVG_GAMING_MOUSE_ALT]
  },
  {
    id: "PRD-003",
    sku: "MB-PRO15",
    name: "Smart Phone Purple Edition 5G",
    shortName: "Smart Phone\nPurple Edition 5G",
    category: "mobile",
    price: 12900,
    badge: "144Hz 5G",
    stock: 14,
    rating: "4.9",
    reviews: 64,
    description: "สมาร์ตโฟนเกมมิ่งหน้าจอ AMOLED 144Hz ชิปเซ็ตความเร็วสูงพร้อมระบบระบายความร้อน ดีไซน์สีม่วงเมทัลลิก",
    image: SVG_SMARTPHONE,
    thumbs: [SVG_SMARTPHONE]
  },
  {
    id: "PRD-004",
    sku: "FS-TEE01",
    name: "เสื้อยืด Oversize Violet Cyber",
    shortName: "เสื้อยืด Oversize\nViolet Cyber",
    category: "fashion",
    price: 490,
    badge: "LIMITED",
    stock: 35,
    rating: "4.7",
    reviews: 52,
    description: "เสื้อยืดคอตตอนแท้ 100% ทรงโอเวอร์ไซส์ ลายสายฟ้าไซเบอร์เรืองแสง ใส่สบายระบายอากาศดี",
    image: SVG_SHIRT,
    thumbs: [SVG_SHIRT]
  }
];

// รายการแจ้งเตือนจำลองสำหรับปุ่มกระดิ่งแจ้งเตือน (Notification Bell)
const MOCK_NOTIFICATIONS = [
  {
    id: "NTF-1",
    title: "คำสั่งซื้อ #ORD-00124 กำลังจัดส่ง",
    desc: "พัสดุหมายเลข TH-9920-7741 ออกจากศูนย์คัดแยกแล้ว",
    time: "5 นาทีที่แล้ว",
    unread: true
  },
  {
    id: "NTF-2",
    title: "โปรโมชัน Anime Gaming Week!",
    desc: "รับส่วนลดพิเศษทันที ฿100 บาท เมื่อช้อปครบ ฿1,000 บาท",
    time: "1 ชั่วโมงที่แล้ว",
    unread: true
  },
  {
    id: "NTF-3",
    title: "คำสั่งซื้อใหม่ #ORD-00123 รอตรวจสอบ",
    desc: "คุณสมหญิง สายช้อป แนบหลักฐานการโอนเงินแล้ว",
    time: "2 ชั่วโมงที่แล้ว",
    unread: false
  }
];

function createMockSlipSvg(orderId, amount, dateText, payerName) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="360" height="460" viewBox="0 0 360 460">
      <rect width="360" height="460" fill="#faf5ff" rx="18" stroke="#c084fc" stroke-width="2"/>
      <rect x="0" y="0" width="360" height="78" fill="#7c1cff" rx="18"/>
      <text x="180" y="36" font-family="sans-serif" font-size="17" font-weight="bold" fill="#ffffff" text-anchor="middle">ตัวอย่างสลิปโอนเงิน (จำลอง)</text>
      <text x="180" y="58" font-family="sans-serif" font-size="13" fill="#e9d5ff" text-anchor="middle">โอนเงินสำเร็จ • ${dateText}</text>

      <circle cx="180" cy="118" r="24" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>
      <path d="M170 118 L177 125 L192 110" stroke="#16a34a" stroke-width="3.5" fill="none" stroke-linecap="round"/>

      <text x="36" y="175" font-family="sans-serif" font-size="13" fill="#6b7280">รหัสคำสั่งซื้อ</text>
      <text x="324" y="175" font-family="sans-serif" font-size="14" font-weight="bold" fill="#1f2937" text-anchor="end">#${orderId}</text>
      <line x1="36" y1="190" x2="324" y2="190" stroke="#e9d5ff"/>

      <text x="36" y="220" font-family="sans-serif" font-size="13" fill="#6b7280">ชื่อผู้โอน</text>
      <text x="324" y="220" font-family="sans-serif" font-size="14" font-weight="bold" fill="#1f2937" text-anchor="end">${payerName}</text>
      <line x1="36" y1="235" x2="324" y2="235" stroke="#e9d5ff"/>

      <text x="36" y="265" font-family="sans-serif" font-size="13" fill="#6b7280">บัญชีร้านค้า</text>
      <text x="324" y="265" font-family="sans-serif" font-size="14" font-weight="bold" fill="#1f2937" text-anchor="end">THAN ANIME GAMING STORE</text>
      <line x1="36" y1="280" x2="324" y2="280" stroke="#e9d5ff"/>

      <text x="36" y="322" font-family="sans-serif" font-size="15" font-weight="bold" fill="#374151">ยอดโอนสุทธิ</text>
      <text x="324" y="322" font-family="sans-serif" font-size="22" font-weight="bold" fill="#7c1cff" text-anchor="end">฿${amount.toLocaleString()} บาท</text>

      <rect x="36" y="360" width="288" height="68" rx="10" fill="#f3e8ff" stroke="#a855f7" stroke-dasharray="4 4"/>
      <text x="180" y="390" font-family="sans-serif" font-size="12" font-weight="bold" fill="#6b21a8" text-anchor="middle">หลักฐานการชำระเงินจำลอง (Mock Slip)</text>
      <text x="180" y="410" font-family="sans-serif" font-size="11" fill="#7e22ce" text-anchor="middle">แตะปุ่มปิดเพื่อกลับสู่หน้าจัดการคำสั่งซื้อ</text>
    </svg>
  `;
  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
}

// สถานะทั้ง 4 ขั้นตอนหลักตามภาพต้นฉบับ + ยกเลิก
const ORDER_STATUS_FLOW = [
  { key: "Pending", label: "รอตรวจสอบ", customerStepLabel: "รอดำเนินการ", subtitle: "รอตรวจสอบการชำระเงิน" },
  { key: "Confirmed", label: "ยืนยันแล้ว", customerStepLabel: "ยืนยันแล้ว", subtitle: "ยืนยันคำสั่งซื้อและกำลังเตรียมพัสดุ" },
  { key: "Shipped", label: "จัดส่งแล้ว", customerStepLabel: "จัดส่งแล้ว", subtitle: "กำลังเดินทาง" },
  { key: "Delivered", label: "จัดส่งสำเร็จ", customerStepLabel: "จัดส่งสำเร็จ", subtitle: "จัดส่งถึงปลายทางเรียบร้อยแล้ว" },
  { key: "Cancelled", label: "ปฏิเสธ / ยกเลิก", customerStepLabel: "ยกเลิก", subtitle: "คำสั่งซื้อถูกปฏิเสธหรือยกเลิก" }
];

// ข้อมูลยอดขายรายสัปดาห์สำหรับกราฟแท่งในหน้า ภาพรวมร้านค้า
const WEEKLY_SALES_MOCK = [
  { day: "จ.", value: 42, amount: "฿4,200", highlight: false },
  { day: "อ.", value: 28, amount: "฿2,800", highlight: false },
  { day: "พ.", value: 48, amount: "฿4,800", highlight: false },
  { day: "พฤ.", value: 40, amount: "฿4,000", highlight: false },
  { day: "ศ.", value: 55, amount: "฿5,500", highlight: false },
  { day: "ส.", value: 92, amount: "฿12,400", highlight: true },
  { day: "อา.", value: 78, amount: "฿8,900", highlight: false }
];

const INITIAL_MOCK_ORDERS = [
  {
    orderId: "ORD-00123",
    customerName: "คุณสมหญิง สายช้อป",
    phone: "0812345678",
    address: "99/12 ถนนพระราม 9 แขวงห้วยขวาง เขตห้วยขวาง กรุงเทพฯ 10310",
    paymentMethod: "โอนเงินผ่านธนาคาร / QR PromptPay",
    items: [
      {
        productId: "PRD-002",
        name: "EWEADN Gaming Mouse รุ่น G305 / Q13",
        qty: 1,
        price: 290,
        image: SVG_GAMING_MOUSE
      }
    ],
    totalAmount: 290,
    shippingFee: 0,
    discount: 0,
    status: "Pending",
    trackingNumber: "TH-8849-2026",
    createdAt: "2026-11-17 09:00",
    updatedAt: "2026-11-17 09:10",
    slipImage: createMockSlipSvg("ORD-00123", 290, "17 พ.ย. 2026 09:00", "คุณสมหญิง สายช้อป"),
    stockDeducted: false
  },
  {
    orderId: "ORD-00124",
    customerName: "คุณณัฐพล เกมเมอร์",
    phone: "0898765432",
    address: "45/8 ถนนนิมมานเหมินท์ ต.สุเทพ อ.เมือง จ.เชียงใหม่ 50200",
    paymentMethod: "โอนเงินผ่านธนาคาร / QR PromptPay",
    items: [
      {
        productId: "PRD-001",
        name: "Smart Head Phone (หูฟังสมาร์ท ซาวเบส)",
        qty: 1,
        price: 3590,
        image: SVG_HEADPHONE
      },
      {
        productId: "PRD-002",
        name: "EWEADN Gaming Mouse รุ่น G305 / Q13",
        qty: 1,
        price: 290,
        image: SVG_GAMING_MOUSE
      }
    ],
    totalAmount: 3780,
    shippingFee: 0,
    discount: 100,
    status: "Shipped",
    trackingNumber: "TH-9920-7741",
    createdAt: "2026-11-16 15:20",
    updatedAt: "2026-11-17 08:30",
    slipImage: createMockSlipSvg("ORD-00124", 3780, "16 พ.ย. 2026 15:18", "คุณณัฐพล เกมเมอร์"),
    stockDeducted: true
  },
  {
    orderId: "ORD-00125",
    customerName: "คุณปวีณา รักเสียงเพลง",
    phone: "0865554433",
    address: "120 หมู่ 4 ต.บ้านเป็ด อ.เมือง จ.ขอนแก่น 40000",
    paymentMethod: "โอนเงินผ่านธนาคาร / QR PromptPay",
    items: [
      {
        productId: "PRD-001",
        name: "Smart Head Phone (หูฟังสมาร์ท ซาวเบส)",
        qty: 1,
        price: 3590,
        image: SVG_HEADPHONE
      }
    ],
    totalAmount: 3590,
    shippingFee: 0,
    discount: 0,
    status: "Confirmed",
    trackingNumber: "TH-5512-0098",
    createdAt: "2026-11-16 11:05",
    updatedAt: "2026-11-16 12:00",
    slipImage: createMockSlipSvg("ORD-00125", 3590, "16 พ.ย. 2026 11:02", "คุณปวีณา รักเสียงเพลง"),
    stockDeducted: true
  }
];
