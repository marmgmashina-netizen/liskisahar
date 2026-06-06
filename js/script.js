(function() {
  "use strict";

  // ===== Локализация =====
  function getLang() {
    return document.body.getAttribute("data-lang") === "en" ? "en" : "ru";
  }

  function t(ru, en) {
    return getLang() === "en" ? en : ru;
  }

  // ===== Активная ссылка =====
  function initActiveNav() {
    const page = document.body.getAttribute("data-page");
    if (!page) return;
    document.querySelectorAll(".main-nav a[data-nav]").forEach(link => {
      if (link.getAttribute("data-nav") === page) {
        link.classList.add("active");
      }
    });
  }

  // ===== Бургер-меню =====
  function initBurger() {
    const btn = document.querySelector(".nav-toggle");
    const nav = document.querySelector(".main-nav");
    if (!btn || !nav) return;
    btn.addEventListener("click", () => {
      nav.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", nav.classList.contains("is-open"));
    });
  }

  // ===== Анимация появления при скролле =====
  function initScrollAnimations() {
    const elements = document.querySelectorAll(".card, .stat-card, .product-card, .vacancy-card, .news-card");
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("fade-in");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    elements.forEach(el => observer.observe(el));
  }

  // ===== Модальное окно обратной связи (оставляем, но без привязки к вакансиям) =====
  function ensureFeedbackModal() {
    if (document.getElementById("feedback-modal-overlay")) return;
    
    const html = `
      <div id="feedback-modal-overlay" class="modal-overlay hidden">
        <div class="modal">
          <div class="modal__header">
            <h2>${t("Обратная связь", "Feedback")}</h2>
            <button type="button" class="modal-close">&times;</button>
          </div>
          <div id="feedback-modal-alert" class="hidden" style="color:#d32f2f;margin-bottom:1rem"></div>
          <form id="feedback-modal-form">
            <div class="form-group">
              <label>${t("Имя", "Name")} *</label>
              <input type="text" name="name" id="fb-name" required>
            </div>
            <div class="form-group">
              <label>Email *</label>
              <input type="email" name="email" id="fb-email" required>
            </div>
            <div class="form-group">
              <label>${t("Телефон", "Phone")}</label>
              <input type="tel" name="phone" id="fb-phone">
            </div>
            <div class="form-group">
              <label>${t("Ваш вопрос", "Your question")} *</label>
              <textarea name="message" id="fb-message" rows="4" required></textarea>
            </div>
            <button type="submit" class="btn btn--primary" style="width:100%">${t("Отправить", "Submit")}</button>
          </form>
        </div>
      </div>
    `;
    
    document.body.insertAdjacentHTML("beforeend", html);
    
    const overlay = document.getElementById("feedback-modal-overlay");
    const form = document.getElementById("feedback-modal-form");
    const closeBtn = overlay.querySelector(".modal-close");
    
    const closeModal = () => overlay.classList.add("hidden");
    
    overlay.addEventListener("click", e => { if (e.target === overlay) closeModal(); });
    closeBtn.addEventListener("click", closeModal);
    document.addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });
    
    form.addEventListener("submit", e => {
      e.preventDefault();
      const name = document.getElementById("fb-name").value.trim();
      const email = document.getElementById("fb-email").value.trim();
      const message = document.getElementById("fb-message").value.trim();
      const alertEl = document.getElementById("feedback-modal-alert");
      
      if (name.length < 2) {
        alertEl.textContent = t("Укажите имя", "Enter name");
        alertEl.classList.remove("hidden");
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        alertEl.textContent = t("Укажите email", "Enter valid email");
        alertEl.classList.remove("hidden");
        return;
      }
      if (message.length < 10) {
        alertEl.textContent = t("Опишите вопрос", "Describe your question");
        alertEl.classList.remove("hidden");
        return;
      }
      
      alert(t("Заявка принята!", "Request accepted!"));
      form.reset();
      closeModal();
    });
  }
  
  function openFeedbackModal(prefill = "") {
    ensureFeedbackModal();
    const overlay = document.getElementById("feedback-modal-overlay");
    if (prefill) document.getElementById("fb-message").value = prefill;
    overlay.classList.remove("hidden");
  }
  
  function initFeedbackTriggers() {
    document.querySelectorAll(".js-open-feedback").forEach(btn => {
      btn.addEventListener("click", () => openFeedbackModal(""));
    });
    // УДАЛЯЕМ ОБРАБОТЧИК ДЛЯ ВАКАНСИЙ
    // document.querySelectorAll(".js-apply-vacancy").forEach(btn => {
    //   btn.addEventListener("click", () => {
    //     const title = btn.getAttribute("data-vacancy") || "";
    //     openFeedbackModal(`Отклик на вакансию: ${title}\n\n`);
    //   });
    // });
  }
  
  // Contact page form
  function initContactForm() {
    const form = document.getElementById("contact-page-form");
    if (!form) return;
    form.addEventListener("submit", e => {
      e.preventDefault();
      alert(t("Заявка отправлена", "Request sent"));
      form.reset();
    });
  }
  
  // Год в футере
  function setYear() {
    const el = document.getElementById("year");
    if (el) el.textContent = new Date().getFullYear();
  }
  
  // Инициализация
  document.addEventListener("DOMContentLoaded", () => {
    initActiveNav();
    initBurger();
    initScrollAnimations();
    ensureFeedbackModal();
    initFeedbackTriggers();
    initContactForm();
    setYear();
  });
})();