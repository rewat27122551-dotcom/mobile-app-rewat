<?php
/**
 * process_form.php - Vanilla PHP Form Handler สำหรับระบบ OMEGA OMS
 * -------------------------------------------------------------------------
 * หน้าที่ของไฟล์นี้:
 * 1. รับค่าข้อมูลจากฟอร์ม (HTTP POST) ทั้งจากหน้า index.html และ app.html
 * 2. ตรวจสอบความถูกต้องของข้อมูลฝั่ง Server (Server-Side Validation)
 * 3. ป้องกันช่องโหว่ XSS ด้วยการใช้ htmlspecialchars() ทุกครั้งที่แสดงผล
 * 4. แสดงผลข้อมูลที่ผู้ใช้ส่งมาในธีม OMEGA เดิม โดยไม่เชื่อมต่อฐานข้อมูล (No Database)
 *    และไม่อ้างว่าบันทึกข้อมูลลงฐานข้อมูลจริง
 */

// บังคับการเข้ารหัสตัวอักษรเป็น UTF-8 เพื่อรองรับภาษาไทย
header('Content-Type: text/html; charset=UTF-8');

/**
 * ฟังก์ชันช่วยแปลงอักขระพิเศษเป็น HTML Entities ด้วย htmlspecialchars()
 * เพื่อป้องกันการโจมตีแบบ Cross-Site Scripting (XSS)
 */
function safe_html($value): string {
    return htmlspecialchars((string)$value, ENT_QUOTES, 'UTF-8');
}

// ตรวจสอบว่ามีการส่งข้อมูลมาแบบ POST หรือไม่
$isPostRequest = ($_SERVER['REQUEST_METHOD'] === 'POST');
$formType      = isset($_POST['form_type']) ? trim((string)$_POST['form_type']) : '';

// ตัวแปรเก็บรายการข้อผิดพลาด (Errors) และข้อมูลที่ผ่านการตรวจสอบแล้ว (Cleaned Data)
$errors        = [];
$submittedData = [];
$matchedOrders = [];
$formTitle     = 'ผลลัพธ์การรับข้อมูลด้วย PHP';
$backUrl       = 'app.html';
$nextUrl       = '';
$nextLabel     = '';

if (!$isPostRequest) {
    $errors[] = 'ไม่อนุญาตให้เข้าถึงหน้านี้โดยตรง กรุณาส่งข้อมูลผ่านแบบฟอร์ม (HTTP POST) เท่านั้น';
} else {
    // แยกการตรวจสอบข้อมูลตามประเภทของฟอร์ม (form_type)
    switch ($formType) {

        // =====================================================================
        // กรณีที่ 1: ฟอร์มเข้าสู่ระบบ (จากหน้า index.html)
        // =====================================================================
        case 'login':
            $formTitle = 'ตรวจสอบข้อมูลฟอร์มเข้าสู่ระบบ (Login Form)';
            $backUrl   = 'index.html';

            $username = isset($_POST['username']) ? trim((string)$_POST['username']) : '';
            $password = isset($_POST['password']) ? trim((string)$_POST['password']) : '';
            $remember = isset($_POST['remember']) ? 'เลือกจดจำบัญชีไว้' : 'ไม่ได้เลือกจดจำบัญชี';

            // Server-Side Validation
            if ($username === '' || mb_strlen($username, 'UTF-8') < 3) {
                $errors[] = 'กรุณากรอก "อีเมล หรือ ชื่อผู้ใช้" อย่างน้อย 3 ตัวอักษร';
            }
            if ($password === '' || mb_strlen($password, 'UTF-8') < 4) {
                $errors[] = 'กรุณากรอก "รหัสผ่าน" อย่างน้อย 4 ตัวอักษร';
            }

            // จำลองการแยกบทบาท (RBAC) จากชื่อผู้ใช้ที่ส่งมา
            $lowerUser = strtolower($username);
            $detectedRole = 'customer';
            $roleLabel    = 'ลูกค้า (Customer)';
            if (strpos($lowerUser, 'admin') !== false) {
                $detectedRole = 'admin';
                $roleLabel    = 'แอดมิน / ฝ่ายขาย (Admin)';
            } elseif (strpos($lowerUser, 'warehouse') !== false || strpos($lowerUser, 'stock') !== false) {
                $detectedRole = 'warehouse';
                $roleLabel    = 'เจ้าหน้าที่คลังสินค้า (Warehouse)';
            }

            $maskedPassword = str_repeat('*', max(4, mb_strlen($password, 'UTF-8')));

            $submittedData = [
                'อีเมล / ชื่อผู้ใช้ที่ส่งมา' => $username,
                'รหัสผ่าน (ซ่อนอักขระ)'     => $maskedPassword . ' (ความยาว ' . mb_strlen($password, 'UTF-8') . ' ตัวอักษร)',
                'ตัวเลือกจดจำฉันไว้'        => $remember,
                'บทบาทจำลองที่ตรวจสอบได้'  => $roleLabel
            ];

            if (empty($errors)) {
                $nextUrl   = 'app.html?role=' . urlencode($detectedRole) . '&user=' . urlencode($username);
                $nextLabel = 'เข้าสู่หน้าระบบจัดการคำสั่งซื้อ (OMS) ในบทบาท ' . $roleLabel;
            }
            break;

        // =====================================================================
        // กรณีที่ 2: ฟอร์มสั่งซื้อสินค้าและแนบสลิปโอนเงิน (Checkout Form จาก app.html)
        // =====================================================================
        case 'checkout':
            $formTitle = 'ตรวจสอบข้อมูลฟอร์มสั่งซื้อและแจ้งชำระเงิน (Checkout Form)';
            $backUrl   = 'app.html?role=customer';

            $customerName    = isset($_POST['customer_name']) ? trim((string)$_POST['customer_name']) : '';
            $customerPhone   = isset($_POST['customer_phone']) ? trim((string)$_POST['customer_phone']) : '';
            $customerAddress = isset($_POST['customer_address']) ? trim((string)$_POST['customer_address']) : '';
            $transferBank    = isset($_POST['transfer_bank']) ? trim((string)$_POST['transfer_bank']) : '';
            $cartSummary     = isset($_POST['cart_summary']) ? trim((string)$_POST['cart_summary']) : 'ชุดเซ็ต A (หูฟังเกมมิ่ง OMEGA Pulse 7.1 RGB) x1';
            $totalAmount     = isset($_POST['total_amount']) ? trim((string)$_POST['total_amount']) : '590';

            // ทำความสะอาดเบอร์โทร (ลบขีด - ออกก่อนตรวจด้วย Regex)
            $cleanPhone = str_replace(['-', ' '], '', $customerPhone);

            // รายชื่อธนาคารที่อนุญาต
            $allowedBanks = [
                'ธนาคารกสิกรไทย (K+)',
                'ธนาคารไทยพาณิชย์ (SCB Easy)',
                'ธนาคารกรุงไทย (Krungthai NEXT)',
                'ธนาคารกรุงเทพ (Bualuang mBanking)'
            ];

            // 1. ตรวจชื่อผู้รับ
            if ($customerName === '' || mb_strlen($customerName, 'UTF-8') < 3) {
                $errors[] = 'ชื่อ-นามสกุลผู้รับต้องมีความยาวอย่างน้อย 3 ตัวอักษร';
            }

            // 2. ตรวจเบอร์โทรศัพท์ (ขึ้นต้นด้วย 0 ตามด้วยตัวเลขรวม 9-10 หลัก)
            if (!preg_match('/^0\d{8,9}$/', $cleanPhone)) {
                $errors[] = 'เบอร์โทรศัพท์ไม่ถูกต้อง (ต้องเป็นตัวเลขขึ้นต้นด้วย 0 จำนวน 9-10 หลัก)';
            }

            // 3. ตรวจที่อยู่จัดส่ง
            if ($customerAddress === '' || mb_strlen($customerAddress, 'UTF-8') < 10) {
                $errors[] = 'กรุณาระบุที่อยู่สำหรับจัดส่งพัสดุอย่างน้อย 10 ตัวอักษร';
            }

            // 4. ตรวจธนาคารที่โอนเงิน
            if ($transferBank === '' || !in_array($transferBank, $allowedBanks, true)) {
                $errors[] = 'กรุณาเลือกธนาคารที่โอนชำระเงินจากรายการที่กำหนด';
            }

            // 5. ตรวจไฟล์รูปภาพสลิปโอนเงิน ($_FILES)
            $slipFileDetails = 'ไม่ได้แนบไฟล์';
            if (!isset($_FILES['slip_file']) || $_FILES['slip_file']['error'] === UPLOAD_ERR_NO_FILE) {
                $errors[] = 'กรุณาแนบไฟล์รูปภาพหลักฐานการโอนเงิน (สลิป)';
            } elseif ($_FILES['slip_file']['error'] !== UPLOAD_ERR_OK) {
                $errors[] = 'เกิดข้อผิดพลาดในการอัปโหลดไฟล์สลิป (Error Code: ' . (int)$_FILES['slip_file']['error'] . ')';
            } else {
                $fileName = (string)$_FILES['slip_file']['name'];
                $fileSize = (int)$_FILES['slip_file']['size'];
                $fileExt  = strtolower(pathinfo($fileName, PATHINFO_EXTENSION));
                $allowedExts = ['jpg', 'jpeg', 'png', 'webp', 'gif'];

                if (!in_array($fileExt, $allowedExts, true)) {
                    $errors[] = 'ไฟล์สลิปต้องเป็นรูปภาพนามสกุล .jpg, .jpeg, .png, .webp หรือ .gif เท่านั้น';
                }
                if ($fileSize > 5 * 1024 * 1024) {
                    $errors[] = 'ขนาดไฟล์สลิปต้องไม่เกิน 5 MB';
                }

                $sizeKb = number_format($fileSize / 1024, 2);
                $slipFileDetails = $fileName . ' (ขนาด ' . $sizeKb . ' KB, ชนิด .' . $fileExt . ')';
            }

            $submittedData = [
                'ชื่อ-นามสกุลผู้รับ'       => $customerName,
                'เบอร์โทรศัพท์'            => $customerPhone,
                'ที่อยู่สำหรับจัดส่ง'       => $customerAddress,
                'รายการสินค้าที่สั่งซื้อ'  => $cartSummary,
                'ยอดชำระรวมสุทธิ'          => number_format((float)$totalAmount, 2) . ' บาท',
                'ธนาคารที่โอนชำระเงิน'     => $transferBank,
                'ข้อมูลไฟล์สลิปที่ส่งมา'   => $slipFileDetails,
                'สถานะคำสั่งซื้อจำลอง'     => 'Pending (รอแอดมินตรวจสอบสลิป)'
            ];
            break;

        // =====================================================================
        // กรณีที่ 3: ฟอร์มค้นหาและติดตามสถานะคำสั่งซื้อ (Customer Search Form)
        // =====================================================================
        case 'tracking_search':
            $formTitle = 'ตรวจสอบข้อมูลฟอร์มค้นหาคำสั่งซื้อ (Order Tracking Search)';
            $backUrl   = 'app.html?role=customer';

            $searchQuery = isset($_POST['search_query']) ? trim((string)$_POST['search_query']) : '';

            if ($searchQuery === '') {
                $errors[] = 'กรุณากรอกคำค้นหา (ชื่อลูกค้า เลขออเดอร์ หรือเบอร์โทรศัพท์) อย่างน้อย 1 ตัวอักษร';
            }

            // ข้อมูลจำลองในฝั่ง PHP Array สำหรับทดสอบการค้นหาโดยไม่ใช้ Database
            $mockOrders = [
                [
                    'order_id' => 'ORD-00123',
                    'customer' => 'คุณสมหญิง ใจดี',
                    'phone'    => '081-234-5678',
                    'items'    => 'ชุดเซ็ต A (หูฟังเกมมิ่ง OMEGA Pulse 7.1 RGB) x1',
                    'total'    => '590.00 บาท',
                    'status'   => 'Shipped (จัดส่งแล้ว)',
                    'tracking' => 'TH123456789'
                ],
                [
                    'order_id' => 'ORD-00124',
                    'customer' => 'คุณธนพล รักดี',
                    'phone'    => '089-876-5432',
                    'items'    => 'ชุดเซ็ต B + เมาส์ไร้สาย OMEGA x1',
                    'total'    => '1,180.00 บาท',
                    'status'   => 'Pending (รอตรวจสอบชำระเงิน)',
                    'tracking' => 'ยังไม่มีเลขพัสดุ'
                ],
                [
                    'order_id' => 'ORD-00125',
                    'customer' => 'คุณกมลชนก ศรีสุข',
                    'phone'    => '086-555-1212',
                    'items'    => 'ชุดเซ็ต A + แท่นวางหูฟัง OMEGA x1',
                    'total'    => '1,080.00 บาท',
                    'status'   => 'Confirmed (ชำระเงินแล้ว/ตัดสต็อก)',
                    'tracking' => 'รอคลังสินค้าแพ็กและออกเลขพัสดุ'
                ],
                [
                    'order_id' => 'ORD-00122',
                    'customer' => 'คุณวรเมธ พงศ์ไพศาล',
                    'phone'    => '082-111-9090',
                    'items'    => 'เมาส์ไร้สาย OMEGA Feather Superlight x2',
                    'total'    => '580.00 บาท',
                    'status'   => 'Delivered (นำส่งสำเร็จ)',
                    'tracking' => 'TH987654321'
                ]
            ];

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

            $matchedCount = count($matchedOrders);
            $submittedData = [
                'คำค้นหาที่ผู้ใช้ส่งมา' => $searchQuery,
                'ผลการค้นหาจาก PHP Array' => $matchedCount > 0
                    ? 'พบคำสั่งซื้อที่ตรงกันจำนวน ' . $matchedCount . ' รายการ (จากทั้งหมด ' . count($mockOrders) . ' รายการ)'
                    : 'ไม่พบคำสั่งซื้อที่ตรงกับคำค้นหานี้ในชุดข้อมูล PHP Array'
            ];
            break;

        // =====================================================================
        // กรณีที่ 4: ฟอร์มอัปเดตสถานะและบันทึกเลขพัสดุ (Admin / Warehouse Form)
        // =====================================================================
        case 'update_order':
            $formTitle = 'ตรวจสอบข้อมูลฟอร์มอัปเดตสถานะ & เลขพัสดุ (Admin / Warehouse)';
            $actorRole = isset($_POST['actor_role']) ? trim((string)$_POST['actor_role']) : 'warehouse';
            $backUrl   = 'app.html?role=' . urlencode($actorRole);

            $orderId        = isset($_POST['order_id']) ? trim((string)$_POST['order_id']) : '';
            $orderStatus    = isset($_POST['order_status']) ? trim((string)$_POST['order_status']) : 'Shipped';
            $trackingNumber = isset($_POST['tracking_number']) ? strtoupper(trim((string)$_POST['tracking_number'])) : '';

            $allowedStatuses = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

            if ($orderId === '') {
                $errors[] = 'ไม่พบรหัสคำสั่งซื้อ (Order ID) ที่ต้องการอัปเดต';
            }

            if (!in_array($orderStatus, $allowedStatuses, true)) {
                $errors[] = 'สถานะคำสั่งซื้อที่เลือกไม่อยู่ในลำดับ Workflow ที่ระบบกำหนด';
            }

            // หากเลือกสถานะเป็น Shipped (จัดส่งแล้ว) ต้องกรอกรหัสพัสดุ 8-15 หลัก
            if ($orderStatus === 'Shipped') {
                if ($trackingNumber === '' || !preg_match('/^[A-Z0-9]{8,15}$/', $trackingNumber)) {
                    $errors[] = 'รหัสพัสดุ (Tracking Number) สำหรับสถานะจัดส่งแล้ว ต้องเป็นตัวอักษรภาษาอังกฤษหรือตัวเลข 8-15 หลัก (เช่น TH123456789)';
                }
            }

            $submittedData = [
                'รหัสคำสั่งซื้อ (Order ID)'      => '#' . $orderId,
                'บทบาทผู้ส่งฟอร์ม'               => strtoupper($actorRole),
                'สถานะที่ต้องการเปลี่ยน'          => $orderStatus,
                'รหัสพัสดุ (Tracking Number)'    => $trackingNumber !== '' ? $trackingNumber : 'ไม่ได้ระบุ',
                'การแจ้งเตือนอัตโนมัติ (จำลอง)'  => 'เตรียมส่งข้อความแจ้งเตือนลูกค้าเมื่อเปลี่ยนเป็นสถานะ ' . $orderStatus
            ];
            break;

        default:
            $errors[] = 'ไม่ทราบประเภทของแบบฟอร์มที่ส่งมา (Invalid form_type)';
            break;
    }
}
?>
<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title><?php echo safe_html($formTitle); ?> - OMEGA PHP Handler</title>
  <link rel="stylesheet" href="css/styles.css" />
</head>
<body>
  <!-- แถบแจ้งสถานะ PHP Server-Side Mock Mode (ห้ามอ้างว่าบันทึกลงฐานข้อมูลจริง) -->
  <div class="mock-banner" role="status">
    <span class="mock-badge">PHP Server-Side Handler</span>
    <span>ประมวลผลด้วย Vanilla PHP เท่านั้น — ยังไม่ได้เชื่อมต่อ MySQL / Database และไม่ได้บันทึกข้อมูลจริง</span>
  </div>

  <!-- กรอบแอปมือถือ OMEGA Gaming & Gadget Store (คง UI เดิม 100%) -->
  <div class="phone-shell">
    <header class="omega-hero" style="padding: 16px 20px 36px;">
      <div class="hero-top-bar">
        <span>9:41</span>
        <div class="hero-status-icons" aria-hidden="true">
          <span>&#9679;&#9679;&#9679;&#9679;</span>
          <span>PHP 8+</span>
          <span>&#128267;</span>
        </div>
      </div>

      <div class="hero-main-row">
        <div class="hero-brand-col">
          <div class="omega-title" style="font-size: 1.65rem;">OMEGA</div>
          <div class="omega-subtitle" style="margin-bottom: 4px;">PHP Form Processor (No Database)</div>
          <div class="omega-tagline" style="font-size: 0.74rem; padding: 4px 10px;">
            ตรวจสอบข้อมูลฝั่ง Server ด้วย Vanilla PHP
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
          <h2><?php echo safe_html($formTitle); ?></h2>
          <p>แสดงผลข้อมูลที่รับจาก <code>$_POST</code> และผ่าน <code>htmlspecialchars()</code></p>
        </div>
        <a href="<?php echo safe_html($backUrl); ?>" class="profile-pill" style="text-decoration: none;">
          &#8592; ย้อนกลับ
        </a>
      </div>

      <main class="app-container">
        <!-- กล่องชี้แจงข้อกำหนดสำคัญ: ยังไม่มีการบันทึกข้อมูลลงฐานข้อมูลจริง -->
        <div class="sim-toast show" role="alert">
          <div class="sim-toast-title">
            <span>สถานะการประมวลผลฝั่ง Server (Vanilla PHP)</span>
          </div>
          <div>
            ข้อมูลด้านล่างถูกส่งมาจากฟอร์มผ่าน HTTP POST และผ่านการตรวจสอบความถูกต้อง (Server-Side Validation) ในไฟล์ <code>process_form.php</code> เรียบร้อยแล้ว
            <strong>หมายเหตุ: ข้อมูลนี้เป็นการแสดงผลเพื่อตรวจสอบค่าที่ผู้ใช้ส่งมาเท่านั้น ยังไม่ได้ถูกบันทึกลงฐานข้อมูล MySQL จริง</strong>
          </div>
        </div>

        <?php if (!empty($errors)): ?>
          <!-- กรณีพบข้อผิดพลาดจากการตรวจสอบฝั่ง Server (Server-Side Validation Failed) -->
          <div class="card" style="border-color: var(--danger); background: #fff5f5;">
            <div class="card-header">
              <h3 class="card-title" style="color: var(--danger);">
                &#10060; พบข้อผิดพลาดจากการตรวจสอบข้อมูลฝั่ง Server (<?php echo count($errors); ?> รายการ)
              </h3>
              <span class="status-badge status-Cancelled">ไม่ผ่านเกณฑ์</span>
            </div>
            <ul style="padding-left: 20px; font-size: 0.88rem; color: #991b1b; margin-bottom: 12px;">
              <?php foreach ($errors as $err): ?>
                <li style="margin-bottom: 4px;"><?php echo safe_html($err); ?></li>
              <?php endforeach; ?>
            </ul>
            <a href="<?php echo safe_html($backUrl); ?>" class="btn btn-danger btn-block">
              &#8592; กลับไปแก้ไขข้อมูลในแบบฟอร์ม
            </a>
          </div>
        <?php else: ?>
          <!-- กรณีข้อมูลผ่านการตรวจสอบฝั่ง Server (Server-Side Validation Passed) -->
          <div class="card" style="border-color: var(--success);">
            <div class="card-header">
              <h3 class="card-title" style="color: #047857;">
                &#9989; ข้อมูลผ่านการตรวจสอบฝั่ง Server เรียบร้อย
              </h3>
              <span class="status-badge status-Delivered">Valid Input</span>
            </div>
            <p style="font-size: 0.82rem; color: var(--text-muted);">
              รายการข้อมูลที่ PHP ได้รับจากผู้ใช้ (ป้องกัน XSS ด้วย <code>htmlspecialchars</code> ทุกฟิลด์):
            </p>
          </div>
        <?php endif; ?>

        <?php if (!empty($submittedData)): ?>
          <!-- ตารางแสดงข้อมูลที่ผู้ใช้ส่งมาจากฟอร์ม -->
          <div class="card">
            <h3 class="card-title" style="margin-bottom: 10px;">ข้อมูลที่ผู้ใช้ส่งมา (Submitted Form Data)</h3>
            <?php foreach ($submittedData as $label => $val): ?>
              <div class="info-row" style="padding: 6px 0; border-bottom: 1px solid var(--border-soft);">
                <span class="info-label"><?php echo safe_html($label); ?>:</span>
                <span class="info-value" style="max-width: 62%; word-break: break-word;">
                  <?php echo safe_html($val); ?>
                </span>
              </div>
            <?php endforeach; ?>
          </div>
        <?php endif; ?>

        <?php if (!empty($matchedOrders)): ?>
          <!-- แสดงรายการคำสั่งซื้อที่ค้นพบทั้งหมดจาก PHP Array -->
          <?php foreach ($matchedOrders as $ord): ?>
            <div class="card">
              <div class="card-header">
                <h3 class="card-title">#<?php echo safe_html($ord['order_id']); ?> — <?php echo safe_html($ord['customer']); ?></h3>
              </div>
              <div class="info-row"><span class="info-label">เบอร์โทรศัพท์:</span><span class="info-value"><?php echo safe_html($ord['phone']); ?></span></div>
              <div class="info-row"><span class="info-label">รายการสินค้า:</span><span class="info-value" style="max-width: 62%;"><?php echo safe_html($ord['items']); ?></span></div>
              <div class="info-row"><span class="info-label">ยอดรวม:</span><span class="info-value" style="color: var(--primary);"><?php echo safe_html($ord['total']); ?></span></div>
              <div class="info-row"><span class="info-label">สถานะปัจจุบัน:</span><span class="info-value"><?php echo safe_html($ord['status']); ?></span></div>
              <div class="info-row"><span class="info-label">เลขพัสดุ:</span><span class="info-value"><?php echo safe_html($ord['tracking']); ?></span></div>
            </div>
          <?php endforeach; ?>
        <?php endif; ?>

        <!-- ปุ่มดำเนินการต่อ / กลับสู่หน้าฟอร์มเดิม -->
        <div style="display: flex; flex-direction: column; gap: 10px; margin-top: 14px;">
          <?php if ($nextUrl !== '' && empty($errors)): ?>
            <a href="<?php echo safe_html($nextUrl); ?>" class="btn-omega-glossy" style="text-decoration: none;">
              <span>&#10162;</span>
              <span><?php echo safe_html($nextLabel); ?></span>
            </a>
          <?php endif; ?>

          <a href="<?php echo safe_html($backUrl); ?>" class="btn btn-outline btn-block">
            &#8592; กลับไปยังหน้าฟอร์มเดิม (<?php echo safe_html($backUrl); ?>)
          </a>
        </div>
      </main>
    </div>
  </div>
</body>
</html>
