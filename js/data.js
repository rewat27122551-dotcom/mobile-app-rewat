/* =========================================================
   data.js — ข้อมูลจำลอง (Mock Data) แทนฐานข้อมูล
   ---------------------------------------------------------
   ⚠️ ทำไมใช้ JS object ไม่ใช้ fetch('products.json') ?
   เพราะถ้าเปิดไฟล์ด้วย file:// การ fetch จะติด CORS
   ใช้ object ตรงๆ = เปิดได้ทุกเบราว์เซอร์โดยไม่ต้องมี server

   🔜 เมื่อมี Backend: ลบไฟล์นี้ แล้วเปลี่ยนไปเรียก API
       GET /api/products , GET /api/products/:id
   ========================================================= */

const SHOP = {
  name: "THAN Shop",
  tagline: "ระบบจัดการคำสั่งซื้อออนไลน์",
  phone: "02-123-4567",
  email: "support@thanshop.example",
  line: "@thanshop",
  hours: "จันทร์–เสาร์ 09:00–18:00 น.",
  freeShippingFrom: 1500, // ยอดขั้นต่ำที่ส่งฟรี (บาท)
  shippingFee: 60,        // ค่าจัดส่งเหมาจ่าย (บาท)
  provinces: [
    "กรุงเทพมหานคร",
    "นนทบุรี",
    "ปทุมธานี",
    "สมุทรปราการ",
    "เชียงใหม่",
    "เชียงราย",
    "ขอนแก่น",
    "นครราชสีมา",
    "อุบลราชธานี",
    "ชลบุรี",
    "ระยอง",
    "ภูเก็ต",
    "สงขลา",
    "สุราษฎร์ธานี",
    "อุดรธานี",
    "อื่น ๆ",
  ],
};

/* หมวดหมู่สินค้า (ใช้ทำ filter chips) */
const CATEGORIES = [
  { id: "all", label: "ทั้งหมด" },
  { id: "smartphone", label: "สมาร์ทโฟน" },
  { id: "laptop", label: "แล็ปท็อป" },
  { id: "tablet", label: "แท็บเล็ต" },
  { id: "audio", label: "หูฟัง" },
  { id: "accessory", label: "อุปกรณ์เสริม" },
];

/* สินค้าจำลอง 10 รายการ
   stock = 0 หมายถึง "สินค้าหมด"
   g1/g2 = สี gradient ใช้แทนรูปจริง (ไม่ต้องโหลดไฟล์ภาพ) */
const PRODUCTS = [
  {
    id: "P001",
    sku: "SKU-P001",
    name: "iPhone 15 Pro 128GB",
    category: "smartphone",
    price: 41900,
    stock: 7,
    emoji: "📱",
    g1: "#dbeafe",
    g2: "#bfdbfe",
    rating: 4.8,
    reviews: 128,
    tagline: "ไทเทเนียม จอ 6.1 นิ้ว ชิป A17 Pro",
    description:
      "สมาร์ทโฟนเรือธงจาก Apple ตัวเครื่องไทเทเนียมน้ำหนักเบา มาพร้อมชิป A17 Pro ประสิทธิภาพสูง กล้องหลัก 48MP และพอร์ต USB-C รองรับการชาร์จเร็วและถ่ายโอนข้อมูลความเร็วสูง",
    highlights: [
      "ชิป A17 Pro พร้อม GPU 6-core",
      "กล้องหลัก 48MP + Telephoto 3x",
      "หน้าจอ Super Retina XDR 120Hz",
      "กันน้ำกันฝุ่นมาตรฐาน IP68",
    ],
    specs: [
      { k: "หน่วยความจำ", v: "128GB" },
      { k: "หน้าจอ", v: "6.1 นิ้ว OLED" },
      { k: "แบตเตอรี่", v: "3,274 mAh" },
      { k: "ประกัน", v: "1 ปี (ศูนย์ไทย)" },
      { k: "สี", v: "Natural Titanium" },
    ],
  },
  {
    id: "P002",
    sku: "SKU-P002",
    name: "Samsung Galaxy S24 Ultra 256GB",
    category: "smartphone",
    price: 46900,
    stock: 3,
    emoji: "📲",
    g1: "#ede9fe",
    g2: "#ddd6fe",
    rating: 4.7,
    reviews: 96,
    tagline: "จอแบน 6.8 นิ้ว S Pen ในตัว กล้อง 200MP",
    description:
      "เรือธงจาก Samsung พร้อมปากกา S Pen ในตัว จอ Dynamic AMOLED 2X ขนาด 6.8 นิ้ว กล้องหลัก 200MP และฟีเจอร์ AI สำหรับการแก้ไขภาพและแปลภาษาแบบเรียลไทม์",
    highlights: [
      "กล้องหลัก 200MP พร้อม OIS",
      "ปากกา S Pen In-box",
      "ชิป Snapdragon 8 Gen 3 for Galaxy",
      "อัปเดต Android 7 ปี",
    ],
    specs: [
      { k: "หน่วยความจำ", v: "256GB" },
      { k: "หน้าจอ", v: "6.8 นิ้ว AMOLED" },
      { k: "แบตเตอรี่", v: "5,000 mAh" },
      { k: "ประกัน", v: "1 ปี (ศูนย์ไทย)" },
      { k: "สี", v: "Titanium Gray" },
    ],
  },
  {
    id: "P003",
    sku: "SKU-P003",
    name: 'MacBook Air 13" M3 256GB',
    category: "laptop",
    price: 42900,
    stock: 5,
    emoji: "💻",
    g1: "#e0f2fe",
    g2: "#bae6fd",
    rating: 4.9,
    reviews: 74,
    tagline: "บางเบา 1.24 กก. แบตอึดทั้งวัน",
    description:
      "แล็ปท็อปบางเบาที่สุดของ Apple กับชิป M3 ให้ประสิทธิภาพสูงแต่ใช้พลังงานต่ำ ทำงานเงียบไม่มีพัดลม เหมาะกับงานเอกสาร กราฟิก และการเรียนออนไลน์",
    highlights: [
      "ชิป Apple M3 8-core CPU",
      "แบตเตอรี่ใช้งานได้ถึง 18 ชั่วโมง",
      "จอ Liquid Retina 500 nits",
      "ลำโพง 4 ตัว รองรับ Spatial Audio",
    ],
    specs: [
      { k: "หน่วยความจำ", v: "256GB SSD" },
      { k: "RAM", v: "8GB Unified" },
      { k: "หน้าจอ", v: '13.6" Liquid Retina' },
      { k: "ประกัน", v: "1 ปี (ศูนย์ไทย)" },
      { k: "น้ำหนัก", v: "1.24 กก." },
    ],
  },
  {
    id: "P004",
    sku: "SKU-P004",
    name: "ASUS Vivobook 15 (Ryzen 5)",
    category: "laptop",
    price: 18990,
    stock: 0,
    emoji: "🖥️",
    g1: "#f1f5f9",
    g2: "#e2e8f0",
    rating: 4.4,
    reviews: 210,
    tagline: "คุ้มค่า จอ 15.6 นิ้ว ใช้เรียน/ทำงาน",
    description:
      "แล็ปท็อปสำหรับนักเรียนนักศึกษา ซีพียู AMD Ryzen 5 หน่วยความจำ 16GB ทำงานหลายหน้าจอได้ลื่น พร้อมพอร์ตครบต่อใช้งานได้ทันที",
    highlights: [
      "AMD Ryzen 5 7530U",
      "RAM 16GB / SSD 512GB",
      "จอ 15.6 นิ้ว Full HD",
      "น้ำหนัก 1.7 กก.",
    ],
    specs: [
      { k: "หน่วยความจำ", v: "512GB SSD" },
      { k: "RAM", v: "16GB DDR4" },
      { k: "หน้าจอ", v: '15.6" FHD' },
      { k: "ประกัน", v: "2 ปี" },
      { k: "ระบบปฏิบัติการ", v: "Windows 11 Home" },
    ],
  },
  {
    id: "P005",
    sku: "SKU-P005",
    name: "AirPods Pro 2 (USB-C)",
    category: "audio",
    price: 8490,
    stock: 12,
    emoji: "🎧",
    g1: "#dcfce7",
    g2: "#bbf7d0",
    rating: 4.8,
    reviews: 302,
    tagline: "ตัดเสียงรบกวน 2 เท่า เคสชาร์จ USB-C",
    description:
      "หูฟังไร้สายแบบ In-ear พร้อมระบบตัดเสียงรบกวนแบบแอคทีฟรุ่นที่ 2 เสียงคมชัด ใส่สบาย พร้อมเคสชาร์จ USB-C และฟีเจอร์ Conversation Awareness",
    highlights: [
      "ANC ระดับสูงสุดของ AirPods",
      "กันน้ำ IP54 ทั้งหูฟังและเคส",
      "แบตเตอรี่ 6 ชม. (รวมเคส 30 ชม.)",
      "ฟีเจอร์ Adaptive Audio",
    ],
    specs: [
      { k: "การเชื่อมต่อ", v: "Bluetooth 5.3" },
      { k: "แบตเตอรี่", v: "6 ชม. / 30 ชม." },
      { k: "กันน้ำ", v: "IP54" },
      { k: "ประกัน", v: "1 ปี (ศูนย์ไทย)" },
      { k: "พอร์ตชาร์จ", v: "USB-C" },
    ],
  },
  {
    id: "P006",
    sku: "SKU-P006",
    name: "Sony WH-1000XM5",
    category: "audio",
    price: 13990,
    stock: 4,
    emoji: "🎵",
    g1: "#fef3c7",
    g2: "#fde68a",
    rating: 4.9,
    reviews: 187,
    tagline: "หูฟัง Over-ear ตัดเสียงเงียบที่สุด",
    description:
      "หูฟังครอบหูระดับไฮเอนด์ ตัดเสียงรบกวนอัจฉริยะด้วยโปรเซสเซอร์ V1 และ QN1 ให้เสียงสมดุล ใส่สบายตลอดวัน เหมาะกับการเดินทางและทำงานในที่เงียบ",
    highlights: [
      "ANC อัตโนมัติปรับตามสภาพแวดล้อม",
      "แบตเตอรี่ 30 ชั่วโมง",
      "รองรับ LDAC และ Multipoint",
      "ไมโครโฟน 8 ตัวสำหรับการโทร",
    ],
    specs: [
      { k: "การเชื่อมต่อ", v: "Bluetooth 5.2 / 3.5mm" },
      { k: "แบตเตอรี่", v: "30 ชม." },
      { k: "น้ำหนัก", v: "250 กรัม" },
      { k: "ประกัน", v: "1 ปี" },
      { k: "สี", v: "Black" },
    ],
  },
  {
    id: "P007",
    sku: "SKU-P007",
    name: 'iPad Air 11" M2 128GB',
    category: "tablet",
    price: 23900,
    stock: 6,
    emoji: "📟",
    g1: "#cffafe",
    g2: "#a5f3fc",
    rating: 4.7,
    reviews: 65,
    tagline: "บาง 6.1 มม. ชิป M2 รองรับ Apple Pencil Pro",
    description:
      "แท็บเล็ตน้ำหนักเบาพร้อมชิป M2 จอ Liquid Retina 11 นิ้ว รองรับ Apple Pencil Pro และ Magic Keyboard เหมาะกับการจดโน้ต วาดภาพ และดูสื่อ",
    highlights: [
      "ชิป Apple M2",
      "จอ Liquid Retina 11 นิ้ว",
      "รองรับ Apple Pencil Pro",
      "กล้องหน้า Ultra Wide แบบแนวนอน",
    ],
    specs: [
      { k: "หน่วยความจำ", v: "128GB" },
      { k: "หน้าจอ", v: '11" Liquid Retina' },
      { k: "แบตเตอรี่", v: "10 ชม." },
      { k: "ประกัน", v: "1 ปี (ศูนย์ไทย)" },
      { k: "น้ำหนัก", v: "460 กรัม" },
    ],
  },
  {
    id: "P008",
    sku: "SKU-P008",
    name: "Xiaomi Pad 6 128GB",
    category: "tablet",
    price: 10990,
    stock: 0,
    emoji: "📓",
    g1: "#ffe4e6",
    g2: "#fecdd3",
    rating: 4.5,
    reviews: 143,
    tagline: "จอ 144Hz คุ้มค่า สำหรับบันเทิงและเรียน",
    description:
      "แท็บเล็ต Android จอ 11 นิ้ว Refresh Rate 144Hz มาพร้อมลำโพง 4 ตัว เหมาะสำหรับดูหนังและจดโน้ต ในราคาที่เข้าถึงง่าย",
    highlights: [
      "จอ 11 นิ้ว 144Hz",
      "ลำโพง 4 ตัว Dolby Atmos",
      "แบตเตอรี่ 8,840 mAh",
      "รองรับปากกา Xiaomi Smart Pen",
    ],
    specs: [
      { k: "หน่วยความจำ", v: "128GB" },
      { k: "RAM", v: "6GB" },
      { k: "หน้าจอ", v: '11" 144Hz' },
      { k: "ประกัน", v: "1 ปี" },
      { k: "ระบบปฏิบัติการ", v: "Android 13" },
    ],
  },
  {
    id: "P009",
    sku: "SKU-P009",
    name: "Anker PowerCore 20,000mAh",
    category: "accessory",
    price: 1590,
    stock: 25,
    emoji: "🔋",
    g1: "#ecfccb",
    g2: "#d9f99d",
    rating: 4.6,
    reviews: 412,
    tagline: "ชาร์จเร็ว 30W ชาร์จได้หลายเครื่อง",
    description:
      "พาวเวอร์แบงก์ความจุสูง 20,000mAh รองรับชาร์จเร็ว 30W มีพอร์ต USB-C และ USB-A ชาร์จสมาร์ทโฟนได้หลายรอบ เหมาะกับการเดินทาง",
    highlights: [
      "ความจุ 20,000mAh",
      "ชาร์จเร็ว 30W USB-C PD",
      "ชาร์จพร้อมกัน 2 อุปกรณ์",
      "แสดงไฟ LED ระดับแบตเตอรี่",
    ],
    specs: [
      { k: "ความจุ", v: "20,000 mAh" },
      { k: "กำลังไฟ", v: "30W" },
      { k: "พอร์ต", v: "USB-C × 1, USB-A × 1" },
      { k: "ประกัน", v: "18 เดือน" },
      { k: "น้ำหนัก", v: "345 กรัม" },
    ],
  },
  {
    id: "P010",
    sku: "SKU-P010",
    name: "Logitech MX Master 3S",
    category: "accessory",
    price: 3690,
    stock: 9,
    emoji: "🖱️",
    g1: "#f3e8ff",
    g2: "#e9d5ff",
    rating: 4.8,
    reviews: 158,
    tagline: "เมาส์ไร้สายเพื่อการทำงาน เงียบ 90%",
    description:
      "เมาส์ไร้สายระดับมืออาชีพ เซนเซอร์ 8,000 DPI ทำงานได้บนทุกพื้นผิว สกรอลล์ล้อ MagSpeed และคลิกเงียบลง 90% เชื่อมต่อได้ 3 อุปกรณ์",
    highlights: [
      "เซนเซอร์ 8,000 DPI",
      "คลิกเงียบ 90%",
      "เชื่อมต่อ 3 อุปกรณ์ (Multipoint)",
      "แบตเตอรี่ 70 วันต่อการชาร์จ",
    ],
    specs: [
      { k: "การเชื่อมต่อ", v: "Bluetooth / Logi Bolt" },
      { k: "ความละเอียด", v: "200–8,000 DPI" },
      { k: "แบตเตอรี่", v: "70 วัน" },
      { k: "ประกัน", v: "1 ปี" },
      { k: "สี", v: "Graphite" },
    ],
  },
];

/* ---------- ตัวช่วยค้นหาข้อมูล (แทน SQL) ---------- */

/** หาสินค้าจาก id — แทน `SELECT * FROM products WHERE id = ?` */
function findProduct(id) {
  if (!id) return null;
  return PRODUCTS.find((p) => p.id === id.toUpperCase()) || null;
}

/** หาสินค้าที่อยู่ในหมวดเดียวกัน (ไม่รวมตัวเอง) — สำหรับ "สินค้าที่เกี่ยวข้อง" */
function findRelated(product, limit = 3) {
  if (!product) return [];
  const sameCategory = PRODUCTS.filter(
    (p) => p.category === product.category && p.id !== product.id
  );
  const others = PRODUCTS.filter(
    (p) => p.category !== product.category && p.id !== product.id
  );
  return [...sameCategory, ...others].slice(0, limit);
}

/** ชื่อหมวดหมู่จาก id */
function categoryLabel(id) {
  const found = CATEGORIES.find((c) => c.id === id);
  return found ? found.label : id;
}
