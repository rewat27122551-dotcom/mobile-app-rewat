/* =========================================================
   ui.js — ฟังก์ชันกลางที่ทุกหน้าใช้ร่วมกัน
   - ตัวช่วยเลือก element / แปลงข้อความ / จัดรูปแบบเงิน
   - ประกอบ HTML ของ Badge / การ์ดสินค้า
   - เปิด-ปิดเมนูมือถือ (drawer)
   ========================================================= */

const UI = (() => {
  /* ---------- 1) ตัวช่วยพื้นฐาน ---------- */

  /** เลือก element เดียว */
  const $ = (selector, root = document) => root.querySelector(selector);

  /** เลือกหลาย element แล้วคืนเป็น array (ใช้ forEach/map ได้เลย) */
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  /**
   * แปลงข้อความเป็นข้อความปลอดภัยก่อนใส่ใน innerHTML
   * ⚠️ จำเป็นเพราะเรา render ข้อมูลด้วย template string
   * ป้องกัน XSS ถ้าข้อมูลมาจากผู้ใช้/API ในอนาคต
   */
  const escapeHTML = (value) =>
    String(value).replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[ch]));

  /** ราคาเป็นเงินบาท: 41900 -> "฿41,900" */
  const baht = new Intl.NumberFormat("th-TH", {
    style: "currency",
    currency: "THB",
    maximumFractionDigits: 0,
  });
  const money = (n) => baht.format(Number(n) || 0);

  /** อ่านค่า query string เช่น product.html?id=P001 -> "P001" */
  const param = (name) => new URLSearchParams(window.location.search).get(name);

  /** คำนวณวันจัดส่งโดยประมาณ (อีก n วัน) */
  const estimatedDelivery = (days = 3) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toLocaleDateString("th-TH", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  /* ---------- 2) ชิ้นส่วน UI ---------- */

  /**
   * สถานะสต็อก -> ข้อความ + โทนสีของ badge
   * ใช้ร่วมกันทั้งหน้ารายการและหน้ารายละเอียด
   */
  function stockInfo(stock) {
    if (stock <= 0) return { label: "สินค้าหมด", tone: "danger", disabled: true };
    if (stock <= 3) return { label: `เหลือ ${stock} ชิ้น`, tone: "warning", disabled: false };
    return { label: "พร้อมขาย", tone: "success", disabled: false };
  }

  /** สร้าง HTML ของ badge ตามสถานะสต็อก */
  function stockBadge(stock) {
    const info = stockInfo(stock);
    return `<span class="badge badge--${info.tone}">${escapeHTML(info.label)}</span>`;
  }

  /** ใส่สี gradient ให้ element (แทนรูปภาพจริง) */
  function applyGradient(el, product) {
    if (!el || !product) return;
    el.style.setProperty("--g1", product.g1);
    el.style.setProperty("--g2", product.g2);
  }

  /** สร้าง HTML การ์ดสินค้า 1 ใบ */
  function productCard(product) {
    const out = product.stock <= 0;
    return `
      <article class="card${out ? " is-out" : ""}">
        <a class="card__media" href="product.html?id=${encodeURIComponent(product.id)}"
           aria-label="ดูรายละเอียด ${escapeHTML(product.name)}">
          <span class="card__emoji" aria-hidden="true">${escapeHTML(product.emoji)}</span>
          ${stockBadge(product.stock)}
        </a>
        <div class="card__body">
          <p class="card__cat">${escapeHTML(categoryLabel(product.category))}</p>
          <h3 class="card__title">
            <a href="product.html?id=${encodeURIComponent(product.id)}">${escapeHTML(product.name)}</a>
          </h3>
          <p class="card__desc">${escapeHTML(product.tagline)}</p>
          <div class="card__foot">
            <p class="price">${money(product.price)}</p>
            <a class="btn btn--primary btn--sm" href="product.html?id=${encodeURIComponent(product.id)}">
              ดูรายละเอียด
            </a>
          </div>
        </div>
      </article>`;
  }

  /** แสดงข้อความแจ้งเตือนสั้นๆ ด้านล่างจอ */
  let toastTimer = null;
  function toast(message) {
    let el = $("#toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "toast";
      el.className = "toast";
      // aria-live ทำให้ screen reader ประกาศข้อความนี้
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-visible"), 3000);
  }

  /* ---------- 3) เมนูมือถือ (drawer) ---------- */

  function initNav() {
    const toggle = $("#navToggle");
    const drawer = $("#navDrawer");
    const scrim = $("#drawerScrim");
    const closeBtn = $("#drawerClose");
    if (!toggle || !drawer || !scrim) return;

    const open = () => {
      drawer.classList.add("is-open");
      scrim.classList.add("is-open");
      drawer.removeAttribute("aria-hidden");
      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-label", "ปิดเมนู");
      document.body.style.overflow = "hidden"; // ล็อก scroll พื้นหลัง
      (drawer.querySelector("a, button") || closeBtn)?.focus();
    };

    const close = () => {
      drawer.classList.remove("is-open");
      scrim.classList.remove("is-open");
      drawer.setAttribute("aria-hidden", "true");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "เปิดเมนู");
      document.body.style.overflow = "";
      toggle.focus(); // คืน focus กลับปุ่มที่เปิดเมนู (accessibility)
    };

    const isOpen = () => drawer.classList.contains("is-open");

    toggle.addEventListener("click", () => (isOpen() ? close() : open()));
    scrim.addEventListener("click", close);
    closeBtn?.addEventListener("click", close);

    // ปิดเมื่อคลิกลิงก์ในเมนู
    drawer.addEventListener("click", (e) => {
      if (e.target.closest("a")) close();
    });

    // ปิดด้วยปุ่ม Escape
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && isOpen()) close();
    });

    // ถ้าจอขยายเกิน breakpoint ให้ปิดเมนูอัตโนมัติ
    window.matchMedia("(min-width: 900px)").addEventListener("change", (e) => {
      if (e.matches && isOpen()) close();
    });
  }

  /** เพิ่มเงาให้ header เมื่อเลื่อนหน้าจอ */
  function initHeaderShadow() {
    const header = $("#siteHeader");
    if (!header) return;
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /** เติมปี พ.ศ. ใน footer อัตโนมัติ */
  function initYear() {
    const y = document.getElementById("year");
    if (y) y.textContent = String(new Date().getFullYear() + 543);
  }

  /** เรียกทุกจุดที่ต้องใช้ร่วมกัน */
  function initCommon() {
    initNav();
    initHeaderShadow();
    initYear();
  }

  return {
    $, $$, escapeHTML, money, param, estimatedDelivery,
    stockInfo, stockBadge, applyGradient, productCard, toast,
    initNav, initHeaderShadow, initYear, initCommon,
  };
})();
