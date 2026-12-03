# รายงาน Report-1: เพิ่มช่องค้นหารายการจากข้อมูลใน PHP Array (ไม่ใช้ฐานข้อมูล)

**ผู้จัดทำ:** เรวัต  
**โปรเจกต์:** OMEGA Gaming & Gadget Store — ระบบจัดการคำสั่งซื้อออนไลน์ (OMS)  
**เทคโนโลยี:** Vanilla PHP (XAMPP), HTML5, CSS3 (Mobile-First UI), Vanilla JavaScript  
**ขอบเขตงาน:** เพิ่มช่องค้นหารายการจากข้อมูลใน PHP Array โดยไม่ใช้ Framework และไม่ใช้ฐานข้อมูล รองรับการค้นหาจากชื่อแบบไม่ต้องพิมพ์ครบทั้งคำ (Partial Name Search)

---

## 1. ผลการตรวจสอบโค้ดเดิมก่อนแก้ไข

จากการตรวจสอบโค้ดทั้งหมดในโปรเจกต์เดิม (`index.html`, `app.html`, `process_form.php`, `css/styles.css`, `js/app.js`, `js/login.js`, `js/mock-data.js`) พบประเด็นที่เกี่ยวข้องกับการค้นหาดังนี้:

1. **หน้าแรกฝั่งลูกค้า (`js/app.js` ฟังก์ชัน `renderCustomerHome()`):** แสดงรายการสินค้าทั้งหมด 4 รายการ แต่**ยังไม่มีช่องค้นหารายการสินค้า**
2. **ส่วนค้นหาคำสั่งซื้อฝั่ง PHP (`process_form.php` กรณี `tracking_search`):**
   - เดิมบังคับความยาวคำค้นหาอย่างน้อย 3 ตัวอักษร (`mb_strlen($searchQuery, 'UTF-8') < 3`) ทำให้พิมพ์ชื่อบางส่วนสั้นๆ เช่น `"ดี"` หรือ `"สม"` ไม่ได้
   - เดิมใช้คำสั่ง `break;` จึงคืนค่าได้เพียง 1 รายการแรกที่เจอเท่านั้น
   - ข้อมูลจำลองใน PHP Array เดิมมี 3 ออเดอร์ (ยังขาด `ORD-00122` ของคุณวรเมธ พงศ์ไพศาล)

**แนวทางแก้ไข:**
- สร้างไฟล์ใหม่ **`search_items.php`** สำหรับเก็บรายการสินค้าใน **PHP Array** (ตรงกับสินค้าใน `js/mock-data.js`) พร้อมช่องค้นหาแบบ HTTP GET ที่กรองจากชื่อสินค้าบางส่วนด้วย `mb_stripos()` (ไม่สนตัวพิมพ์เล็ก-ใหญ่ และรองรับภาษาไทย UTF-8) โดยใช้คลาสจาก `css/styles.css` เดิมทั้งหมดเพื่อรักษา Mobile-First UI
- เพิ่มช่องค้นหาสินค้าในหน้าแรกฝั่งลูกค้าที่ **`js/app.js`** ให้ส่งค่าค้นหาไปที่ `search_items.php?q=...` เมื่อรันผ่าน XAMPP (และมีโหมดกรองด้วย JS เมื่อเปิดไฟล์ตรงแบบ `file://`)
- อัปเกรด `case 'tracking_search'` ใน **`process_form.php`** ให้รองรับการค้นจากชื่อบางส่วนตั้งแต่ 1 ตัวอักษร และแสดงผลครบทุกรายการที่ตรงกัน

---

## 2. รายชื่อไฟล์ที่เปลี่ยนแปลง

| ลำดับ | ชื่อไฟล์ | สถานะ | รายละเอียดการเปลี่ยนแปลง |
| :---: | :--- | :---: | :--- |
| 1 | `search_items.php` | **สร้างใหม่** | หน้าค้นหารายการสินค้าจาก PHP Array ด้วย `mb_stripos()` แบบไม่ต้องพิมพ์ครบทั้งคำ พร้อมปุ่มคำค้นด่วน การป้องกัน XSS ด้วย `htmlspecialchars()` และ Mobile-First UI เดิม |
| 2 | `js/app.js` | **แก้ไข** | เพิ่ม `productSearchQuery` ใน state, เพิ่มฟอร์มช่องค้นหาสินค้า (`#product-search-form`) ใน `renderCustomerHome()` และผูก Event ส่งค่าไปยัง `search_items.php` บน XAMPP |
| 3 | `process_form.php` | **แก้ไข** | ปรับปรุง `case 'tracking_search'` ให้เพิ่ม `ORD-00122` ครบ 4 ออเดอร์ รองรับคำค้นบางส่วนตั้งแต่ 1 ตัวอักษร และแสดงรายการคำสั่งซื้อที่ตรงกันครบทุกรายการ |
| 4 | `Report-1-เรวัต.md` | **สร้างใหม่** | เอกสารรายงานโค้ดที่แก้ไข รายชื่อไฟล์ และขั้นตอนการทดสอบบน XAMPP |

> **ไฟล์เดิมที่ไม่เกี่ยวข้อง (ไม่ได้แก้ไขและไม่ได้ลบ):**  
> `index.html`, `app.html`, `css/styles.css`, `js/login.js`, `js/mock-data.js`, `docs/เรวัต-Requirements.md`, `docs/เรวัต_document.md`, `เรวัต-mobileapp-backend.zip`

---

## 3. โค้ดที่สร้างใหม่และแก้ไข

### 3.1 ไฟล์ใหม่: `search_items.php` (ส่วนประมวลผลการค้นหาจาก PHP Array)

```php
<?php
header('Content-Type: text/html; charset=UTF-8');

function safe_html($value): string {
    return htmlspecialchars((string)$value, ENT_QUOTES, 'UTF-8');
}

function to_lower_utf8(string $value): string {
    if (function_exists('mb_strtolower')) {
        return mb_strtolower($value, 'UTF-8');
    }
    return strtolower($value);
}

function contains_partial_name(string $name, string $keyword): bool {
    if (function_exists('mb_stripos')) {
        return mb_stripos($name, $keyword, 0, 'UTF-8') !== false;
    }
    return stripos($name, $keyword) !== false;
}

// ข้อมูลรายการสินค้าใน PHP Array (ยังไม่เชื่อมต่อฐานข้อมูล)
$products = [
    [
        'id'          => 'PRD-001',
        'name'        => 'ชุดเซ็ต A (หูฟังเกมมิ่ง OMEGA Pulse 7.1 RGB)',
        'sku'         => 'OMG-SET-A01',
        'price'       => 590,
        'stock'       => 15,
        'category'    => 'Gaming Audio',
        'icon'        => '🎧',
        'description' => 'หูฟังเกมมิ่งไฟวงแหวน RGB โลโก้ Ω ระบบเสียง 7.1 Surround เบาะนุ่มใส่สบายตลอดวัน'
    ],
    [
        'id'          => 'PRD-002',
        'name'        => 'ชุดเซ็ต B (คีย์บอร์ด Mechanical RGB + เมาส์เกมมิ่ง)',
        'sku'         => 'OMG-SET-B02',
        'price'       => 890,
        'stock'       => 8,
        'category'    => 'Gaming Gear',
        'icon'        => '⌨️',
        'description' => 'เซ็ตคีย์บอร์ดไร้สายไฟทะลุคีย์แคปโทนม่วงนีออน พร้อมเมาส์เกมมิ่งความแม่นยำสูง'
    ],
    [
        'id'          => 'PRD-003',
        'name'        => 'เมาส์ไร้สาย OMEGA Feather Superlight',
        'sku'         => 'OMG-MOU-003',
        'price'       => 290,
        'stock'       => 32,
        'category'    => 'Accessories',
        'icon'        => '🖱️',
        'description' => 'เมาส์เกมมิ่งน้ำหนักเบาพิเศษ เซนเซอร์ความไวสูง แบตเตอรี่อึด 70 ชั่วโมง'
    ],
    [
        'id'          => 'PRD-004',
        'name'        => 'แท่นวางหูฟัง OMEGA Neon Stand + USB Hub',
        'sku'         => 'OMG-STD-004',
        'price'       => 490,
        'stock'       => 12,
        'category'    => 'Gadget',
        'icon'        => '🛸',
        'description' => 'แท่นวางหูฟังฐานไฟวงแหวน LED สีม่วง-ฟ้า พร้อมพอร์ตเชื่อมต่อ USB 3.0 ในตัว'
    ]
];

$keyword = isset($_GET['q']) ? trim((string)$_GET['q']) : '';
$totalProducts = count($products);

// กรองรายการสินค้าจาก PHP Array ด้วยชื่อสินค้าแบบไม่ต้องพิมพ์ครบทั้งคำ
if ($keyword === '') {
    $filteredProducts = $products;
} else {
    $filteredProducts = array_values(array_filter($products, static function (array $item) use ($keyword): bool {
        return contains_partial_name($item['name'], $keyword);
    }));
}

$matchedCount = count($filteredProducts);
?>
```

ฟอร์มช่องค้นหาภายใน `search_items.php` (ใช้คลาส Mobile-First UI เดิมจาก `css/styles.css`):

```html
<form action="search_items.php" method="GET" class="search-box" role="search" aria-label="ค้นหาชื่อสินค้า">
  <input
    type="text"
    id="php-search-input"
    name="q"
    class="input-field"
    style="border-radius: 999px;"
    placeholder="พิมพ์ชื่อสินค้าบางส่วน เช่น หูฟัง, เมาส์, ชุดเซ็ต..."
    value="<?php echo safe_html($keyword); ?>"
    autocomplete="off"
  />
  <button type="submit" class="btn btn-primary">ค้นหา</button>
  <?php if ($keyword !== ''): ?>
    <a href="search_items.php" class="btn btn-outline">ล้าง</a>
  <?php endif; ?>
</form>
```

---

### 3.2 ไฟล์ที่แก้ไข: `js/app.js`

1. เพิ่ม `productSearchQuery: ""` ใน `state`
2. เพิ่มฟอร์มช่องค้นหาสินค้าใน `renderCustomerHome()` เพื่อส่งค่าไปยัง `search_items.php?q=...`:

```javascript
<!-- ช่องค้นหารายการสินค้าจาก PHP Array (ค้นจากชื่อแบบไม่ต้องพิมพ์ครบทั้งคำ) -->
<form id="product-search-form" action="search_items.php" method="GET" class="search-box" role="search">
  <input
    type="text"
    id="product-search-input"
    name="q"
    class="input-field"
    style="border-radius: 999px;"
    placeholder="ค้นหาชื่อสินค้า เช่น หูฟัง, เมาส์, ชุดเซ็ต..."
    value="${escapeHtml(state.productSearchQuery)}"
    autocomplete="off"
  />
  <button type="submit" class="btn btn-primary">ค้นหา</button>
  ${
    state.productSearchQuery
      ? `<button type="button" class="btn btn-outline" id="clear-product-search">ล้าง</button>`
      : ""
  }
</form>
```

3. ผูก Event ใน `bindScreenEvents()` เพื่อให้บน XAMPP (`http://`) ส่งคำค้นไปยัง `search_items.php` โดยตรง:

```javascript
const productSearchForm = document.getElementById("product-search-form");
if (productSearchForm) {
  productSearchForm.addEventListener("submit", (e) => {
    const isHttpServer =
      window.location.protocol === "http:" || window.location.protocol === "https:";
    if (isHttpServer) {
      return; // ส่ง HTTP GET ไปให้ search_items.php กรองข้อมูลจาก PHP Array บน XAMPP
    }
    e.preventDefault();
    const inputEl = document.getElementById("product-search-input");
    state.productSearchQuery = inputEl ? inputEl.value.trim() : "";
    renderAll();
  });
}
```

---

### 3.3 ไฟล์ที่แก้ไข: `process_form.php`

ปรับปรุง `case 'tracking_search'` ให้ค้นจาก PHP Array `$mockOrders` ครบทั้ง 4 รายการ รองรับการพิมพ์ชื่อลูกค้าบางส่วน (ตั้งแต่ 1 ตัวอักษร) และเก็บผลลัพธ์ทั้งหมดใน `$matchedOrders`:

```php
if ($searchQuery === '') {
    $errors[] = 'กรุณากรอกคำค้นหา (ชื่อลูกค้า เลขออเดอร์ หรือเบอร์โทรศัพท์) อย่างน้อย 1 ตัวอักษร';
}

// เพิ่ม ORD-00122 และวนลูปเก็บทุกรายการที่ตรงกัน (ไม่ break หลังรายการแรก)
if (empty($errors)) {
    $cleanQ = strtolower(str_replace('-', '', $searchQuery));
    foreach ($mockOrders as $ord) {
        $cleanId    = strtolower(str_replace('-', '', $ord['order_id']));
        $cleanPhone = strtolower(str_replace('-', '', $ord['phone']));
        $matchCustomer = function_exists('mb_stripos')
            ? (mb_stripos($ord['customer'], $searchQuery, 0, 'UTF-8') !== false)
            : (stripos($ord['customer'], $searchQuery) !== false);

        if (strpos($cleanId, $cleanQ) !== false || strpos($cleanPhone, $cleanQ) !== false || $matchCustomer) {
            $matchedOrders[] = $ord;
        }
    }
}
```

---

## 4. ขั้นตอนการทดสอบบน XAMPP (5 กรณีทดสอบ)

### การเตรียมสภาพแวดล้อมบน XAMPP
1. คัดลอกโฟลเดอร์โปรเจกต์ไปวางไว้ใน `C:\xampp\htdocs\than-mobileapp` (หรือใช้ชื่อโฟลเดอร์ตามต้องการ)
2. เปิดโปรแกรม **XAMPP Control Panel** แล้วกดปุ่ม **Start** ที่บริการ **Apache** (ไม่ต้องเปิด MySQL เนื่องจากยังไม่ใช้ฐานข้อมูล)
3. เปิดเบราว์เซอร์ (แนะนำให้เปิด DevTools โหมด Mobile View เพื่อตรวจ Mobile-First UI) แล้วเข้า URL:
   - หน้าแรกของร้าน: `http://localhost/than-mobileapp/app.html`
   - หรือเข้าหน้าค้นหาโดยตรง: `http://localhost/than-mobileapp/search_items.php`

---

### กรณีทดสอบที่ 1: ค้นหาชื่อสินค้าภาษาไทยแบบไม่ต้องพิมพ์ครบทั้งคำ
- **ขั้นตอน:**
  1. เปิด `http://localhost/than-mobileapp/app.html` (หรือ `search_items.php`)
  2. พิมพ์คำว่า **`หูฟัง`** ลงในช่องค้นหาสินค้า แล้วกดปุ่ม **ค้นหา**
- **ผลลัพธ์ที่คาดหวัง:**
  - URL เปลี่ยนเป็น `search_items.php?q=%E0%B8%AB%E0%B8%B9%E0%B8%9F%E0%B8%B1%E0%B8%87`
  - แสดงสถานะ **`พบ 2 / 4 รายการ`**
  - แสดงการ์ดสินค้า 2 รายการ ได้แก่:
    1. `PRD-001`: ชุดเซ็ต A (หูฟังเกมมิ่ง OMEGA Pulse 7.1 RGB)
    2. `PRD-004`: แท่นวางหูฟัง OMEGA Neon Stand + USB Hub
- **ผลการทดสอบบน PHP XAMPP:** ผ่าน (`พบ 2 / 4 รายการ => PRD-001, PRD-004`)

---

### กรณีทดสอบที่ 2: ค้นหาชื่อสินค้าภาษาอังกฤษบางส่วนแบบไม่สนตัวพิมพ์เล็ก-ใหญ่ (Case-Insensitive)
- **ขั้นตอน:**
  1. ในหน้า `search_items.php` พิมพ์คำว่า **`pulse`** (ตัวพิมพ์เล็กทั้งหมด) แล้วกดปุ่ม **ค้นหา**
- **ผลลัพธ์ที่คาดหวัง:**
  - แสดงสถานะ **`พบ 1 / 4 รายการ`**
  - แสดงการ์ดสินค้า `PRD-001`: ชุดเซ็ต A (หูฟังเกมมิ่ง OMEGA **Pulse** 7.1 RGB)
- **ผลการทดสอบบน PHP XAMPP:** ผ่าน (`พบ 1 / 4 รายการ => PRD-001`)

---

### กรณีทดสอบที่ 3: ค้นหาด้วยคำที่ไม่มีอยู่ใน PHP Array (Not Found)
- **ขั้นตอน:**
  1. ในหน้า `search_items.php` พิมพ์คำว่า **`ไมโครโฟน`** แล้วกดปุ่ม **ค้นหา**
- **ผลลัพธ์ที่คาดหวัง:**
  - แสดงสถานะ **`พบ 0 / 4 รายการ`**
  - แสดงการ์ดแจ้งเตือนข้อความ `ไม่พบรายการสินค้าที่ชื่อตรงกับ "ไมโครโฟน"` พร้อมคำแนะนำคำค้นหาและปุ่ม **แสดงสินค้าทั้งหมด (4 รายการ)**
  - ไม่มี Error หรือ Warning จาก PHP
- **ผลการทดสอบบน PHP XAMPP:** ผ่าน (`พบ 0 / 4 รายการ | empty_card=OK`)

---

### กรณีทดสอบที่ 4: ไม่กรอกคำค้นหา / กดปุ่ม "ล้าง" หรือ "ทั้งหมด"
- **ขั้นตอน:**
  1. จากผลลัพธ์ก่อนหน้า กดปุ่ม **ล้าง** ข้างช่องค้นหา (หรือเปิด `http://localhost/than-mobileapp/search_items.php` โดยไม่มีพารามิเตอร์ `?q=`)
- **ผลลัพธ์ที่คาดหวัง:**
  - ช่องค้นหากลับเป็นค่าว่าง
  - แสดงสินค้าทั้งหมดจาก PHP Array ครบทั้ง **`4 / 4 รายการ`** (`PRD-001`, `PRD-002`, `PRD-003`, `PRD-004`)
- **ผลการทดสอบบน PHP XAMPP:** ผ่าน (`พบ 4 / 4 รายการ => PRD-001, PRD-002, PRD-003, PRD-004`)

---

### กรณีทดสอบที่ 5: ทดสอบค้นหาคำสั่งซื้อจากชื่อลูกค้าบางส่วน (`process_form.php`) และการป้องกัน XSS
- **ขั้นตอน:**
  1. เปิด `http://localhost/than-mobileapp/app.html` -> แตะเมนูด้านล่าง **คำสั่งซื้อของฉัน** -> พิมพ์คำว่า **`ดี`** แล้วกด **ค้นหา**
  2. ทดสอบพิมพ์ `<script>alert(1)</script>` ในช่องค้นหา `search_items.php` แล้วกด **ค้นหา**
- **ผลลัพธ์ที่คาดหวัง:**
  1. หน้า `process_form.php` แสดงผลคำสั่งซื้อที่ชื่อลูกค้ามีคำว่า `"ดี"` ครบทั้ง 2 รายการ ได้แก่ `#ORD-00123` (คุณสมหญิง ใจ**ดี**) และ `#ORD-00124` (คุณธนพล รัก**ดี**)
  2. หน้า `search_items.php` ไม่รันสคริปต์ป๊อปอัปใดๆ โดยข้อความ `<script>alert(1)</script>` ถูกแปลงเป็น HTML Entities ด้วย `htmlspecialchars()` อย่างปลอดภัย
- **ผลการทดสอบบน PHP XAMPP:** ผ่าน (`#ORD-00123, #ORD-00124` และ `XSS: ESCAPED OK`)

---

## 5. สรุปผลการตรวจสอบ Syntax และมาตรฐานความปลอดภัย
- ตรวจสอบด้วย `C:\xampp\php\php.exe -l search_items.php` -> `No syntax errors detected`
- ตรวจสอบด้วย `C:\xampp\php\php.exe -l process_form.php` -> `No syntax errors detected`
- รักษา Mobile-First UI ธีม OMEGA เดิม (`css/styles.css`) โดยไม่กระทบไฟล์ที่ไม่เกี่ยวข้องและไม่ลบไฟล์เดิมใดๆ
