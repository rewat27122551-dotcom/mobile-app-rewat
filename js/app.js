/**
 * app.js
 * ระบบจัดการคำสั่งซื้อออนไลน์ (OMS) - โทนสีม่วงเข้ม ม่วงนีออน ขาว และฟ้าอ่อน (Anime Gaming Theme)
 * รักษาฟังก์ชันการทำงานเดิมทั้งหมด 100% พร้อมเพิ่ม Sidebar, Notification Bell, Quick Add to Cart,
 * ส่วนลดตะกร้าสินค้า, ข้อมูลคำสั่งซื้อในหน้าติดตาม และขั้นตอนการจัดส่งในหน้ารายละเอียดคำสั่งซื้อ
 */

const AppState = {
  currentScreen: "home", // 'login' | 'home' | 'product-detail' | 'cart' | 'tracking' | 'admin-overview' | 'admin-order-detail' | 'admin-inventory'
  role: "customer", // 'customer' | 'admin' | 'warehouse'
  selectedCategory: "ALL",
  selectedProductId: "PRD-002", // ค่าเริ่มต้น EWEADN Gaming Mouse รุ่น G305 / Q13
  selectedThumbIdx: 0,
  detailQty: 1,
  products: structuredClone(MOCK_PRODUCTS),
  orders: structuredClone(INITIAL_MOCK_ORDERS),
  notifications: structuredClone(MOCK_NOTIFICATIONS),
  cart: [
    {
      productId: "PRD-001",
      name: "Smart Head Phone (หูฟังสมาร์ท ซาวเบส)",
      price: 3590,
      qty: 1,
      image: SVG_HEADPHONE
    },
    {
      productId: "PRD-002",
      name: "EWEADN Gaming Mouse รุ่น G305 / Q13",
      price: 290,
      qty: 1,
      image: SVG_GAMING_MOUSE
    }
  ],
  trackingQuery: "ORD-00124",
  selectedAdminOrderId: "ORD-00123",
  uploadedSlipData: null
};

document.addEventListener("DOMContentLoaded", () => {
  initMascotArtwork();
  initQuickNav();
  initResponsiveToggle();
  initNotificationEvents();
  initLoginEvents();
  initHomeEvents();
  initCartEvents();
  initTrackingEvents();
  initModalEvents();
  renderScreen();
});

/* =========================================================
 * 0. โหลดภาพประกอบแนวอนิเมะเกมมิ่ง + ระบบแจ้งเตือน (Notifications)
 * ========================================================= */
function initMascotArtwork() {
  const mascotIds = ["sidebarMascotImg", "loginMascotImg", "heroMascotImg"];
  mascotIds.forEach((id) => {
    const el = document.getElementById(id);
    if (el && typeof SVG_ANIME_GAMER_MASCOT !== "undefined") {
      el.src = SVG_ANIME_GAMER_MASCOT;
    }
  });
}

function initResponsiveToggle() {
  const toggleBtn = document.getElementById("toggleResponsiveModeBtn");
  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      document.body.classList.toggle("wide-responsive-mode");
      const isWide = document.body.classList.contains("wide-responsive-mode");
      showToast(
        isWide
          ? "สลับเป็นโหมดเต็มหน้าจอ Responsive (สำหรับแท็บเล็ตและคอมพิวเตอร์)"
          : "สลับเป็นโหมดกรอบสมาร์ตโฟน (Mobile Frame)"
      );
    });
  }
}

function initNotificationEvents() {
  const bellBtn = document.getElementById("notifBellBtn");
  const panel = document.getElementById("notifDropdownPanel");
  const markReadBtn = document.getElementById("markAllReadBtn");

  if (bellBtn && panel) {
    bellBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      panel.classList.toggle("open");
      renderNotifications();
    });

    document.addEventListener("click", (e) => {
      if (!panel.contains(e.target) && e.target !== bellBtn) {
        panel.classList.remove("open");
      }
    });
  }

  if (markReadBtn) {
    markReadBtn.addEventListener("click", () => {
      AppState.notifications.forEach((n) => (n.unread = false));
      renderNotifications();
      showToast("ทำเครื่องหมายว่าอ่านการแจ้งเตือนทั้งหมดแล้ว");
    });
  }

  renderNotifications();
}

function renderNotifications() {
  const badge = document.getElementById("notifBadgeCount");
  const listEl = document.getElementById("notifListContainer");
  const unreadCount = AppState.notifications.filter((n) => n.unread).length;

  if (badge) {
    badge.textContent = unreadCount;
    badge.style.display = unreadCount > 0 ? "inline-block" : "none";
  }

  if (listEl) {
    listEl.innerHTML = AppState.notifications
      .slice(0, 4)
      .map(
        (n) => `
        <div class="notif-item" style="opacity: ${n.unread ? "1" : "0.75"};">
          <div style="font-weight: 700; color: var(--purple-dark);">${n.unread ? "🟣 " : ""}${n.title}</div>
          <div style="color: var(--text-dark); margin: 2px 0;">${n.desc}</div>
          <div style="font-size: 0.68rem; color: var(--text-gray);">${n.time}</div>
        </div>
      `
      )
      .join("");
  }
}

function pushNotification(title, desc) {
  AppState.notifications.unshift({
    id: `NTF-${Date.now()}`,
    title,
    desc,
    time: "เมื่อสักครู่",
    unread: true
  });
  renderNotifications();
}

/* =========================================================
 * 1. ระบบสลับหน้าจอ (Navigation), Sidebar & Bottom Bar
 * ========================================================= */
function initQuickNav() {
  document.querySelectorAll("[data-goto-screen]").forEach((btn) => {
    btn.addEventListener("click", () => {
      navigateTo(btn.dataset.gotoScreen);
    });
  });
}

function navigateTo(screenName) {
  AppState.currentScreen = screenName;

  if (
    (screenName === "admin-overview" ||
      screenName === "admin-order-detail" ||
      screenName === "admin-inventory") &&
    AppState.role === "customer"
  ) {
    AppState.role = "admin";
  }

  renderScreen();
}

function renderScreen() {
  // อัปเดตปุ่มลัดด้านบน และปุ่มใน Sidebar
  document.querySelectorAll("[data-goto-screen]").forEach((btn) => {
    if (
      btn.classList.contains("quick-screen-btn") ||
      btn.classList.contains("sidebar-nav-btn")
    ) {
      btn.classList.toggle("active", btn.dataset.gotoScreen === AppState.currentScreen);
    }
  });

  // อัปเดตจำนวนสินค้าในตะกร้าบน Sidebar
  const sidebarCartBadge = document.getElementById("sidebarCartBadge");
  if (sidebarCartBadge) {
    const cartCount = AppState.cart.reduce((sum, i) => sum + i.qty, 0);
    sidebarCartBadge.textContent = cartCount;
  }

  // อัปเดตป้ายบทบาท
  const roleBadge = document.getElementById("currentRoleBadge");
  if (roleBadge) {
    const roleMap = {
      customer: "ลูกค้า (Customer)",
      admin: "แอดมิน (Admin)",
      warehouse: "คลังสินค้า (Warehouse)"
    };
    roleBadge.textContent = `สถานะปัจจุบัน: ${roleMap[AppState.role] || AppState.role}`;
  }

  // ซ่อนทุกหน้าจอแล้วเปิดเฉพาะหน้าจอที่เลือก
  document.querySelectorAll(".screen-view").forEach((sec) => sec.classList.remove("active"));
  const targetEl = document.getElementById(`screen-${AppState.currentScreen}`);
  if (targetEl) {
    targetEl.classList.add("active");
  }

  // เรนเดอร์ข้อมูลตามหน้าจอ
  if (AppState.currentScreen === "home") renderHomeScreen();
  if (AppState.currentScreen === "product-detail") renderProductDetailScreen();
  if (AppState.currentScreen === "cart") renderCartScreen();
  if (AppState.currentScreen === "tracking") renderTrackingScreen();
  if (AppState.currentScreen === "admin-overview") renderAdminOverviewScreen();
  if (AppState.currentScreen === "admin-order-detail") renderAdminOrderDetailScreen();
  if (AppState.currentScreen === "admin-inventory") renderAdminInventoryScreen();

  renderPhoneBottomNav();
}

function renderPhoneBottomNav() {
  const nav = document.getElementById("phoneBottomNav");
  const isAdminScreen =
    AppState.currentScreen.startsWith("admin-") ||
    (AppState.currentScreen === "login" && AppState.role !== "customer");

  const cartTotalQty = AppState.cart.reduce((sum, i) => sum + i.qty, 0);

  if (!isAdminScreen) {
    const items = [
      {
        id: "home",
        icon: "🏠",
        label: "หน้าแรก",
        active: AppState.currentScreen === "home"
      },
      {
        id: "product-detail",
        icon: "⊞",
        label: "หมวดหมู่",
        active: AppState.currentScreen === "product-detail"
      },
      {
        id: "cart",
        icon: "🛒",
        label: "ตะกร้า",
        badge: cartTotalQty,
        active: AppState.currentScreen === "cart"
      },
      {
        id: "tracking",
        icon: "👤",
        label: "บัญชี",
        active: AppState.currentScreen === "tracking" || AppState.currentScreen === "login"
      }
    ];

    nav.innerHTML = items
      .map(
        (item) => `
        <button type="button" class="p-nav-item ${item.active ? "active" : ""}" data-nav-target="${item.id}">
          <span class="p-nav-icon">${item.icon}</span>
          <span>${item.label}</span>
          ${item.badge ? `<span class="p-nav-badge">${item.badge}</span>` : ""}
        </button>
      `
      )
      .join("");
  } else {
    const items = [
      {
        id: "admin-overview",
        icon: "📊",
        label: "ภาพรวม",
        active: AppState.currentScreen === "admin-overview"
      },
      {
        id: "admin-order-detail",
        icon: "📋",
        label: "คำสั่งซื้อ",
        active: AppState.currentScreen === "admin-order-detail"
      },
      {
        id: "admin-inventory",
        icon: "📦",
        label: "สินค้า",
        active: AppState.currentScreen === "admin-inventory"
      },
      {
        id: "login",
        icon: "🎚️",
        label: "ตั้งค่า",
        active: AppState.currentScreen === "login"
      }
    ];

    nav.innerHTML = items
      .map(
        (item) => `
        <button type="button" class="p-nav-item ${item.active ? "active" : ""}" data-nav-target="${item.id}">
          <span class="p-nav-icon">${item.icon}</span>
          <span>${item.label}</span>
        </button>
      `
      )
      .join("");
  }

  nav.querySelectorAll("[data-nav-target]").forEach((btn) => {
    btn.addEventListener("click", () => navigateTo(btn.dataset.navTarget));
  });
}

/* =========================================================
 * 2. หน้าเข้าสู่ระบบ (Login Screen + Form Validation)
 * ========================================================= */
function initLoginEvents() {
  const roleButtons = document.querySelectorAll("[data-login-role]");
  roleButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const role = btn.dataset.loginRole;
      AppState.role = role;
      roleButtons.forEach((b) => b.classList.toggle("active", b.dataset.loginRole === role));

      const userInp = document.getElementById("loginUsername");
      if (role === "customer") userInp.value = "0812345678";
      if (role === "admin") userInp.value = "admin_than";
      if (role === "warehouse") userInp.value = "warehouse_01";
    });
  });

  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const userInp = document.getElementById("loginUsername");
      const passInp = document.getElementById("loginPassword");
      const errUser = document.getElementById("errLoginUsername");
      const errPass = document.getElementById("errLoginPassword");

      let valid = true;
      if (userInp.value.trim().length < 3) {
        userInp.classList.add("input-error");
        errUser.textContent = "กรุณากรอกชื่อผู้ใช้หรือเบอร์โทรศัพท์อย่างน้อย 3 ตัวอักษร";
        errUser.classList.add("visible");
        valid = false;
      } else {
        userInp.classList.remove("input-error");
        errUser.classList.remove("visible");
      }

      if (passInp.value.trim().length < 4) {
        passInp.classList.add("input-error");
        errPass.textContent = "กรุณากรอกรหัสผ่านอย่างน้อย 4 ตัวอักษร";
        errPass.classList.add("visible");
        valid = false;
      } else {
        passInp.classList.remove("input-error");
        errPass.classList.remove("visible");
      }

      if (!valid) return;

      showToast(
        `[โหมดจำลอง Frontend] จำลองการเข้าสู่ระบบในบทบาท "${AppState.role}" (ยังไม่มีการตรวจสอบสิทธิ์กับ Backend จริง)`
      );

      if (AppState.role === "customer") {
        navigateTo("home");
      } else {
        navigateTo("admin-overview");
      }
    });
  }
}

/* =========================================================
 * 3. หน้าจอที่ 1: หน้าหลัก (Home Screen)
 * - การ์ดสินค้ามีป้ายราคา (Price Badge) และปุ่มเพิ่มลงตะกร้าโดยตรง
 * ========================================================= */
function initHomeEvents() {
  const catButtons = document.querySelectorAll("#homeCategoryRow [data-cat]");
  const resetBtn = document.getElementById("resetCategoryBtn");

  catButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = btn.dataset.cat;
      AppState.selectedCategory = AppState.selectedCategory === cat ? "ALL" : cat;
      renderHomeScreen();
    });
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      AppState.selectedCategory = "ALL";
      renderHomeScreen();
    });
  }
}

function renderHomeScreen() {
  const catButtons = document.querySelectorAll("#homeCategoryRow [data-cat]");
  catButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.cat === AppState.selectedCategory);
  });

  const resetBtn = document.getElementById("resetCategoryBtn");
  if (resetBtn) {
    resetBtn.style.display = AppState.selectedCategory === "ALL" ? "none" : "inline-block";
  }

  const grid = document.getElementById("popularProductsGrid");
  const list = AppState.products.filter(
    (p) => AppState.selectedCategory === "ALL" || p.category === AppState.selectedCategory
  );

  grid.innerHTML = list
    .map(
      (p) => `
      <div class="popular-card">
        <div>
          ${p.badge ? `<span class="card-cyber-badge">${p.badge}</span>` : ""}
          <img src="${p.image}" alt="${p.name}" data-open-product="${p.id}" />
          <div class="popular-card-title" data-open-product="${p.id}">
            ${p.shortName.replace("\n", "<br/>")}
          </div>
        </div>
        <div class="popular-card-footer">
          <span class="price-badge-tag">฿${p.price.toLocaleString()} บาท</span>
          <button type="button" class="btn-card-quick-add" data-quick-add="${p.id}">
            🛒 + เพิ่มลงตะกร้า
          </button>
        </div>
      </div>
    `
    )
    .join("");

  // คลิกที่รูปหรือชื่อสินค้าเพื่อเปิดดูรายละเอียดสินค้า
  grid.querySelectorAll("[data-open-product]").forEach((el) => {
    el.addEventListener("click", () => {
      AppState.selectedProductId = el.dataset.openProduct;
      AppState.selectedThumbIdx = 0;
      AppState.detailQty = 1;
      navigateTo("product-detail");
    });
  });

  // คลิกปุ่ม "+ เพิ่มลงตะกร้า" บนการ์ดหน้าหลัก
  grid.querySelectorAll("[data-quick-add]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const prod = AppState.products.find((item) => item.id === btn.dataset.quickAdd);
      if (prod) {
        addItemToCart(prod, 1);
        showToast(`เพิ่ม "${prod.name}" ลงตะกร้าแล้ว`);
        renderScreen();
      }
    });
  });
}

/* =========================================================
 * 4. หน้าจอที่ 2: รายละเอียดสินค้า (Product Detail)
 * ========================================================= */
function renderProductDetailScreen() {
  const p =
    AppState.products.find((item) => item.id === AppState.selectedProductId) ||
    AppState.products[1];
  const box = document.getElementById("productDetailContent");
  const activeImg = (p.thumbs && p.thumbs[AppState.selectedThumbIdx]) || p.image;

  box.innerHTML = `
    <img src="${activeImg}" alt="${p.name}" class="detail-main-img" />

    <div class="detail-thumbs-row">
      ${(p.thumbs || [p.image])
        .map(
          (tUrl, idx) => `
          <img
            src="${tUrl}"
            alt="รูปย่อที่ ${idx + 1}"
            class="detail-thumb ${idx === AppState.selectedThumbIdx ? "active" : ""}"
            data-thumb-idx="${idx}"
          />
        `
        )
        .join("")}
    </div>

    <div class="detail-glass-panel">
      <div class="detail-title">${p.name}</div>
      <div class="detail-rating">⭐ ${p.rating} • ${p.reviews} รีวิว • พร้อมจัดส่ง (คงเหลือ ${p.stock} ชิ้น)</div>
      <div class="detail-price">฿${p.price.toLocaleString()} บาท</div>
      <div class="detail-desc">${p.description}</div>

      <div class="qty-row">
        <span>จำนวน</span>
        <div class="stepper-pill">
          <button type="button" class="stepper-btn" id="detailDecQty">-</button>
          <span class="stepper-val">${AppState.detailQty}</span>
          <button type="button" class="stepper-btn" id="detailIncQty">+</button>
        </div>
      </div>
    </div>

    <button type="button" class="btn-pill-purple" id="btnAddToCartDetail">🛒 เพิ่มลงตะกร้า</button>
    <button type="button" class="btn-pill-lavender" id="btnBuyNowDetail">⚡ ซื้อเลย</button>
  `;

  box.querySelectorAll("[data-thumb-idx]").forEach((thumb) => {
    thumb.addEventListener("click", () => {
      AppState.selectedThumbIdx = Number(thumb.dataset.thumbIdx);
      renderProductDetailScreen();
    });
  });

  document.getElementById("detailDecQty").addEventListener("click", () => {
    if (AppState.detailQty > 1) {
      AppState.detailQty -= 1;
      renderProductDetailScreen();
    }
  });

  document.getElementById("detailIncQty").addEventListener("click", () => {
    if (AppState.detailQty < p.stock) {
      AppState.detailQty += 1;
      renderProductDetailScreen();
    }
  });

  document.getElementById("btnAddToCartDetail").addEventListener("click", () => {
    addItemToCart(p, AppState.detailQty);
    showToast(`เพิ่ม "${p.name}" จำนวน ${AppState.detailQty} ชิ้น ลงตะกร้าจำลองแล้ว`);
    renderScreen();
  });

  document.getElementById("btnBuyNowDetail").addEventListener("click", () => {
    addItemToCart(p, AppState.detailQty);
    navigateTo("cart");
  });
}

function addItemToCart(product, qty) {
  const existing = AppState.cart.find((i) => i.productId === product.id);
  if (existing) {
    existing.qty = Math.min(product.stock, existing.qty + qty);
  } else {
    AppState.cart.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      qty,
      image: product.image
    });
  }
}

/* =========================================================
 * 5. หน้าจอที่ 3: ตะกร้าสินค้า (My Cart & Form Validation)
 * - แสดงราคาสินค้า ค่าจัดส่ง ส่วนลด และยอดสุทธิ
 * ========================================================= */
function initCartEvents() {
  const slipInput = document.getElementById("cartSlipInput");
  if (slipInput) {
    slipInput.addEventListener("change", (e) => {
      const file = e.target.files[0];
      const errSlip = document.getElementById("errCartSlip");
      if (!file) {
        AppState.uploadedSlipData = null;
        return;
      }

      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        errSlip.textContent = "กรุณาแนบไฟล์รูปภาพ (.jpg, .png, .webp) เท่านั้น";
        errSlip.classList.add("visible");
        slipInput.value = "";
        AppState.uploadedSlipData = null;
        return;
      }

      errSlip.classList.remove("visible");
      const reader = new FileReader();
      reader.onload = (ev) => {
        AppState.uploadedSlipData = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  const checkoutForm = document.getElementById("cartCheckoutForm");
  if (checkoutForm) {
    checkoutForm.addEventListener("submit", handleCartCheckoutSubmit);
  }
}

function calculateCartTotals() {
  const subTotal = AppState.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const shippingFee = 0;
  const discount = subTotal >= 1000 ? 100 : 0;
  const netTotal = Math.max(0, subTotal + shippingFee - discount);
  return { subTotal, shippingFee, discount, netTotal };
}

function renderCartScreen() {
  const container = document.getElementById("cartItemsContainer");
  const subTotalEl = document.getElementById("cartSubTotalText");
  const discountEl = document.getElementById("cartDiscountText");
  const netTotalEl = document.getElementById("cartNetTotalText");

  if (AppState.cart.length === 0) {
    container.innerHTML = `
      <div style="text-align:center; padding: 20px 10px; color: var(--text-gray); font-size: 0.84rem;">
        ยังไม่มีสินค้าในตะกร้า กรุณาเลือกสินค้าจากหน้าแรก
      </div>
    `;
    subTotalEl.textContent = "฿0 บาท";
    if (discountEl) discountEl.textContent = "-฿0 บาท";
    netTotalEl.textContent = "฿0 บาท";
    return;
  }

  const { subTotal, discount, netTotal } = calculateCartTotals();
  subTotalEl.textContent = `฿${subTotal.toLocaleString()} บาท`;
  if (discountEl) discountEl.textContent = `-฿${discount.toLocaleString()} บาท`;
  netTotalEl.textContent = `฿${netTotal.toLocaleString()} บาท`;

  container.innerHTML = AppState.cart
    .map(
      (item) => `
      <div class="cart-item-row">
        <img src="${item.image}" alt="${item.name}" class="cart-item-img" />
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-bottom">
            <span style="font-size: 0.85rem; font-weight: 800; color: var(--purple-main);">
              ฿${item.price.toLocaleString()} บาท
            </span>
            <div class="stepper-pill">
              <button type="button" class="stepper-btn" data-cart-dec="${item.productId}">-</button>
              <span class="stepper-val">${item.qty}</span>
              <button type="button" class="stepper-btn" data-cart-inc="${item.productId}">+</button>
            </div>
          </div>
        </div>
      </div>
    `
    )
    .join("");

  container.querySelectorAll("[data-cart-dec]").forEach((btn) => {
    btn.addEventListener("click", () => changeCartItemQty(btn.dataset.cartDec, -1));
  });
  container.querySelectorAll("[data-cart-inc]").forEach((btn) => {
    btn.addEventListener("click", () => changeCartItemQty(btn.dataset.cartInc, 1));
  });
}

function changeCartItemQty(productId, delta) {
  const idx = AppState.cart.findIndex((i) => i.productId === productId);
  if (idx === -1) return;

  const newQty = AppState.cart[idx].qty + delta;
  if (newQty <= 0) {
    AppState.cart.splice(idx, 1);
  } else {
    AppState.cart[idx].qty = newQty;
  }
  renderScreen();
}

function handleCartCheckoutSubmit(e) {
  e.preventDefault();

  const errEmpty = document.getElementById("errCartEmpty");
  const nameInp = document.getElementById("cartCustomerName");
  const phoneInp = document.getElementById("cartCustomerPhone");
  const addrInp = document.getElementById("cartCustomerAddress");
  const mockSlipCheck = document.getElementById("cartUseMockSlip");

  const errName = document.getElementById("errCartName");
  const errPhone = document.getElementById("errCartPhone");
  const errAddr = document.getElementById("errCartAddress");
  const errSlip = document.getElementById("errCartSlip");

  let isValid = true;

  if (AppState.cart.length === 0) {
    errEmpty.textContent = "กรุณาเลือกสินค้าใส่ตะกร้าอย่างน้อย 1 รายการ";
    errEmpty.classList.add("visible");
    isValid = false;
  } else {
    errEmpty.classList.remove("visible");
  }

  if (nameInp.value.trim().length < 3) {
    nameInp.classList.add("input-error");
    errName.textContent = "กรุณาระบุชื่อ-นามสกุลผู้รับอย่างน้อย 3 ตัวอักษร";
    errName.classList.add("visible");
    isValid = false;
  } else {
    nameInp.classList.remove("input-error");
    errName.classList.remove("visible");
  }

  const cleanPhone = phoneInp.value.replace(/[-\s]/g, "").trim();
  if (!/^0\d{9}$/.test(cleanPhone)) {
    phoneInp.classList.add("input-error");
    errPhone.textContent = "กรุณากรอกเบอร์โทรศัพท์ 10 หลัก (เช่น 0812345678)";
    errPhone.classList.add("visible");
    isValid = false;
  } else {
    phoneInp.classList.remove("input-error");
    errPhone.classList.remove("visible");
  }

  if (addrInp.value.trim().length < 10) {
    addrInp.classList.add("input-error");
    errAddr.textContent = "กรุณากรอกที่อยู่จัดส่งให้ครบถ้วน (อย่างน้อย 10 ตัวอักษร)";
    errAddr.classList.add("visible");
    isValid = false;
  } else {
    addrInp.classList.remove("input-error");
    errAddr.classList.remove("visible");
  }

  const hasSlip = Boolean(AppState.uploadedSlipData) || (mockSlipCheck && mockSlipCheck.checked);
  if (!hasSlip) {
    errSlip.textContent = "กรุณาแนบสลิปโอนเงิน หรือติ๊กใช้สลิปจำลอง";
    errSlip.classList.add("visible");
    isValid = false;
  } else {
    errSlip.classList.remove("visible");
  }

  if (!isValid) return;

  const newOrderId = `ORD-00${123 + AppState.orders.length}`;
  const { discount, netTotal } = calculateCartTotals();

  const newOrder = {
    orderId: newOrderId,
    customerName: nameInp.value.trim(),
    phone: cleanPhone,
    address: addrInp.value.trim(),
    paymentMethod: "โอนเงินผ่านธนาคาร / QR PromptPay",
    items: structuredClone(AppState.cart),
    totalAmount: netTotal,
    shippingFee: 0,
    discount,
    status: "Pending",
    trackingNumber: "รอแจ้งหมายเลขพัสดุ",
    createdAt: "2026-11-19 12:20",
    updatedAt: "2026-11-19 12:20",
    slipImage:
      AppState.uploadedSlipData ||
      createMockSlipSvg(newOrderId, netTotal, "19 พ.ย. 2026 12:20", nameInp.value.trim()),
    stockDeducted: false
  };

  AppState.orders.unshift(newOrder);
  AppState.cart = [];
  AppState.uploadedSlipData = null;
  AppState.trackingQuery = newOrderId;
  AppState.selectedAdminOrderId = newOrderId;

  pushNotification(
    `สร้างคำสั่งซื้อจำลอง #${newOrderId}`,
    `ยอดสุทธิ ฿${netTotal.toLocaleString()} บาท (สถานะ: รอตรวจสอบ)`
  );

  showToast(
    `[โหมดจำลอง Frontend] จำลองคำสั่งซื้อ #${newOrderId} ในหน่วยความจำชั่วคราวแล้ว (ยังไม่ได้บันทึกลงฐานข้อมูลจริง เนื่องจากยังไม่มี Backend)`
  );

  navigateTo("tracking");
}

/* =========================================================
 * 6. หน้าจอที่ 4: ติดตามคำสั่งซื้อ (Order Tracking)
 * - ช่องค้นหาหมายเลขคำสั่งซื้อ
 * - สถานะการจัดส่งเป็น Timeline
 * - แสดงข้อมูลคำสั่งซื้อ (รายการสินค้า ยอดชำระ ผู้รับ ที่อยู่)
 * - ปุ่มติดต่อแอดมิน
 * ========================================================= */
function initTrackingEvents() {
  const form = document.getElementById("trackingForm");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const inp = document.getElementById("trackingInput");
      const err = document.getElementById("errTrackingInput");
      const raw = inp.value.replace(/^#/, "").trim();

      if (!raw) {
        inp.classList.add("input-error");
        err.textContent = "กรุณากรอกรหัสคำสั่งซื้อ (เช่น ORD-00124) หรือเบอร์โทรศัพท์";
        err.classList.add("visible");
        return;
      }

      inp.classList.remove("input-error");
      err.classList.remove("visible");
      AppState.trackingQuery = raw;
      renderTrackingScreen();
    });
  }
}

function renderTrackingScreen() {
  const inp = document.getElementById("trackingInput");
  if (inp && document.activeElement !== inp) {
    inp.value = AppState.trackingQuery;
  }

  const box = document.getElementById("trackingResultBox");
  const q = AppState.trackingQuery.replace(/^#/, "").trim().toLowerCase();

  const matched =
    AppState.orders.find(
      (o) => o.orderId.toLowerCase().includes(q) || o.phone.includes(q)
    ) || AppState.orders[0];

  const statusInfo =
    ORDER_STATUS_FLOW.find((s) => s.key === matched.status) || ORDER_STATUS_FLOW[0];

  const stepOrder = ["Pending", "Confirmed", "Shipped", "Delivered"];
  const currentIdx = stepOrder.indexOf(matched.status);

  const stepsHtml = [
    { key: "Pending", text: "รอดำเนินการ (รับคำสั่งซื้อแล้ว)" },
    { key: "Confirmed", text: "ยืนยันแล้ว (เตรียมแพ็กพัสดุ)" },
    { key: "Shipped", text: "จัดส่งแล้ว (อยู่ระหว่างขนส่ง)" },
    { key: "Delivered", text: "จัดส่งสำเร็จ (เซ็นรับพัสดุแล้ว)" }
  ]
    .map((st, idx) => {
      const isActive = currentIdx >= idx;
      return `
        <div class="v-step ${isActive ? "active" : ""}">
          <span class="v-step-dot"></span>
          <span>${st.text}</span>
        </div>
      `;
    })
    .join("");

  const orderItemsText = matched.items
    .map((i) => `${i.name} (x${i.qty})`)
    .join(", ");

  box.innerHTML = `
    <!-- การ์ดสีม่วงเข้มแสดงเลขคำสั่งซื้อ -->
    <div class="order-hero-purple">
      <div style="font-size: 0.76rem; color: #e0f2fe;">คำสั่งซื้อของคุณ</div>
      <div style="font-size: 1.24rem; font-weight: 800; margin: 2px 0;"># ${matched.orderId}</div>
      <div style="font-size: 0.8rem; opacity: 0.95;">สถานะ: ${statusInfo.subtitle}</div>
    </div>

    <!-- ข้อมูลคำสั่งซื้อ (รายละเอียดสินค้า ยอดสุทธิ และผู้รับ) -->
    <div class="lavender-info-box" style="margin-top: 0; margin-bottom: 14px;">
      <div class="lavender-box-title">
        <span>📄 ข้อมูลคำสั่งซื้อ</span>
        <span style="color: var(--purple-main); font-weight: 800;">฿${matched.totalAmount.toLocaleString()} บาท</span>
      </div>
      <div style="font-size: 0.78rem; margin-bottom: 4px;">
        <strong>สินค้า:</strong> ${orderItemsText}
      </div>
      <div style="font-size: 0.76rem; color: var(--text-gray);">
        <strong>ผู้รับ:</strong> ${matched.customerName} (${matched.phone})
      </div>
    </div>

    <div class="section-label" style="font-size: 0.92rem;">สถานะการจัดส่ง (Timeline)</div>
    <div class="vertical-timeline">
      ${stepsHtml}
    </div>

    <!-- การ์ดสีม่วงแสดงหมายเลขพัสดุ + คัดลอกรหัส -->
    <div class="parcel-purple-card">
      <div style="font-size: 0.76rem; color: #e0f2fe;">หมายเลขพัสดุ</div>
      <div style="font-size: 1.15rem; font-weight: 800; margin-top: 2px;">
        # ${matched.trackingNumber || "รอแจ้งรหัสพัสดุ"}
      </div>
      <button type="button" class="copy-code-link" id="copyParcelBtn" data-code="${matched.trackingNumber}">
        คัดลอกรหัส ✎
      </button>
    </div>

    <button type="button" class="btn-pill-lavender" id="contactAdminBtn">
      💬 ติดต่อแอดมิน
    </button>

    <div style="margin-top: 12px; display:flex; gap: 6px; flex-wrap:wrap; justify-content:center;">
      ${AppState.orders
        .map(
          (o) => `
          <button
            type="button"
            class="quick-screen-btn ${o.orderId === matched.orderId ? "active" : ""}"
            style="font-size: 0.7rem; padding: 3px 9px;"
            data-pick-track="${o.orderId}"
          >
            #${o.orderId} (${o.status})
          </button>
        `
        )
        .join("")}
    </div>
  `;

  document.getElementById("copyParcelBtn").addEventListener("click", (e) => {
    const code = e.currentTarget.dataset.code;
    if (navigator.clipboard && code) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    showToast(`คัดลอกหมายเลขพัสดุ "${code}" เรียบร้อยแล้ว`);
  });

  document.getElementById("contactAdminBtn").addEventListener("click", () => {
    showToast(
      `[โหมดจำลอง Frontend] จำลองการติดต่อแอดมินสำหรับคำสั่งซื้อ #${matched.orderId}`
    );
  });

  box.querySelectorAll("[data-pick-track]").forEach((btn) => {
    btn.addEventListener("click", () => {
      AppState.trackingQuery = btn.dataset.pickTrack;
      renderTrackingScreen();
    });
  });
}

/* =========================================================
 * 7. หน้าจอที่ 5: ภาพรวมร้านค้า (Store Overview)
 * ========================================================= */
function renderAdminOverviewScreen() {
  const totalOrders = AppState.orders.length;
  const totalStock = AppState.products.reduce((sum, p) => sum + p.stock, 0);
  const totalRevenue = AppState.orders
    .filter((o) => o.status !== "Cancelled")
    .reduce((sum, o) => sum + o.totalAmount, 0);

  document.getElementById("statTotalOrders").textContent = totalOrders;
  document.getElementById("statTotalStock").textContent = totalStock;
  document.getElementById("statTotalRevenue").textContent = `฿${totalRevenue.toLocaleString()} บาท`;

  // กราฟแท่งยอดขายรายสัปดาห์ (จ. - อา.)
  const chartBox = document.getElementById("weeklyBarChart");
  chartBox.innerHTML = WEEKLY_SALES_MOCK.map(
    (d) => `
      <div class="bar-col" title="${d.day}: ${d.amount}">
        <div class="bar-fill ${d.highlight ? "highlight" : ""}" style="height: ${d.value}%;"></div>
        <span class="bar-day">${d.day}</span>
      </div>
    `
  ).join("");

  // รายการคำสั่งซื้อล่าสุด
  const recentList = document.getElementById("recentOrdersList");
  recentList.innerHTML = AppState.orders
    .map(
      (ord) => `
      <div class="recent-order-card" data-inspect-order="${ord.orderId}">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
          <span style="font-weight: 800; font-size: 0.86rem;"># ${ord.orderId}</span>
          <span style="font-weight: 800; font-size: 0.86rem; color: var(--purple-main);">
            ฿${ord.totalAmount.toLocaleString()} บาท
          </span>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; font-size: 0.76rem; color: var(--text-gray);">
          <span>${ord.customerName} (${ord.items[0]?.name || ""})</span>
          <span style="color: var(--purple-main); font-weight: 700;">${getStatusThaiLabel(ord.status)} →</span>
        </div>
      </div>
    `
    )
    .join("");

  recentList.querySelectorAll("[data-inspect-order]").forEach((card) => {
    card.addEventListener("click", () => {
      AppState.selectedAdminOrderId = card.dataset.inspectOrder;
      navigateTo("admin-order-detail");
    });
  });
}

function getStatusThaiLabel(statusKey) {
  const found = ORDER_STATUS_FLOW.find((s) => s.key === statusKey);
  return found ? found.label : statusKey;
}

/* =========================================================
 * 8. หน้าจอที่ 6: รายละเอียดคำสั่งซื้อแอดมิน (Admin Order Detail)
 * - แสดงสถานะคำสั่งซื้อ หมายเลขคำสั่งซื้อ ข้อมูลลูกค้า รายการสินค้าและราคา
 * - แสดงขั้นตอนการจัดส่ง (Shipping Progress Stepper)
 * ========================================================= */
function renderAdminOrderDetailScreen() {
  const ord =
    AppState.orders.find((o) => o.orderId === AppState.selectedAdminOrderId) ||
    AppState.orders[0];

  const isWarehouse = AppState.role === "warehouse";
  const box = document.getElementById("adminOrderDetailBox");

  const stepOrder = ["Pending", "Confirmed", "Shipped", "Delivered"];
  const curStepIdx = stepOrder.indexOf(ord.status);
  const adminSteps = [
    { key: "Pending", label: "1.รอตรวจ" },
    { key: "Confirmed", label: "2.ยืนยันแล้ว" },
    { key: "Shipped", label: "3.จัดส่งแล้ว" },
    { key: "Delivered", label: "4.สำเร็จ" }
  ];

  box.innerHTML = `
    <div class="screen-header" style="justify-content: space-between;">
      <div style="display:flex; align-items:center; gap: 10px;">
        <button type="button" class="icon-box-lavender" id="backToOverviewBtn" aria-label="ย้อนกลับ">←</button>
        <div>
          <span class="screen-subtitle-top">รายละเอียดคำสั่งซื้อ</span>
          <span class="screen-title" style="font-size: 1.15rem;">#${ord.orderId}</span>
        </div>
      </div>
      <span class="price-badge-tag">${getStatusThaiLabel(ord.status)}</span>
    </div>

    <!-- ขั้นตอนการจัดส่ง (Shipping Progress Stepper) -->
    <div class="section-label" style="font-size: 0.84rem; margin-bottom: 6px;">🚚 ขั้นตอนการจัดส่ง</div>
    <div class="admin-step-track">
      ${adminSteps
        .map(
          (st, idx) => `
          <div class="admin-step-node ${curStepIdx >= idx ? "done" : ""}">
            <div class="dot">${curStepIdx >= idx ? "✓" : idx + 1}</div>
            <div>${st.label}</div>
          </div>
        `
        )
        .join("")}
    </div>

    <!-- กล่องสีม่วงพาสเทล: ข้อมูลลูกค้า -->
    <div class="lavender-info-box" style="margin-top: 0; margin-bottom: 14px;">
      <div style="font-size: 0.84rem; font-weight: 800; margin-bottom: 4px;">👤 ข้อมูลลูกค้า</div>
      <div style="font-size: 0.8rem; font-weight: 600;">${ord.customerName}</div>
      <div style="font-size: 0.78rem; color: var(--text-gray);">${ord.phone} • ${ord.address}</div>
    </div>

    <!-- รายการสินค้าและราคา -->
    <div class="section-label" style="font-size: 0.92rem;">รายการสินค้า</div>
    ${ord.items
      .map(
        (item) => `
        <div class="cart-item-row" style="padding-top: 6px;">
          <img src="${item.image || SVG_GAMING_MOUSE}" alt="${item.name}" class="cart-item-img" />
          <div class="cart-item-info">
            <div class="cart-item-name">${item.name}</div>
            <div style="font-size: 0.74rem; color: var(--text-gray);">อย่างละ ${item.qty} ชิ้น</div>
            <div style="font-size: 0.84rem; font-weight: 800; color: var(--purple-main); margin-top: 2px;">
              รวม ฿${(item.price * item.qty).toLocaleString()} บาท
            </div>
          </div>
        </div>
      `
      )
      .join("")}

    <!-- หลักฐานการชำระเงิน (กล่องเส้นประสีม่วง แตะเพื่อเปิดดูรูปสลิป) -->
    <div class="section-label" style="font-size: 0.92rem; margin-top: 12px;">หลักฐานการชำระเงิน</div>
    <div class="slip-dashed-box" id="openSlipPreviewBtn">
      🖼️ ตัวอย่างสลิปโอนเงิน (แตะเพื่อเปิดดู)
    </div>

    <!-- สถานะปัจจุบัน + Dropdown + ปุ่ม อนุมัติ / ปฏิเสธ -->
    <div class="section-label" style="font-size: 0.92rem;">สถานะปัจจุบัน</div>
    <select id="adminOrderStatusSelect" class="input-purple-outline" style="margin-bottom: 8px;">
      ${ORDER_STATUS_FLOW.map(
        (st) => `
          <option value="${st.key}" ${ord.status === st.key ? "selected" : ""}>
            ${st.label}
          </option>
        `
      ).join("")}
    </select>

    <div style="margin-bottom: 8px;">
      <input
        type="text"
        id="adminTrackingCodeInput"
        class="input-purple-outline"
        style="padding: 7px 12px; font-size: 0.8rem;"
        placeholder="หมายเลขพัสดุ (เช่น TH-8849-2026)"
        value="${ord.trackingNumber || ""}"
      />
      <div id="errAdminTrackingCode" class="field-error"></div>
    </div>

    <div style="font-size: 0.8rem; margin-bottom: 6px;">
      <strong>สถานะที่เลือก:</strong> <span id="selectedStatusLabelText" style="color: var(--purple-main); font-weight: 700;">${getStatusThaiLabel(ord.status)}</span>
    </div>

    <div class="approve-reject-row">
      <button
        type="button"
        class="btn-mint-approve"
        id="btnApproveOrder"
        ${isWarehouse ? 'disabled title="สงวนสิทธิ์เฉพาะแอดมิน"' : ""}
      >
        ✓ อนุมัติ
      </button>
      <button
        type="button"
        class="btn-coral-reject"
        id="btnRejectOrder"
        ${isWarehouse ? 'disabled title="สงวนสิทธิ์เฉพาะแอดมิน"' : ""}
      >
        ✕ ปฏิเสธ
      </button>
    </div>

    <button
      type="button"
      class="btn-pill-lavender"
      id="btnSaveDropdownStatus"
      style="margin-top: 10px; padding: 9px 14px; font-size: 0.82rem;"
    >
      บันทึกสถานะตามที่เลือก / อัปเดตเลขพัสดุ (จำลอง)
    </button>
  `;

  document.getElementById("backToOverviewBtn").addEventListener("click", () => {
    navigateTo("admin-overview");
  });

  document.getElementById("openSlipPreviewBtn").addEventListener("click", () => {
    openSlipModal(ord);
  });

  const selectEl = document.getElementById("adminOrderStatusSelect");
  const statusTextEl = document.getElementById("selectedStatusLabelText");
  selectEl.addEventListener("change", () => {
    statusTextEl.textContent = getStatusThaiLabel(selectEl.value);
  });

  document.getElementById("btnApproveOrder").addEventListener("click", () => {
    updateOrderStatusInMemory(ord, "Confirmed");
  });

  document.getElementById("btnRejectOrder").addEventListener("click", () => {
    updateOrderStatusInMemory(ord, "Cancelled");
  });

  document.getElementById("btnSaveDropdownStatus").addEventListener("click", () => {
    const chosenStatus = selectEl.value;
    const trackInp = document.getElementById("adminTrackingCodeInput");
    const errTrack = document.getElementById("errAdminTrackingCode");
    const code = trackInp.value.trim();

    if ((chosenStatus === "Shipped" || chosenStatus === "Delivered") && code.length < 6) {
      trackInp.classList.add("input-error");
      errTrack.textContent = "กรุณากรอกหมายเลขพัสดุอย่างน้อย 6 ตัวอักษร ก่อนเปลี่ยนเป็นจัดส่งแล้ว";
      errTrack.classList.add("visible");
      return;
    }

    trackInp.classList.remove("input-error");
    errTrack.classList.remove("visible");
    ord.trackingNumber = code;
    updateOrderStatusInMemory(ord, chosenStatus);
  });
}

function updateOrderStatusInMemory(order, newStatus) {
  let stockNote = "";

  if (newStatus === "Confirmed" && !order.stockDeducted) {
    order.items.forEach((item) => {
      const prod = AppState.products.find((p) => p.id === item.productId);
      if (prod && prod.stock >= item.qty) {
        prod.stock -= item.qty;
      }
    });
    order.stockDeducted = true;
    stockNote = " และจำลองการตัดสต็อกอัตโนมัติ";
  }

  if (newStatus === "Cancelled" && order.stockDeducted) {
    order.items.forEach((item) => {
      const prod = AppState.products.find((p) => p.id === item.productId);
      if (prod) {
        prod.stock += item.qty;
      }
    });
    order.stockDeducted = false;
    stockNote = " และจำลองการคืนสต็อก";
  }

  order.status = newStatus;
  order.updatedAt = "2026-11-19 12:22";

  pushNotification(
    `อัปเดตสถานะ #${order.orderId}`,
    `เปลี่ยนสถานะเป็น "${getStatusThaiLabel(newStatus)}" เรียบร้อยแล้ว`
  );

  renderScreen();

  showToast(
    `[โหมดจำลอง Frontend] เปลี่ยนสถานะ #${order.orderId} เป็น "${getStatusThaiLabel(newStatus)}"${stockNote} ในหน่วยความจำชั่วคราวแล้ว (ยังไม่ได้บันทึกลงฐานข้อมูลจริง)`
  );
}

/* =========================================================
 * 9. หน้าคลังสินค้า/สต็อก (Admin Inventory)
 * ========================================================= */
function renderAdminInventoryScreen() {
  const box = document.getElementById("adminInventoryBox");
  box.innerHTML = AppState.products
    .map(
      (p) => `
      <div class="recent-order-card" style="display:flex; gap:12px; align-items:center;">
        <img src="${p.image}" alt="${p.name}" class="cart-item-img" />
        <div style="flex:1;">
          <div style="font-size:0.84rem; font-weight:800;">${p.name}</div>
          <div style="font-size:0.75rem; color:var(--text-gray);">รหัส: ${p.sku} • ราคา ฿${p.price.toLocaleString()} บาท</div>
          <div style="font-size:0.8rem; font-weight:800; color:var(--purple-main); margin-top:4px;">
            คงเหลือ ${p.stock} ชิ้น
          </div>
        </div>
      </div>
    `
    )
    .join("");
}

/* =========================================================
 * 10. Modal ขยายสลิปโอนเงิน & Toast Notification
 * ========================================================= */
function initModalEvents() {
  const modal = document.getElementById("slipModal");
  const closeBtn = document.getElementById("closeSlipModalBtn");

  if (closeBtn) {
    closeBtn.addEventListener("click", () => modal.classList.remove("open"));
  }
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.classList.remove("open");
    });
  }
}

function openSlipModal(order) {
  const modal = document.getElementById("slipModal");
  const title = document.getElementById("slipModalTitle");
  const body = document.getElementById("slipModalBody");

  title.textContent = `ตัวอย่างสลิปโอนเงิน #${order.orderId}`;
  body.innerHTML = `
    <img src="${order.slipImage}" alt="สลิปโอนเงิน" style="max-width: 100%; height: auto; border-radius: 14px;" />
  `;
  modal.classList.add("open");
}

function showToast(msg) {
  const wrap = document.getElementById("toastContainer");
  if (!wrap) return;

  const el = document.createElement("div");
  el.className = "toast-bubble";
  el.textContent = msg;
  wrap.appendChild(el);

  setTimeout(() => {
    el.remove();
  }, 4200);
}
