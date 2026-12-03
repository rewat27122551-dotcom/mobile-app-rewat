/* =========================================================
   list.js — หน้า index.html (รายการสินค้า)
   หน้าที่: ค้นหา / กรองหมวดหมู่ / กรองสถานะ / เรียงลำดับ / วาดการ์ด
   ========================================================= */

(() => {
  const { $, $$, productCard, escapeHTML } = UI;

  /* ---------- element ที่ต้องใช้ ---------- */
  const grid = $("#productGrid");
  const countEl = $("#resultCount");
  const emptyEl = $("#emptyState");
  const searchInput = $("#searchInput");
  const sortSelect = $("#sortSelect");
  const stockFilter = $("#stockFilter");
  const chipsBox = $("#chips");
  if (!grid) return; // ป้องกัน error บนหน้าที่ไม่มีการ์ด

  /* ---------- state (แหล่งความจริงเดียวของหน้านี้) ---------- */
  const state = {
    keyword: "",
    category: "all",
    stock: "all", // all | in | out
    sort: "recommended",
  };

  /* ---------- 1) สร้าง chips จาก CATEGORIES ---------- */
  chipsBox.innerHTML = CATEGORIES.map(
    (c) => `<li>
      <button type="button" class="chip" data-category="${escapeHTML(c.id)}"
              aria-pressed="${c.id === "all"}">${escapeHTML(c.label)}</button>
    </li>`
  ).join("");

  /* ---------- 2) ตัวกรองข้อมูล ---------- */
  function filterProducts() {
    const kw = state.keyword.trim().toLowerCase();

    return PRODUCTS.filter((p) => {
      // หมวดหมู่
      if (state.category !== "all" && p.category !== state.category) return false;

      // สถานะสต็อก
      if (state.stock === "in" && p.stock <= 0) return false;
      if (state.stock === "out" && p.stock > 0) return false;

      // คำค้น: ชื่อ, รหัส, คำโปรย, หมวดหมู่
      if (!kw) return true;
      const haystack = [
        p.name,
        p.sku,
        p.id,
        p.tagline,
        categoryLabel(p.category),
      ].join(" ").toLowerCase();
      return haystack.includes(kw);
    });
  }

  /* ---------- 3) เรียงลำดับ ---------- */
  function sortProducts(list) {
    const copy = [...list];
    switch (state.sort) {
      case "price-asc":
        return copy.sort((a, b) => a.price - b.price);
      case "price-desc":
        return copy.sort((a, b) => b.price - a.price);
      case "name":
        return copy.sort((a, b) => a.name.localeCompare(b.name, "th"));
      case "rating":
        return copy.sort((a, b) => b.rating - a.rating);
      default:
        return copy; // ลำดับแนะนำตามข้อมูลต้นฉบับ
    }
  }

  /* ---------- 4) วาดผลลัพธ์ ---------- */
  function render() {
    const result = sortProducts(filterProducts());

    // การ์ด
    grid.innerHTML = result.map(productCard).join("");

    // จำนวนผลลัพธ์ (aria-live จะประกาศให้ screen reader)
    countEl.textContent = `พบ ${result.length} จาก ${PRODUCTS.length} รายการ`;

    // empty state
    const isEmpty = result.length === 0;
    emptyEl.hidden = !isEmpty;
    grid.hidden = isEmpty;

    // ปุ่มล้างตัวกรองใน empty state
    if (isEmpty) {
      const kwText = state.keyword.trim();
      emptyEl.querySelector("[data-empty-desc]").textContent = kwText
        ? `ไม่พบสินค้าที่ตรงกับ "${kwText}" ลองเปลี่ยนคำค้นหรือล้างตัวกรอง`
        : "ลองเปลี่ยนหมวดหมู่หรือตัวกรองสถานะสินค้า";
    }

    syncURL();
  }

  /* ---------- 5) เก็บตัวกรองลง URL เพื่อแชร์/กด refresh แล้วไม่หาย ---------- */
  function syncURL() {
    const params = new URLSearchParams();
    if (state.keyword.trim()) params.set("q", state.keyword.trim());
    if (state.category !== "all") params.set("cat", state.category);
    if (state.stock !== "all") params.set("stock", state.stock);
    if (state.sort !== "recommended") params.set("sort", state.sort);

    const qs = params.toString();
    const next = `${location.pathname}${qs ? `?${qs}` : ""}${location.hash}`;
    // try/catch: บางเบราว์เซอร์ไม่อนุญาต replaceState เมื่อเปิดผ่าน file://
    try {
      history.replaceState(null, "", next);
    } catch {
      /* ไม่กระทบการทำงานหลัก — ข้ามการซิงก์ URL */
    }
  }

  /* ---------- 6) ผูก event ---------- */

  // ค้นหา (หน่วงเวลาเล็กน้อยเพื่อไม่ให้ render ถี่เกินไป)
  let debounce = null;
  searchInput.addEventListener("input", (e) => {
    clearTimeout(debounce);
    const value = e.target.value;
    debounce = setTimeout(() => {
      state.keyword = value;
      render();
    }, 180);
  });

  // กด Enter ในช่องค้นหา -> เลื่อนไปที่รายการ
  searchInput.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
  });

  // chips หมวดหมู่ (event delegation)
  chipsBox.addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    state.category = chip.dataset.category;

    $$(".chip", chipsBox).forEach((c) =>
      c.setAttribute("aria-pressed", String(c === chip))
    );
    render();
  });

  // เรียงลำดับ + กรองสถานะ
  sortSelect.addEventListener("change", (e) => {
    state.sort = e.target.value;
    render();
  });
  stockFilter.addEventListener("change", (e) => {
    state.stock = e.target.value;
    render();
  });

  // ล้างตัวกรองทั้งหมด
  emptyEl.querySelector("[data-reset]").addEventListener("click", () => {
    state.keyword = "";
    state.category = "all";
    state.stock = "all";
    state.sort = "recommended";

    searchInput.value = "";
    sortSelect.value = "recommended";
    stockFilter.value = "all";
    $$(".chip", chipsBox).forEach((c) =>
      c.setAttribute("aria-pressed", String(c.dataset.category === "all"))
    );
    render();
    searchInput.focus();
  });

  /* ---------- 7) อ่านค่าตั้งต้นจาก URL (ถ้ามี) ---------- */
  const p = new URLSearchParams(location.search);
  state.keyword = p.get("q") || "";
  state.category = CATEGORIES.some((c) => c.id === p.get("cat")) ? p.get("cat") : "all";
  state.stock = ["in", "out"].includes(p.get("stock")) ? p.get("stock") : "all";
  state.sort = p.get("sort") || "recommended";

  searchInput.value = state.keyword;
  sortSelect.value = state.sort;
  stockFilter.value = state.stock;
  $$(".chip", chipsBox).forEach((c) =>
    c.setAttribute("aria-pressed", String(c.dataset.category === state.category))
  );

  /* ---------- 8) เริ่มทำงาน ---------- */
  UI.initCommon();
  render();
})();
