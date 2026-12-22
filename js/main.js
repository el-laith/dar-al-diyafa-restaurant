/**
 * دار الضيافة (Dar Al-Diyafa) — Main Application Script
 * Luxury Egyptian Fine Dining • Cairo, Nasr City • RTL Accessible Vanilla JS
 */
(function () {
  'use strict';

  document.documentElement.classList.add('js-enabled');

  /* ==================== HELPERS ==================== */
  const ARABIC_DIGITS_MAP = {
    '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4',
    '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9',
    '۰': '0', '۱': '1', '۲': '2', '۳': '3', '۴': '4',
    '۵': '5', '۶': '6', '۷': '7', '۸': '8', '۹': '9'
  };

  function toWesternDigits(value) {
    return String(value || '').replace(/[٠-٩۰-۹]/g, function (ch) {
      return ARABIC_DIGITS_MAP[ch] || ch;
    });
  }

  function toArabicDigits(value) {
    const eastern = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
    return String(value).replace(/\d/g, function (d) {
      return eastern[Number(d)];
    });
  }

  function getLocalISODate(dateObj) {
    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getDate()).padStart(2, '0');
    return year + '-' + month + '-' + day;
  }

  /* ==================== 1. IMAGE FALLBACK SWEEP ==================== */
  function initImageFallbacks() {
    const images = document.querySelectorAll('img');
    images.forEach(function (img) {
      img.addEventListener('error', function () {
        if (typeof window.__darImgFallback === 'function') {
          window.__darImgFallback(img);
        }
      });
      if (img.complete && img.naturalWidth === 0) {
        if (typeof window.__darImgFallback === 'function') {
          window.__darImgFallback(img);
        }
      }
    });
  }

  /* ==================== 2. HEADER, SCROLL SPY & BACK TO TOP ==================== */
  function initHeaderAndScroll() {
    const header = document.getElementById('site-header');
    const backToTop = document.getElementById('back-to-top');
    const navLinks = document.querySelectorAll('.nav-link, .drawer-link');
    const sections = document.querySelectorAll('main section[id]');

    function updateScrollState() {
      const scrollY = window.scrollY || window.pageYOffset;

      if (header) {
        header.classList.toggle('is-scrolled', scrollY > 28);
      }

      if (backToTop) {
        backToTop.hidden = scrollY <= 520;
      }

      let currentSectionId = 'hero';
      const triggerLine = scrollY + 150;

      sections.forEach(function (sec) {
        if (sec.offsetTop <= triggerLine) {
          currentSectionId = sec.id;
        }
      });

      navLinks.forEach(function (link) {
        const href = link.getAttribute('href');
        const isMatch = href === '#' + currentSectionId;
        link.classList.toggle('is-active', isMatch);
      });
    }

    window.addEventListener('scroll', updateScrollState, { passive: true });
    updateScrollState();

    if (backToTop) {
      backToTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  /* ==================== 3. MOBILE MENU DRAWER ==================== */
  function initMobileDrawer() {
    const toggleBtn = document.getElementById('menu-toggle');
    const closeBtn = document.getElementById('drawer-close');
    const drawer = document.getElementById('mobile-drawer');
    const backdrop = document.getElementById('drawer-backdrop');

    if (!toggleBtn || !drawer || !backdrop) return;

    let isOpen = false;

    function openDrawer() {
      isOpen = true;
      toggleBtn.setAttribute('aria-expanded', 'true');
      toggleBtn.setAttribute('aria-label', 'إغلاق القائمة الرئيسية');
      drawer.hidden = false;
      drawer.setAttribute('aria-hidden', 'false');
      backdrop.hidden = false;
      void drawer.offsetWidth;
      requestAnimationFrame(function () {
        backdrop.classList.add('is-visible');
        drawer.classList.add('is-open');
      });
      document.body.classList.add('drawer-open');
      if (closeBtn) {
        setTimeout(function () {
          closeBtn.focus();
        }, 60);
      }
    }

    function closeDrawer(restoreFocus) {
      if (!isOpen) return;
      isOpen = false;
      toggleBtn.setAttribute('aria-expanded', 'false');
      toggleBtn.setAttribute('aria-label', 'فتح القائمة الرئيسية');
      drawer.setAttribute('aria-hidden', 'true');
      drawer.classList.remove('is-open');
      backdrop.classList.remove('is-visible');
      document.body.classList.remove('drawer-open');

      setTimeout(function () {
        if (!isOpen) {
          backdrop.hidden = true;
          drawer.hidden = true;
        }
      }, 320);

      if (restoreFocus) {
        toggleBtn.focus();
      }
    }

    toggleBtn.addEventListener('click', function () {
      if (isOpen) {
        closeDrawer(true);
      } else {
        openDrawer();
      }
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        closeDrawer(true);
      });
    }

    backdrop.addEventListener('click', function () {
      closeDrawer(true);
    });

    drawer.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
      anchor.addEventListener('click', function () {
        closeDrawer(false);
      });
    });

    document.addEventListener('keydown', function (e) {
      if (!isOpen) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        closeDrawer(true);
        return;
      }

      if (e.key === 'Tab') {
        const focusables = drawer.querySelectorAll('button, a[href]');
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    window.addEventListener('resize', function () {
      if (isOpen && window.innerWidth >= 992) {
        closeDrawer(false);
      }
    });
  }

  /* ==================== 4. ACCESSIBLE MENU TABS ==================== */
  function initMenuTabs() {
    const tablist = document.querySelector('.menu-tablist');
    if (!tablist) return;

    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
    const panels = Array.from(document.querySelectorAll('.menu-panel[role="tabpanel"]'));

    function activateTab(targetTab, shouldFocus) {
      tabs.forEach(function (tab) {
        const selected = tab === targetTab;
        tab.classList.toggle('is-active', selected);
        tab.setAttribute('aria-selected', selected ? 'true' : 'false');
        tab.setAttribute('tabindex', selected ? '0' : '-1');
      });

      const targetPanelId = targetTab.getAttribute('aria-controls');
      panels.forEach(function (panel) {
        const isMatch = panel.id === targetPanelId;
        panel.classList.toggle('is-active', isMatch);
        panel.hidden = !isMatch;
      });

      if (shouldFocus) {
        targetTab.focus();
      }
    }

    tabs.forEach(function (tab, index) {
      tab.addEventListener('click', function () {
        activateTab(tab, false);
      });

      tab.addEventListener('keydown', function (e) {
        let nextIndex = null;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
          nextIndex = (index + 1) % tabs.length;
        } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
          nextIndex = (index - 1 + tabs.length) % tabs.length;
        } else if (e.key === 'Home') {
          nextIndex = 0;
        } else if (e.key === 'End') {
          nextIndex = tabs.length - 1;
        }

        if (nextIndex !== null) {
          e.preventDefault();
          activateTab(tabs[nextIndex], true);
        }
      });
    });
  }

  /* ==================== 5. FEATURED DISH -> RESERVATION PREFILL ==================== */
  function initFeaturedDishBooking() {
    const dishButtons = document.querySelectorAll('.reserve-dish-btn');
    const reservationSection = document.getElementById('reservation');
    const specialRequests = document.getElementById('special-requests');
    const guestNameInput = document.getElementById('guest-name');
    const newBookingBtn = document.getElementById('new-booking-btn');
    const bookingSuccess = document.getElementById('booking-success');

    dishButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const dishName = btn.getAttribute('data-dish');
        if (bookingSuccess && !bookingSuccess.hidden && newBookingBtn) {
          newBookingBtn.click();
        }

        if (specialRequests && dishName) {
          const note = 'طلب تجهيز الطبق المميز: «' + dishName + '»';
          if (!specialRequests.value.includes(dishName)) {
            specialRequests.value = specialRequests.value.trim()
              ? specialRequests.value.trim() + '\n' + note
              : note;
          }
        }

        if (reservationSection) {
          reservationSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }

        setTimeout(function () {
          if (guestNameInput && !guestNameInput.value.trim()) {
            guestNameInput.focus({ preventScroll: true });
          } else if (specialRequests) {
            specialRequests.focus({ preventScroll: true });
          }
        }, 550);
      });
    });
  }

  /* ==================== 6. PHOTO GALLERY LIGHTBOX ==================== */
  function initGalleryLightbox() {
    const items = Array.from(document.querySelectorAll('.gallery-item'));
    const lightbox = document.getElementById('gallery-lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const lightboxCounter = document.getElementById('lightbox-counter');
    const closeBtn = document.getElementById('lightbox-close');
    const prevBtn = document.getElementById('lightbox-prev');
    const nextBtn = document.getElementById('lightbox-next');
    const backdrop = document.getElementById('lightbox-backdrop');

    if (!items.length || !lightbox || !lightboxImg) return;

    let currentIndex = 0;
    let lastTrigger = null;

    function renderSlide(index) {
      currentIndex = (index + items.length) % items.length;
      const btn = items[currentIndex];
      const thumbImg = btn.querySelector('img');
      const fullSrc = btn.getAttribute('data-full') || (thumbImg ? thumbImg.src : '');
      const caption = btn.getAttribute('data-caption') || '';
      const altText = thumbImg ? thumbImg.alt : caption;

      delete lightboxImg.dataset.fallbackApplied;
      lightboxImg.classList.remove('img-fallback-active');
      lightboxImg.setAttribute('data-title', caption.split('—')[0].trim() || 'دار الضيافة');
      lightboxImg.alt = altText;
      lightboxImg.src = fullSrc;

      if (lightboxCaption) {
        lightboxCaption.textContent = caption;
      }
      if (lightboxCounter) {
        lightboxCounter.textContent = toArabicDigits(currentIndex + 1) + ' من ' + toArabicDigits(items.length);
      }
    }

    function openLightbox(index, triggerEl) {
      lastTrigger = triggerEl || null;
      renderSlide(index);
      lightbox.hidden = false;
      document.body.classList.add('modal-open');
      if (closeBtn) {
        closeBtn.focus();
      }
    }

    function closeLightbox() {
      if (lightbox.hidden) return;
      lightbox.hidden = true;
      document.body.classList.remove('modal-open');
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
    }

    items.forEach(function (item, idx) {
      item.addEventListener('click', function () {
        openLightbox(idx, item);
      });
    });

    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    if (backdrop) backdrop.addEventListener('click', closeLightbox);
    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        renderSlide(currentIndex - 1);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        renderSlide(currentIndex + 1);
      });
    }

    document.addEventListener('keydown', function (e) {
      if (lightbox.hidden) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeLightbox();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        renderSlide(currentIndex + 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        renderSlide(currentIndex - 1);
      }
    });
  }

  /* ==================== 7. TABLE RESERVATION FORM & VALIDATION ==================== */
  function initReservationForm() {
    const form = document.getElementById('reservation-form');
    const successPanel = document.getElementById('booking-success');
    const newBookingBtn = document.getElementById('new-booking-btn');

    if (!form || !successPanel) return;

    const fields = {
      name: document.getElementById('guest-name'),
      phone: document.getElementById('guest-phone'),
      email: document.getElementById('guest-email'),
      count: document.getElementById('guest-count'),
      date: document.getElementById('booking-date'),
      time: document.getElementById('booking-time'),
      area: document.getElementById('seating-area'),
      notes: document.getElementById('special-requests')
    };

    const today = new Date();
    const todayISO = getLocalISODate(today);

    if (fields.date) {
      fields.date.min = todayISO;
      if (!fields.date.value) {
        fields.date.value = todayISO;
      }
    }

    function setFieldError(input, errorId, message) {
      const errEl = document.getElementById(errorId);
      if (!input) return;
      if (message) {
        input.setAttribute('aria-invalid', 'true');
        if (errEl) errEl.textContent = message;
      } else {
        input.setAttribute('aria-invalid', 'false');
        if (errEl) errEl.textContent = '';
      }
    }

    function validateName() {
      const val = fields.name.value.trim();
      if (!val) {
        setFieldError(fields.name, 'err-guest-name', 'يرجى إدخال الاسم الكامل.');
        return false;
      }
      if (val.length < 3) {
        setFieldError(fields.name, 'err-guest-name', 'يرجى إدخال اسم لا يقل عن 3 أحرف.');
        return false;
      }
      setFieldError(fields.name, 'err-guest-name', '');
      return true;
    }

    function validatePhone() {
      const raw = toWesternDigits(fields.phone.value).trim();
      if (!raw) {
        setFieldError(fields.phone, 'err-guest-phone', 'يرجى إدخال رقم الموبايل لتأكيد الحجز.');
        return false;
      }
      const cleaned = raw.replace(/[\s\-().]/g, '');
      if (!/^\+?\d{8,15}$/.test(cleaned)) {
        setFieldError(fields.phone, 'err-guest-phone', 'يرجى إدخال رقم موبايل صحيح (مثال: 01111111111).');
        return false;
      }
      setFieldError(fields.phone, 'err-guest-phone', '');
      return true;
    }

    function validateEmail() {
      const val = toWesternDigits(fields.email.value).trim();
      if (!val) {
        setFieldError(fields.email, 'err-guest-email', '');
        return true;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val)) {
        setFieldError(fields.email, 'err-guest-email', 'يرجى إدخال بريد إلكتروني صحيح أو ترك الحقل فارغًا.');
        return false;
      }
      setFieldError(fields.email, 'err-guest-email', '');
      return true;
    }

    function validateCount() {
      if (!fields.count.value) {
        setFieldError(fields.count, 'err-guest-count', 'يرجى اختيار عدد الضيوف.');
        return false;
      }
      setFieldError(fields.count, 'err-guest-count', '');
      return true;
    }

    function validateDate() {
      const val = fields.date.value;
      const minISO = getLocalISODate(new Date());
      if (!val) {
        setFieldError(fields.date, 'err-booking-date', 'يرجى تحديد تاريخ الحجز.');
        return false;
      }
      if (val < minISO) {
        setFieldError(fields.date, 'err-booking-date', 'لا يمكن اختيار تاريخ سابق، يرجى اختيار اليوم أو تاريخ قادم.');
        return false;
      }
      setFieldError(fields.date, 'err-booking-date', '');
      return true;
    }

    function validateTime() {
      if (!fields.time.value) {
        setFieldError(fields.time, 'err-booking-time', 'يرجى اختيار وقت الحضور.');
        return false;
      }
      setFieldError(fields.time, 'err-booking-time', '');
      return true;
    }

    const validators = [
      { input: fields.name, fn: validateName },
      { input: fields.phone, fn: validatePhone },
      { input: fields.email, fn: validateEmail },
      { input: fields.count, fn: validateCount },
      { input: fields.date, fn: validateDate },
      { input: fields.time, fn: validateTime }
    ];

    validators.forEach(function (item) {
      if (!item.input) return;
      const eventName = item.input.tagName === 'SELECT' ? 'change' : 'input';
      item.input.addEventListener(eventName, function () {
        if (item.input.getAttribute('aria-invalid') === 'true') {
          item.fn();
        }
      });
      item.input.addEventListener('blur', function () {
        if (item.input.value.trim() !== '') {
          item.fn();
        }
      });
    });

    function formatArabicDate(isoString) {
      try {
        const parts = isoString.split('-').map(Number);
        const dt = new Date(parts[0], parts[1] - 1, parts[2]);
        return new Intl.DateTimeFormat('ar-EG', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        }).format(dt);
      } catch (err) {
        return isoString;
      }
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      let firstInvalid = null;
      validators.forEach(function (item) {
        const valid = item.fn();
        if (!valid && !firstInvalid) {
          firstInvalid = item.input;
        }
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      const refNum = 'DD-' + Math.floor(1000 + Math.random() * 9000);
      const formattedDate = formatArabicDate(fields.date.value);

      const submitBtn = form.querySelector('button[type="submit"]');
      const originalBtnText = submitBtn ? submitBtn.textContent : '';
      let statusEl = document.getElementById('booking-submit-status');
      if (!statusEl) {
        statusEl = document.createElement('p');
        statusEl.id = 'booking-submit-status';
        statusEl.className = 'field-error';
        statusEl.setAttribute('role', 'alert');
        if (submitBtn && submitBtn.parentNode) {
          submitBtn.parentNode.insertBefore(statusEl, submitBtn.nextSibling);
        }
      }
      statusEl.textContent = '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'جاري إرسال طلب الحجز...';
      }

      const payload = {
        name: fields.name.value.trim(),
        phone: toWesternDigits(fields.phone.value).trim(),
        email: fields.email ? toWesternDigits(fields.email.value).trim() : '',
        date: formattedDate,
        time: fields.time.value,
        guests: fields.count.value,
        area: fields.area ? fields.area.value : '',
        notes: fields.notes ? fields.notes.value.trim() : '',
        ref: refNum
      };

      fetch('https://m7laith.app.n8n.cloud/webhook/dar-al-diyafa-form', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).then(function (res) {
        if (!res.ok) throw new Error('submit failed');
        return res.json().catch(function () { return {}; });
      }).then(function () {
        showSuccess();
      }).catch(function () {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalBtnText;
        }
        statusEl.textContent = 'حصلت مشكلة في إرسال طلب الحجز، جرّب تاني أو كلّمنا واتساب على 01111111111.';
      });

      function showSuccess() {

      document.getElementById('confirm-name').textContent = fields.name.value.trim();
      document.getElementById('confirm-ref').textContent = refNum;
      document.getElementById('confirm-datetime').textContent = formattedDate + ' • ' + fields.time.value;
      document.getElementById('confirm-guests').textContent = fields.count.value;
      document.getElementById('confirm-area').textContent = fields.area ? fields.area.value : 'القاعة الرئيسية الفاخرة';

      const notesRow = document.getElementById('confirm-notes-row');
      const notesVal = fields.notes ? fields.notes.value.trim() : '';
      if (notesRow) {
        if (notesVal) {
          document.getElementById('confirm-notes').textContent = notesVal;
          notesRow.hidden = false;
        } else {
          notesRow.hidden = true;
        }
      }

      form.hidden = true;
      successPanel.hidden = false;
      successPanel.focus({ preventScroll: true });
      }
    });

    if (newBookingBtn) {
      newBookingBtn.addEventListener('click', function () {
        form.reset();
        if (fields.date) {
          fields.date.value = getLocalISODate(new Date());
        }
        validators.forEach(function (item) {
          if (item.input) {
            item.input.setAttribute('aria-invalid', 'false');
          }
        });
        form.querySelectorAll('.field-error').forEach(function (el) {
          el.textContent = '';
        });

        successPanel.hidden = true;
        form.hidden = false;
        if (fields.name) {
          fields.name.focus();
        }
      });
    }
  }

  /* ==================== 8. LIVE RESTAURANT OPEN/CLOSED STATUS (CAIRO HOURS) ==================== */
  function initLiveOpenStatus() {
    const badge = document.getElementById('live-open-status');
    if (!badge) return;
    const label = badge.querySelector('.status-label');
    if (!label) return;

    // Daily 12:00 PM – 12:00 AM; Thursday & Friday extend until 1:00 AM (Fri & Sat 00:00–01:00)
    const now = new Date();
    const day = now.getDay(); // 0=Sun .. 4=Thu, 5=Fri, 6=Sat
    const minutesNow = now.getHours() * 60 + now.getMinutes();

    const lateNightCarryOver = (day === 5 || day === 6) && minutesNow < 60;
    const regularOpen = minutesNow >= 12 * 60;

    const isOpen = regularOpen || lateNightCarryOver;
    if (isOpen) {
      badge.classList.remove('is-closed');
      label.textContent = 'مفتوح الآن لاستقبالكم';
    } else {
      badge.classList.add('is-closed');
      label.textContent = 'مغلق حاليًا • نفتح 12:00 ظهرًا';
    }
  }

  /* ==================== 9. FOOTER NEWSLETTER FORM ==================== */
  function initNewsletterForm() {
    const form = document.getElementById('newsletter-form');
    const emailInput = document.getElementById('newsletter-email');
    const feedback = document.getElementById('newsletter-feedback');

    if (!form || !emailInput || !feedback) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const val = toWesternDigits(emailInput.value).trim();

      feedback.classList.remove('is-error', 'is-success');

      if (!val) {
        feedback.textContent = 'يرجى إدخال بريدكم الإلكتروني للاشتراك.';
        feedback.classList.add('is-error');
        emailInput.focus();
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val)) {
        feedback.textContent = 'يرجى التأكد من كتابة البريد الإلكتروني بصيغة صحيحة.';
        feedback.classList.add('is-error');
        emailInput.focus();
        return;
      }

      feedback.textContent = 'شكرًا لانضمامكم! ستصلكم عروض ومواسم دار الضيافة قريبًا.';
      feedback.classList.add('is-success');
      form.reset();
    });
  }

  /* ==================== 10. SCROLL REVEAL ANIMATIONS ==================== */
  function initScrollReveal() {
    const revealEls = Array.from(document.querySelectorAll('.reveal'));
    if (!revealEls.length) return;

    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !('IntersectionObserver' in window)) {
      revealEls.forEach(function (el) {
        el.classList.add('is-revealed');
      });
      return;
    }

    function revealVisibleNow() {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      revealEls.forEach(function (el) {
        if (el.classList.contains('is-revealed')) return;
        const rect = el.getBoundingClientRect();
        if (rect.top < vh + 60 && rect.bottom > -60) {
          el.classList.add('is-revealed');
        }
      });
    }

    const observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            obs.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: '60px 0px 60px 0px',
        threshold: 0.01
      }
    );

    revealEls.forEach(function (el) {
      observer.observe(el);
    });

    revealVisibleNow();
    window.addEventListener('scroll', revealVisibleNow, { passive: true });
    window.addEventListener('resize', revealVisibleNow, { passive: true });
  }

  /* ==================== 11. DYNAMIC YEAR ==================== */
  function initDynamicYear() {
    const yearEl = document.getElementById('current-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  /* ==================== BOOTSTRAP ==================== */
  document.addEventListener('DOMContentLoaded', function () {
    initImageFallbacks();
    initHeaderAndScroll();
    initMobileDrawer();
    initMenuTabs();
    initFeaturedDishBooking();
    initGalleryLightbox();
    initReservationForm();
    initLiveOpenStatus();
    initNewsletterForm();
    initScrollReveal();
    initDynamicYear();
  });

  window.addEventListener('load', initImageFallbacks);
})();
