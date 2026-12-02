/* =========================================================
   WELLCAIRE — MAIN JAVASCRIPT
   Sticky header, mobile menu, hero slider, counters,
   infinite marquees, journey reveal, and interactive forms
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  initStickyHeader();
  initDesktopDropdowns();
  initMobileDrawer();
  initHeroSlider();
  initTrustCounter();
  initCareCategoriesReveal();
  initServicesMarquee();
  initCareJourney();
  initReviewsMarquee();
  initFadeUpSections();
  initForms();
});

/* 1. Sticky Header Scroll State */
function initStickyHeader() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  const updateHeader = () => {
    if (window.scrollY > 35) {
      header.classList.add('wellcaire-scrolled');
    } else {
      header.classList.remove('wellcaire-scrolled');
    }
  };

  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });
}

/* 1b. Desktop Dropdown Accessibility */
function initDesktopDropdowns() {
  const items = document.querySelectorAll('.site-nav__item--has-dropdown');
  if (!items.length) return;

  const closeAll = () => {
    items.forEach((item) => item.classList.remove('is-open'));
  };

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.site-nav__item--has-dropdown')) {
      closeAll();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAll();
  });
}

/* 2. Mobile Navigation Drawer */
function initMobileDrawer() {
  const toggleBtn = document.querySelector('.site-header__toggle');
  const drawer = document.querySelector('.mobile-drawer');
  const closeBtn = document.querySelector('.mobile-drawer__close');

  if (!toggleBtn || !drawer) return;

  const openDrawer = () => {
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    toggleBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  };

  const closeDrawer = () => {
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    toggleBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  toggleBtn.addEventListener('click', openDrawer);
  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);

  drawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeDrawer);
  });

  drawer.querySelectorAll('.mobile-drawer__subtoggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('aria-controls');
      const sublist = targetId ? document.getElementById(targetId) : null;
      if (!sublist) return;
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
      sublist.classList.toggle('is-open', !expanded);
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
      closeDrawer();
    }
  });
}

/* 3. Hero Slider */
function initHeroSlider() {
  const slider = document.querySelector('.ws-459b5197-slider');
  if (!slider) return;

  const slides = Array.from(slider.querySelectorAll('.ws-459b5197-slide'));
  const dots = Array.from(slider.querySelectorAll('.ws-459b5197-dot'));
  const prevBtn = slider.querySelector('.ws-prev');
  const nextBtn = slider.querySelector('.ws-next');

  if (slides.length <= 1) return;

  let currentIndex = 0;
  let timer = null;
  const duration = parseInt(slider.dataset.duration || '5000', 10);
  const transition = parseInt(slider.dataset.transition || '800', 10);
  const autoplay = slider.dataset.autoplay !== 'false';
  const pauseHover = slider.dataset.pauseHover !== 'false';

  const goToSlide = (nextIdx) => {
    if (nextIdx === currentIndex) return;
    const prevIdx = currentIndex;
    currentIndex = nextIdx;

    slides.forEach((s) => s.classList.remove('is-active', 'is-leaving'));
    dots.forEach((d) => d.classList.remove('is-active'));

    slides[prevIdx].classList.add('is-leaving');
    slides[currentIndex].classList.add('is-active');
    if (dots[currentIndex]) dots[currentIndex].classList.add('is-active');

    setTimeout(() => {
      slides[prevIdx].classList.remove('is-leaving');
    }, transition);

    if (autoplay && !document.hidden) startAutoplay();
  };

  const nextSlide = () => goToSlide((currentIndex + 1) % slides.length);
  const prevSlide = () => goToSlide((currentIndex - 1 + slides.length) % slides.length);

  const startAutoplay = () => {
    clearInterval(timer);
    timer = setInterval(nextSlide, duration);
  };

  const stopAutoplay = () => clearInterval(timer);

  if (nextBtn) nextBtn.addEventListener('click', nextSlide);
  if (prevBtn) prevBtn.addEventListener('click', prevSlide);

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const idx = parseInt(dot.dataset.index || '0', 10);
      goToSlide(idx);
    });
  });

  if (pauseHover) {
    slider.addEventListener('mouseenter', stopAutoplay);
    slider.addEventListener('mouseleave', () => {
      if (autoplay && !document.hidden) startAutoplay();
    });
  }

  let touchStartX = 0;
  slider.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });
  slider.addEventListener('touchend', (e) => {
    const touchEndX = e.changedTouches[0].screenX;
    if (touchStartX - touchEndX > 50) nextSlide();
    else if (touchEndX - touchStartX > 50) prevSlide();
  }, { passive: true });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopAutoplay();
    else if (autoplay) startAutoplay();
  });

  if (autoplay && !document.hidden) startAutoplay();
}

/* 4. Trust Bar Counter */
function initTrustCounter() {
  document.querySelectorAll('.wellcaire-trust').forEach((section) => {
    const counter = section.querySelector('.wellcaire-count');
    if (!counter) return;

    const target = parseInt(counter.dataset.target || '250', 10);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const animateCounter = () => {
      if (reducedMotion) {
        counter.textContent = target;
        return;
      }
      let start = null;
      const duration = 1200;

      const step = (ts) => {
        if (start === null) start = ts;
        const progress = Math.min((ts - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 4);
        counter.textContent = Math.floor(target * eased);
        if (progress < 1) requestAnimationFrame(step);
        else counter.textContent = target;
      };
      requestAnimationFrame(step);
    };

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          animateCounter();
          observer.disconnect();
        }
      }, { threshold: 0.35 });
      observer.observe(section);
    } else {
      animateCounter();
    }
  });
}

/* 5. Care Categories Stagger Reveal */
function initCareCategoriesReveal() {
  const cards = document.querySelectorAll('.wc-categories-dc12377b .wc-card');
  if (!cards.length) return;

  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    cards.forEach((c) => c.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    let delayStep = 0;
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const delay = delayStep * 90;
        delayStep += 1;
        setTimeout(() => entry.target.classList.add('is-visible'), delay);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  cards.forEach((card) => observer.observe(card));
}

/* 6. Services Marquee Seamless Loop */
function initServicesMarquee() {
  document.querySelectorAll('.wc-services').forEach((section) => {
    if (section.dataset.wcReady === 'true') return;
    section.dataset.wcReady = 'true';

    const track = section.querySelector('.wc-services__track');
    const original = track ? track.querySelector('.wc-services__group') : null;
    if (!track || !original) return;

    const clone = original.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    clone.querySelectorAll('a').forEach((link) => link.setAttribute('tabindex', '-1'));
    track.appendChild(clone);
  });
}

/* 7. Care Journey Staircase Reveal + Path Draw */
function initCareJourney() {
  const root = document.getElementById('wc-care-journey');
  if (!root || root.dataset.wcjInitialized === 'true') return;
  root.dataset.wcjInitialized = 'true';

  const items = root.querySelectorAll('.wcj-reveal');
  const path = root.querySelector('.wcj-path-line');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduceMotion || !('IntersectionObserver' in window)) {
    items.forEach((item) => item.classList.add('wcj-in-view'));
    if (path) {
      path.classList.add('wcj-path-visible');
      path.style.strokeDashoffset = '0';
    }
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('wcj-in-view');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  items.forEach((item) => observer.observe(item));

  if (path) {
    const pathObserver = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        path.classList.add('wcj-path-visible');
        pathObserver.unobserve(root);
      }
    }, { threshold: 0.08 });
    pathObserver.observe(root);
  }
}

/* 8. Patient Stories Reviews Marquee */
function initReviewsMarquee() {
  const track = document.querySelector('.wellcaire-reviews-6d93119f .wc-slider-track');
  if (!track) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    track.style.animation = 'none';
    track.parentElement.style.overflowX = 'auto';
  }
}

/* 9. Generic Subpage Fade-Up Observer */
function initFadeUpSections() {
  const els = document.querySelectorAll('.wc-fade-up');
  if (!els.length) return;

  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    els.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  els.forEach((el) => observer.observe(el));
}

/* 10. Interactive Forms (Appointment, Contact, Newsletter) */
function initForms() {
  document.querySelectorAll('[data-wc-form]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      const feedback = form.querySelector('.form-feedback');
      const formType = form.dataset.wcForm;
      let message = 'Thank you! Your submission has been received.';

      if (formType === 'appointment') {
        message = 'Thank you! Your appointment request has been received. Our physiotherapy team will confirm shortly.';
      } else if (formType === 'contact') {
        message = 'Thank you for reaching out! We have received your message and will reply within 24 hours.';
      } else if (formType === 'newsletter') {
        message = 'Thank you for subscribing to the Wellcaire wellness newsletter!';
      }

      if (feedback) {
        feedback.textContent = message;
        feedback.className = 'form-feedback is-success';
      }
      form.reset();
    });
  });
}
