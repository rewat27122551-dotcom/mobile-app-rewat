/* =========================================================
   product.js — หน้า product.html (รายละเอียดสินค้า)
   หน้าที่: อ่าน ?id= แล้ววาดข้อมูลลงหน้า + จัดการกรณีไม่พบสินค้า
   ========================================================= */

(() => {
  const { $, escapeHTML, money, param, stockInfo, applyGradient, stockBadge } = UI;

  UI.initCommon();

  const id = param("id");
  const product = findProduct(id);

  /* ---------- กรณีไม่พบสินค้า / ไม่ได้ระบุ id ---------- */
  if (!product) {
    $("#productView").hidden = true;
    $("#notFound").hidden = false;
    $("#notFoundBack").addEventListener("click", () => history.back());
    return;
  }

  /* ---------- 1) เติมข้อมูลพื้นฐาน ---------- */
  document.title = `${product.name} | ${SHOP.name}`;
  $("#crumbName").textContent = product.name;

  const media = $("#productMedia");
  applyGradient(media, product);
  $("#productEmoji").textContent = product.emoji;

  $("#productCategory").textContent = categoryLabel(product.category);
  $("#productSku").textContent = product.sku;
  $("#productName").textContent = product.name;
  $("#productTagline").textContent = product.tagline;
  $("#productDescription").textContent = product.description;
  $("#productRating").innerHTML = `<span class="star" aria-hidden="true">★</span>
    <b>${product.rating.toFixed(1)}</b> (${product.reviews} รีวิว)`;

  const priceText = money(product.price);
  $("#productPrice").textContent = priceText;
  $("#buybarPrice").textContent = priceText;

  // badge สถานะสต็อก (แสดง 2 ที่: หัวข้อ + แถบซื้อ)
  $("#productStock").innerHTML = stockBadge(product.stock);
  $("#buybarStock").innerHTML = stockBadge(product.stock);

  /* ---------- 2) จุดเด่น ---------- */
  $("#highlightList").innerHTML = product.highlights
    .map((h) => `<li>${escapeHTML(h)}</li>`)
    .join("");

  /* ---------- 3) ตารางข้อมูลสินค้า ---------- */
  const rows = [
    ...product.specs,
    { k: "รหัสสินค้า", v: product.sku },
    { k: "คงเหลือ", v: product.stock > 0 ? `${product.stock} ชิ้น` : "สินค้าหมด" },
  ];
  $("#specList").innerHTML = rows
    .map(
      (r) => `<div><dt>${escapeHTML(r.k)}</dt><dd>${escapeHTML(r.v)}</dd></div>`
    )
    .join("");

  /* ---------- 4) ปุ่มสั่งซื้อ ----------
     ถ้าสินค้าหมด -> ปิดปุ่ม (aria-disabled + block คลิก)
     ถ้ามีของ  -> พาไป order.html?id=...                        */
  const info = stockInfo(product.stock);
  const buyButtons = [$("#buyBtn"), $("#buybarBtn")].filter(Boolean);

  buyButtons.forEach((btn) => {
    if (info.disabled) {
      btn.textContent = "สินค้าหมด";
      btn.setAttribute("aria-disabled", "true");
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        UI.toast("สินค้ารายการนี้หมดแล้ว กรุณาเลือกสินค้าอื่น");
      });
    } else {
      btn.setAttribute(
        "href",
        `order.html?id=${encodeURIComponent(product.id)}`
      );
      btn.textContent = "สั่งซื้อสินค้า";
    }
  });

  /* ---------- 5) สินค้าที่เกี่ยวข้อง ---------- */
  $("#relatedGrid").innerHTML = findRelated(product, 3).map(UI.productCard).join("");

  /* ---------- 6) แสดงผล ---------- */
  $("#productView").hidden = false;
})();
