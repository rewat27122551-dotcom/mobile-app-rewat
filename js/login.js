/**
 * OMEGA Gaming & Gadget Store - Standalone Login Page Script (index.html)
 * รองรับทั้งการส่งข้อมูลไปยัง PHP Form Handler (process_form.php บน XAMPP)
 * และการจำลองฝั่ง Frontend (กรณีเปิดไฟล์ผ่าน file:// โดยตรง)
 */

(function () {
  "use strict";

  let showPassword = false;

  function openLoginModal(title, htmlContent) {
    const backdrop = document.getElementById("login-modal");
    const titleEl = document.getElementById("login-modal-title");
    const bodyEl = document.getElementById("login-modal-body");
    if (!backdrop || !titleEl || !bodyEl) return;

    titleEl.textContent = title;
    bodyEl.innerHTML = htmlContent;
    backdrop.classList.add("open");
  }

  function closeLoginModal() {
    const backdrop = document.getElementById("login-modal");
    if (backdrop) backdrop.classList.remove("open");
  }

  function detectMockRole(username) {
    const lower = username.toLowerCase();
    if (lower.includes("admin")) return "admin";
    if (lower.includes("warehouse") || lower.includes("stock") || lower.includes("pack")) return "warehouse";
    return "customer";
  }

  document.addEventListener("DOMContentLoaded", () => {
    const loginForm = document.getElementById("omega-login-form");
    const userEl = document.getElementById("login-username");
    const passEl = document.getElementById("login-password");
    const pillUser = document.getElementById("pill-login-user");
    const pillPass = document.getElementById("pill-login-pass");
    const errUser = document.getElementById("err-login-user");
    const errPass = document.getElementById("err-login-pass");
    const togglePassBtn = document.getElementById("toggle-pass-btn");

    // ปุ่มเปิด/ปิดตาดูรหัสผ่าน
    if (togglePassBtn && passEl) {
      togglePassBtn.addEventListener("click", () => {
        showPassword = !showPassword;
        passEl.type = showPassword ? "text" : "password";
        togglePassBtn.innerHTML = showPassword ? "&#128065;" : "&#128584;";
      });
    }

    // ตรวจสอบ Form Validation เมื่อกดปุ่ม "เข้าสู่ระบบ"
    if (loginForm) {
      loginForm.addEventListener("submit", (e) => {
        const isHttpServer =
          window.location.protocol === "http:" || window.location.protocol === "https:";

        // หากเปิดผ่าน XAMPP (http://localhost/...) ให้ส่งฟอร์มแบบ POST ไปที่ process_form.php
        // เพื่อให้ PHP ทำหน้าที่ตรวจสอบข้อมูลฝั่ง Server (Server-Side Validation) และแสดงผล
        if (isHttpServer) {
          return; // ปล่อยให้ Browser ส่ง HTTP POST ไปยัง process_form.php ตาม attribute action
        }

        // กรณีเปิดไฟล์โดยตรง (file://) จะใช้ JS Validation และจำลองการเปลี่ยนหน้า
        e.preventDefault();
        const userVal = userEl.value.trim();
        const passVal = passEl.value.trim();
        let valid = true;

        if (userVal.length < 3) {
          pillUser.classList.add("input-error");
          errUser.classList.add("visible");
          valid = false;
        } else {
          pillUser.classList.remove("input-error");
          errUser.classList.remove("visible");
        }

        if (passVal.length < 4) {
          pillPass.classList.add("input-error");
          errPass.classList.add("visible");
          valid = false;
        } else {
          pillPass.classList.remove("input-error");
          errPass.classList.remove("visible");
        }

        if (!valid) return;

        const targetRole = detectMockRole(userVal);
        window.location.href = `app.html?role=${encodeURIComponent(targetRole)}&user=${encodeURIComponent(userVal)}`;
      });
    }

    // ปุ่มเข้าสู่ระบบด้วย Google (จำลอง)
    const googleBtn = document.getElementById("google-login-btn");
    if (googleBtn) {
      googleBtn.addEventListener("click", () => {
        window.location.href = "app.html?role=customer&user=google_user@omega.gg";
      });
    }

    // ปุ่มลืมรหัสผ่าน?
    const forgotBtn = document.getElementById("forgot-pass-btn");
    if (forgotBtn) {
      forgotBtn.addEventListener("click", () => {
        openLoginModal(
          "ลืมรหัสผ่าน? (โหมดจำลอง Frontend & PHP)",
          `<p style="font-size: 0.88rem; color: var(--text-muted); margin-bottom: 10px;">
            ขณะนี้ระบบทำงานในโหมดสาธิต (ยังไม่ได้เชื่อมต่อฐานข้อมูลจริง) คุณสามารถทดสอบส่งฟอร์มไปยัง <code>process_form.php</code> ได้ด้วยบัญชีจำลองดังนี้:
          </p>
          <ul style="font-size: 0.84rem; color: var(--primary-deep); padding-left: 18px; margin-bottom: 12px;">
            <li><strong>ฝั่งลูกค้า:</strong> กรอกชื่อใดก็ได้ (เช่น <code>somying</code>) รหัสผ่าน <code>1234</code></li>
            <li><strong>ฝั่งแอดมิน:</strong> กรอก <code>admin</code> รหัสผ่าน <code>1234</code></li>
            <li><strong>ฝั่งคลังสินค้า:</strong> กรอก <code>warehouse</code> รหัสผ่าน <code>1234</code></li>
          </ul>`
        );
      });
    }

    // ปุ่มสมัครสมาชิก
    const registerBtn = document.getElementById("register-mock-btn");
    if (registerBtn) {
      registerBtn.addEventListener("click", () => {
        openLoginModal(
          "สมัครสมาชิก OMEGA Store (โหมดจำลอง)",
          `<p style="font-size: 0.88rem; color: var(--text-muted);">
            ระบบบันทึกข้อมูลสมาชิกใหม่จะเชื่อมต่อกับฐานข้อมูลในเฟสถัดไป ปัจจุบันสามารถกรอกชื่อผู้ใช้ (3 ตัวอักษรขึ้นไป) และรหัสผ่าน (4 ตัวอักษรขึ้นไป) แล้วกด <strong>"เข้าสู่ระบบ"</strong> เพื่อทดสอบการรับค่าด้วย PHP (<code>process_form.php</code>) ได้ทันทีครับ
          </p>`
        );
      });
    }

    const closeBtn = document.getElementById("login-modal-close");
    if (closeBtn) {
      closeBtn.addEventListener("click", closeLoginModal);
    }

    const modalBackdrop = document.getElementById("login-modal");
    if (modalBackdrop) {
      modalBackdrop.addEventListener("click", (e) => {
        if (e.target === modalBackdrop) closeLoginModal();
      });
    }
  });
})();
