/* =========================================================
   order.js — หน้า order.html (ฟอร์มสั่งซื้อ)
   ---------------------------------------------------------
   ⚠️ IMPORTANT: ยังไม่มี Backend
   หน้านี้จึงทำได้แค่ "ตรวจสอบความถูกต้องของข้อมูล"
   และแสดง "สรุปข้อมูล" — ห้ามแสดงว่าบันทึกสำเร็จ
   ========================================================= */

(() => {
  const { $, $$, escapeHTML, money, param, applyGradient, stockBadge } = UI;

  UI.initCommon();

  /* ---------- 0) ตรวจสอบสินค้า ---------- */
  const product = findProduct(param("id"));

  if (!product) {
    $("#orderView").hidden = true;
    $("#notFound").hidden = false;
    $("#notFoundBack").addEventListener("click", () => history.back());
    return;
  }

  $("#orderView").hidden = false;

  /* ---------- 1) state ---------- */
  const state = {
    qty: 1,
    maxQty: Math.max(1, product.stock),
  };

  /* ---------- 2) วาดสรุปสินค้า ---------- */
  document.title = `สั่งซื้อ ${product.name} | ${SHOP.name}`;
  const crumb = $("#crumbProduct");
  if (crumb) {
    crumb.textContent = product.name;
    crumb.href = `product.html?id=${encodeURIComponent(product.id)}`;
  }
  $("#summaryName").textContent = product.name;
  $("#summarySku").textContent = `${product.sku} · ${categoryLabel(product.category)}`;
  $("#summaryEmoji").textContent = product.emoji;
  $("#summaryStock").innerHTML = stockBadge(product.stock);
  applyGradient($("#summaryThumb"), product);

  /* ---------- 3) ตัวเลือกจังหวัด จาก SHOP.provinces ---------- */
  $("#province").innerHTML =
    `<option value="">— เลือกจังหวัด —</option>` +
    SHOP.provinces
      .map((p) => `<option value="${escapeHTML(p)}">${escapeHTML(p)}</option>`)
      .join("");

  /* ---------- 4) คำนวณยอดเงิน ---------- */
  function calcTotals() {
    const subtotal = product.price * state.qty;
    const shipping =
      subtotal >= SHOP.freeShippingFrom ? 0 : SHOP.shippingFee;
    return { subtotal, shipping, total: subtotal + shipping };
  }

  function renderTotals() {
    const { subtotal, shipping, total } = calcTotals();

    $("#qtyValue").textContent = String(state.qty);
    $("#sumPrice").textContent = money(product.price);
    $("#sumQty").textContent = `${state.qty} ชิ้น`;
    $("#sumSubtotal").textContent = money(subtotal);
    $("#sumShipping").textContent = shipping === 0 ? "ฟรี" : money(shipping);
    $("#sumTotal").textContent = money(total);

    // ข้อความกระตุ้น: ถ้ายอดยังไม่ถึงเกณฑ์ส่งฟรี บอกส่วนต่าง
    const missing = SHOP.freeShippingFrom - subtotal;
    $("#shippingNote").textContent =
      shipping === 0
        ? "คุณได้รับสิทธิ์จัดส่งฟรี 🎉"
        : `ซื้อเพิ่มอีก ${money(missing)} เพื่อรับสิทธิ์จัดส่งฟรี`;

    // ปิดปุ่มเมื่อสต็อกหมด
    $("#submitBtn").disabled = product.stock <= 0;

    // ปุ่ม − / + ตามขอบเขตจำนวน
    $("#qtyMinus").disabled = state.qty <= 1;
    $("#qtyPlus").disabled = state.qty >= state.maxQty;
  }

  $("#qtyMinus").addEventListener("click", () => {
    if (state.qty > 1) {
      state.qty -= 1;
      renderTotals();
    }
  });
  $("#qtyPlus").addEventListener("click", () => {
    if (state.qty < state.maxQty) {
      state.qty += 1;
      renderTotals();
    } else {
      UI.toast(`สินค้ามีคงเหลือ ${product.stock} ชิ้น`);
    }
  });

  /* ---------- 5) การชำระเงิน: ซ่อน/แสดงช่องแนบสลิป ---------- */
  const slipField = $("#slipField");
  function syncSlipField() {
    const method = $('input[name="payment"]:checked')?.value;
    const isTransfer = method === "transfer";
    slipField.hidden = !isTransfer;
    $("#slip").required = isTransfer;
    if (!isTransfer) {
      $("#slip").value = "";
      $("#slipName").textContent = "แนบไฟล์ (JPG, PNG, PDF ไม่เกิน 5 MB)";
      clearError($("#slip"));
    }
  }
  $$('input[name="payment"]').forEach((r) =>
    r.addEventListener("change", syncSlipField)
  );

  // แสดงชื่อไฟล์ที่เลือก
  $("#slip").addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    $("#slipName").textContent = file
      ? `${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)`
      : "แนบไฟล์ (JPG, PNG, PDF ไม่เกิน 5 MB)";
    if (file) clearError($("#slip"));
  });

  /* =========================================================
     6) FORM VALIDATION
     ---------------------------------------------------------
     แนวคิด: 1 ช่อง = 1 ฟังก์ชันตรวจสอบ ที่คืนข้อความ error
     ถ้าผ่านให้คืน "" (สตริงว่าง)
     ========================================================= */

  const validators = {
    fullName: (v) => {
      const value = v.trim();
      if (!value) return "กรุณากรอกชื่อ-นามสกุล";
      if (value.length < 2) return "ชื่อ-นามสกุลต้องมีอย่างน้อย 2 ตัวอักษร";
      return "";
    },

    phone: (v) => {
      const digits = v.replace(/[-\s]/g, "");
      if (!digits) return "กรุณากรอกเบอร์โทรศัพท์";
      if (!/^0\d{8,9}$/.test(digits))
        return "เบอร์โทรต้องขึ้นต้นด้วย 0 และมี 9–10 หลัก";
      return "";
    },

    email: (v) => {
      const value = v.trim();
      if (!value) return ""; // ไม่บังคับ
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value))
        return "รูปแบบอีเมลไม่ถูกต้อง (เช่น name@example.com)";
      return "";
    },

    address: (v) => {
      const value = v.trim();
      if (!value) return "กรุณากรอกที่อยู่จัดส่ง";
      if (value.length < 10) return "กรุณากรอกที่อยู่ให้ชัดเจน (อย่างน้อย 10 ตัวอักษร)";
      return "";
    },

    province: (v) => (!v ? "กรุณาเลือกจังหวัด" : ""),

    postal: (v) => {
      const value = v.trim();
      if (!value) return "กรุณากรอกรหัสไปรษณีย์";
      if (!/^\d{5}$/.test(value)) return "รหัสไปรษณีย์ต้องเป็นตัวเลข 5 หลัก";
      return "";
    },

    slip: () => {
      const method = $('input[name="payment"]:checked')?.value;
      if (method !== "transfer") return "";

      const file = $("#slip").files?.[0];
      if (!file) return "กรุณาแนบหลักฐานการชำระเงิน";

      const allowed = ["image/jpeg", "image/png", "application/pdf"];
      if (!allowed.includes(file.type))
        return "ไฟล์ต้องเป็น JPG, PNG หรือ PDF เท่านั้น";
      if (file.size > 5 * 1024 * 1024) return "ไฟล์ต้องมีขนาดไม่เกิน 5 MB";
      return "";
    },
  };

  /* ---------- 6.1) ตัวช่วยแสดง/ล้าง error ---------- */
  function fieldWrapper(el) {
    return el.closest(".field");
  }

  function showError(el, message) {
    const wrap = fieldWrapper(el);
    if (!wrap) return;
    wrap.classList.add("is-invalid");

    const errorEl = wrap.querySelector(".field__error");
    if (errorEl) errorEl.textContent = message;

    el.setAttribute("aria-invalid", "true");
    if (errorEl?.id) el.setAttribute("aria-describedby", errorEl.id);
  }

  function clearError(el) {
    const wrap = fieldWrapper(el);
    if (!wrap) return;
    wrap.classList.remove("is-invalid");
    el.removeAttribute("aria-invalid");
    el.removeAttribute("aria-describedby");
  }

  /** ตรวจ 1 field ตามชื่อ แล้วอัปเดต UI */
  function validateField(el) {
    const name = el.name;
    const validator = validators[name];
    if (!validator) return true;

    const message = validator(el.value);
    if (message) {
      showError(el, message);
      return false;
    }
    clearError(el);
    return true;
  }

  /* ---------- 6.2) ตรวจทั้งฟอร์ม ---------- */
  const form = $("#orderForm");

  function validateForm() {
    const invalid = [];

    // ตรวจทุก input/textarea/select ที่มี validator
    $$("input[name], textarea[name], select[name]", form).forEach((el) => {
      if (el.type === "radio" || el.type === "checkbox") return;
      if (!validateField(el)) invalid.push(el);
    });

    // กลุ่ม radio "การชำระเงิน"
    if (!$('input[name="payment"]:checked')) {
      const wrap = fieldWrapper($('input[name="payment"]'));
      wrap.classList.add("is-invalid");
      invalid.push($('input[name="payment"]'));
    } else {
      fieldWrapper($('input[name="payment"]')).classList.remove("is-invalid");
    }

    // checkbox ยอมรับเงื่อนไข
    const terms = $("#terms");
    if (!terms.checked) {
      fieldWrapper(terms).classList.add("is-invalid");
      invalid.push(terms);
    } else {
      fieldWrapper(terms).classList.remove("is-invalid");
    }

    return invalid;
  }

  /* ---------- 6.3) ตรวจแบบ real-time ---------- */
  $$("input[name], textarea[name], select[name]", form).forEach((el) => {
    if (el.type === "radio" || el.type === "checkbox" || el.type === "file") return;

    // ตรวจตอนออกจากช่อง (blur) — ไม่รบกวนขณะพิมพ์
    el.addEventListener("blur", () => {
      if (el.value.trim() !== "") validateField(el);
    });

    // พิมพ์แล้วแก้ถูก -> ลบ error ทันที
    el.addEventListener("input", () => {
      const wrap = fieldWrapper(el);
      if (wrap?.classList.contains("is-invalid")) validateField(el);
    });
  });

  $("#terms").addEventListener("change", (e) => {
    if (e.target.checked) fieldWrapper(e.target).classList.remove("is-invalid");
  });

  $$('input[name="payment"]').forEach((r) =>
    r.addEventListener("change", () =>
      fieldWrapper(r).classList.remove("is-invalid")
    )
  );

  /* ---------- 7) SUBMIT ---------- */
  $("#orderForm").addEventListener("submit", (e) => {
    e.preventDefault();

    const invalid = validateForm();

    if (invalid.length > 0) {
      // โฟกัสช่องแรกที่ผิด + เลื่อนให้เห็น
      const first = invalid[0];
      first.focus({ preventScroll: true });
      first.scrollIntoView({ behavior: "smooth", block: "center" });
      UI.toast(`กรุณาตรวจสอบข้อมูล ${invalid.length} ช่อง`);
      return;
    }

    // ผ่านการตรวจสอบ -> แสดงสรุป (โหมดสาธิต ไม่บันทึกจริง)
    showResult();
  });

  /* ---------- 8) แผงผลลัพธ์ (ไม่ใช่การยืนยันว่าบันทึกแล้ว) ---------- */
  function showResult() {
    const { subtotal, shipping, total } = calcTotals();
    const method =
      $('input[name="payment"]:checked').value === "transfer"
        ? "โอนเงินผ่านธนาคาร"
        : "เก็บเงินปลายทาง (COD)";

    const rows = [
      ["สินค้า", product.name],
      ["จำนวน", `${state.qty} ชิ้น`],
      ["ชื่อผู้สั่งซื้อ", $("#fullName").value.trim()],
      ["เบอร์โทรศัพท์", $("#phone").value.trim()],
      ["อีเมล", $("#email").value.trim() || "— ไม่ระบุ —"],
      ["ที่อยู่จัดส่ง", $("#address").value.trim()],
      ["จังหวัด", $("#province").value],
      ["รหัสไปรษณีย์", $("#postal").value.trim()],
      ["วิธีชำระเงิน", method],
      ["ยอดสินค้า", money(subtotal)],
      ["ค่าจัดส่ง", shipping === 0 ? "ฟรี" : money(shipping)],
      ["ยอดรวมทั้งสิ้น", money(total)],
    ];

    $("#resultRows").innerHTML = rows
      .map(
        ([k, v]) =>
          `<div><dt>${escapeHTML(k)}</dt><dd>${escapeHTML(v)}</dd></div>`
      )
      .join("");

    $("#resultQtyNote").textContent = `จำนวน ${state.qty} ชิ้น · รวม ${money(total)}`;

    // ซ่อนฟอร์ม แสดงผลลัพธ์
    $("#orderForm").hidden = true;
    $("#orderSummary").hidden = true;
    const result = $("#resultPanel");
    result.hidden = false;
    result.scrollIntoView({ behavior: "smooth", block: "start" });

    // announce ให้ screen reader
    UI.toast("ตรวจสอบข้อมูลครบถ้วนแล้ว — ยังไม่มีการบันทึก (โหมดสาธิต)");
  }

  /* ---------- 9) กลับไปแก้ไข ---------- */
  $("#editBtn").addEventListener("click", () => {
    $("#resultPanel").hidden = true;
    $("#orderForm").hidden = false;
    $("#orderSummary").hidden = false;
    $("#fullName").focus();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* ---------- 10) เริ่มทำงาน ---------- */
  syncSlipField();
  renderTotals();
})();
