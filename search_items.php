<?php
/**
 * search_items.php - หน้าค้นหารายการสินค้าจาก PHP Array (No Framework, No Database)
 * -------------------------------------------------------------------------
 * หน้าที่ของไฟล์นี้:
 * 1. เก็บรายการสินค้าจำลองในรูปแบบ PHP Array (สอดคล้องกับ js/mock-data.js)
 * 2. รับคำค้นหาผ่าน HTTP GET (?q=...) เพื่อค้นหาจากชื่อสินค้าแบบไม่ต้องพิมพ์ครบทั้งคำ
 *    (Partial Match & Case-Insensitive รองรับภาษาไทย UTF-8 ด้วย mb_stripos)
 * 3. ป้องกันช่องโหว่ XSS ด้วย htmlspecialchars() ทุกจุดที่แสดงผล
 * 4. คงโครงสร้าง Mobile-First UI ธีม OMEGA (css/styles.css) เดิมทั้งหมด
 */

header('Content-Type: text/html; charset=UTF-8');

/**
 * แปลงอักขระพิเศษเป็น HTML Entities เพื่อป้องกัน XSS
 */
function safe_html($value): string {
    return htmlspecialchars((string)$value, ENT_QUOTES, 'UTF-8');
}

/**
 * แปลงข้อความเป็นตัวพิมพ์เล็กอย่างปลอดภัย (รองรับ UTF-8)
 */
function to_lower_utf8(string $value): string {
    if (function_exists('mb_strtolower')) {
        return mb_strtolower($value, 'UTF-8');
    }
    return strtolower($value);
}

/**
 * ตรวจสอบว่าข้อความมีคำค้นหาอยู่ภายในหรือไม่ (ไม่สนตัวพิมพ์เล็ก-ใหญ่ รองรับ UTF-8 ภาษาไทย)
 */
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

// รับคำค้นหาจากช่องค้นหา (HTTP GET)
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

// คำค้นหาแนะนำสำหรับแตะทดสอบบนมือถือได้ทันที
$quickKeywords = ['', 'หูฟัง', 'เมาส์', 'ชุดเซ็ต', 'OMEGA'];
?>
<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>ค้นหาสินค้า (PHP Array) - OMEGA Gaming &amp; Gadget Store</title>
  <link rel="stylesheet" href="css/styles.css" />
</head>
<body>
  <!-- แถบแจ้งสถานะ PHP Array Mode (ไม่ใช้ฐานข้อมูล) -->
  <div class="mock-banner" role="status">
    <span class="mock-badge">PHP Array Search</span>
    <span>ค้นหารายการสินค้าจาก PHP Array โดยตรง — ยังไม่ได้เชื่อมต่อฐานข้อมูล (No Database)</span>
  </div>

  <!-- กรอบแอปมือถือ OMEGA Gaming & Gadget Store (คง Mobile-First UI เดิม) -->
  <div class="phone-shell">
    <header class="omega-hero" style="padding: 14px 20px 34px;">
      <div class="hero-top-bar">
        <span>9:41</span>
        <div class="hero-status-icons" aria-hidden="true">
          <span>&#9679;&#9679;&#9679;&#9679;</span>
          <span>PHP</span>
          <span>&#128267;</span>
        </div>
      </div>

      <div class="hero-main-row">
        <div class="hero-brand-col">
          <div class="omega-title" style="font-size: 1.55rem;">OMEGA</div>
          <div class="omega-subtitle" style="margin-bottom: 4px;">Gaming &amp; Gadget Store — ค้นหาสินค้า</div>
          <div class="omega-tagline" style="font-size: 0.72rem; padding: 4px 9px;">
            ค้นหาจากชื่อสินค้าใน PHP Array แบบไม่ต้องพิมพ์ครบทั้งคำ
          </div>
        </div>
      </div>

      <div class="cyber-stripes-top" aria-hidden="true">
        <span></span><span></span><span></span>
      </div>
    </header>

    <div class="hero-wave-divider">
      <div class="sub-header-bar">
        <div class="sub-header-info">
          <h2>ค้นหารายการสินค้า (PHP Array)</h2>
          <p>ค้นจากชื่อสินค้าบางส่วน (Partial Name Match)</p>
        </div>
        <a href="app.html?role=customer" class="profile-pill" style="text-decoration: none;">
          &#8592; หน้าร้าน
        </a>
      </div>

      <main class="app-container">
        <!-- ฟอร์มช่องค้นหารายการจาก PHP Array -->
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

        <!-- ปุ่มคำค้นด่วนสำหรับทดสอบบนหน้าจอมือถือ -->
        <div class="filter-pills" aria-label="คำค้นหาแนะนำ">
          <?php foreach ($quickKeywords as $qk): ?>
            <?php
              $isActive = ($qk === '' && $keyword === '') || ($qk !== '' && to_lower_utf8($keyword) === to_lower_utf8($qk));
              $pillUrl  = $qk === '' ? 'search_items.php' : 'search_items.php?q=' . urlencode($qk);
              $pillText = $qk === '' ? 'ทั้งหมด' : $qk;
            ?>
            <a
              href="<?php echo safe_html($pillUrl); ?>"
              class="filter-pill <?php echo $isActive ? 'active' : ''; ?>"
              style="text-decoration: none;"
            >
              <?php echo safe_html($pillText); ?>
            </a>
          <?php endforeach; ?>
        </div>

        <!-- สรุปจำนวนผลลัพธ์การค้นหา -->
        <div class="section-title" style="font-size: 0.92rem;">
          <span>
            <?php if ($keyword === ''): ?>
              แสดงสินค้าทั้งหมด (<?php echo $matchedCount; ?> รายการ)
            <?php else: ?>
              ผลการค้นหา "<?php echo safe_html($keyword); ?>"
            <?php endif; ?>
          </span>
          <span class="status-badge <?php echo $matchedCount > 0 ? 'status-Delivered' : 'status-Cancelled'; ?>">
            พบ <?php echo $matchedCount; ?> / <?php echo $totalProducts; ?> รายการ
          </span>
        </div>

        <!-- แสดงรายการสินค้าที่ตรงกับคำค้นหา -->
        <?php if ($matchedCount === 0): ?>
          <div class="card" style="text-align: center; padding: 26px 16px;">
            <div style="font-size: 2rem; margin-bottom: 8px;" aria-hidden="true">&#128269;</div>
            <h3 class="card-title" style="margin-bottom: 6px;">
              ไม่พบรายการสินค้าที่ชื่อตรงกับ "<?php echo safe_html($keyword); ?>"
            </h3>
            <p style="font-size: 0.84rem; color: var(--text-muted); margin-bottom: 14px;">
              ลองพิมพ์คำสั้นๆ เช่น <strong>หูฟัง</strong>, <strong>เมาส์</strong>, <strong>ชุดเซ็ต</strong> หรือ <strong>OMEGA</strong>
            </p>
            <a href="search_items.php" class="btn btn-primary btn-sm">
              แสดงสินค้าทั้งหมด (<?php echo $totalProducts; ?> รายการ)
            </a>
          </div>
        <?php else: ?>
          <div class="product-grid">
            <?php foreach ($filteredProducts as $item): ?>
              <article class="card product-card">
                <div>
                  <div class="product-icon-banner">
                    <span style="font-size: 1.8rem;" aria-hidden="true"><?php echo safe_html($item['icon']); ?></span>
                    <div style="text-align: right;">
                      <div style="font-size: 0.72rem; font-weight: 700; opacity: 0.9;">
                        <?php echo safe_html($item['category']); ?>
                      </div>
                      <span class="stock-tag">สต็อก: <strong><?php echo (int)$item['stock']; ?></strong> ชิ้น</span>
                    </div>
                  </div>
                  <h3 class="card-title" style="margin-bottom: 4px;">
                    <?php echo safe_html($item['name']); ?>
                  </h3>
                  <div style="font-size: 0.74rem; color: var(--text-muted); margin-bottom: 6px;">
                    รหัสสินค้า: <?php echo safe_html($item['id']); ?> | SKU: <?php echo safe_html($item['sku']); ?>
                  </div>
                  <p style="font-size: 0.82rem; color: var(--text-muted); margin-bottom: 12px;">
                    <?php echo safe_html($item['description']); ?>
                  </p>
                </div>
                <div>
                  <div class="divider"></div>
                  <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px;">
                    <span class="product-price"><?php echo number_format((int)$item['price']); ?> บาท</span>
                    <a href="app.html?role=customer" class="btn btn-primary btn-sm">
                      ไปที่หน้าร้านเพื่อสั่งซื้อ &#8594;
                    </a>
                  </div>
                </div>
              </article>
            <?php endforeach; ?>
          </div>
        <?php endif; ?>
      </main>
    </div>
  </div>

  <!-- Bottom Navigation คงรูปแบบเดียวกับ app.html -->
  <nav class="bottom-nav" aria-label="เมนูนำทางหลักด้านล่าง">
    <a href="app.html?role=customer" class="nav-item" style="text-decoration: none;">
      <span class="nav-icon">&#127968;</span>
      <span>หน้าแรก</span>
    </a>
    <a href="search_items.php" class="nav-item active" style="text-decoration: none;">
      <span class="nav-icon">&#128269;</span>
      <span>ค้นหา (PHP)</span>
    </a>
    <a href="app.html?role=admin" class="nav-item" style="text-decoration: none;">
      <span class="nav-icon">&#128203;</span>
      <span>แอดมิน</span>
    </a>
    <a href="index.html" class="nav-item" style="text-decoration: none;">
      <span class="nav-icon">&#128682;</span>
      <span>ออกจากระบบ</span>
    </a>
  </nav>
</body>
</html>
