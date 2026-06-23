/* ═══════════════════════════════════════════════════════════
   DND ECONÓMICAS — MAIN JAVASCRIPT
   Funcionalidades: Nav, Hero Carousel, Footer Slider, Form, Modals
   ═══════════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {

  // ── 1. NAVBAR SCROLL & MOBILE MENU ────────────────────────
  const nav = document.getElementById('main-nav');
  const burger = document.getElementById('nav-burger');
  const mobileMenu = document.getElementById('mobile-menu');

  if (nav) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 50) {
        nav.classList.add('scrolled');
      } else {
        nav.classList.remove('scrolled');
      }
    });
  }

  if (burger && mobileMenu) {
    burger.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = mobileMenu.classList.contains('open');
      burger.setAttribute('aria-expanded', !isOpen);
      mobileMenu.classList.toggle('open');
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (!mobileMenu.contains(e.target) && !burger.contains(e.target)) {
        mobileMenu.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
      }
    });

    // Close menu when clicking a link
    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
      });
    });
  }


  // ── 2. CAROUSEL HELPER & SETUP ────────────────────────────
  function setupCarousel(trackId, prevBtnId, nextBtnId, dotsContainerId, autoPlay = true) {
    const track = document.getElementById(trackId);
    const prevBtn = document.getElementById(prevBtnId);
    const nextBtn = document.getElementById(nextBtnId);
    const dotsContainer = document.getElementById(dotsContainerId);

    if (track) {
      const slides = Array.from(track.children);
      let currentIndex = 0;
      let autoPlayInterval;

      // Create dots
      if (dotsContainer) {
        dotsContainer.innerHTML = '';
        slides.forEach((_, index) => {
          const dot = document.createElement('button');
          dot.classList.add('hero__dot');
          dot.setAttribute('role', 'tab');
          dot.setAttribute('aria-label', `Ir a foto ${index + 1}`);
          if (index === 0) dot.classList.add('active');
          dot.addEventListener('click', () => {
            goToSlide(index);
            if (autoPlay) resetAutoPlay();
          });
          dotsContainer.appendChild(dot);
        });
      }

      const dots = dotsContainer ? Array.from(dotsContainer.children) : [];

      function updateCarousel() {
        if (slides.length === 0) return;
        track.style.transform = `translateX(-${currentIndex * 100}%)`;
        if (dots.length > 0) {
          dots.forEach((dot, index) => {
            dot.classList.toggle('active', index === currentIndex);
          });
        }
      }

      function goToSlide(index) {
        if (slides.length === 0) return;
        currentIndex = (index + slides.length) % slides.length;
        updateCarousel();
      }

      if (prevBtn) {
        prevBtn.addEventListener('click', () => {
          goToSlide(currentIndex - 1);
          if (autoPlay) resetAutoPlay();
        });
      }

      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          goToSlide(currentIndex + 1);
          if (autoPlay) resetAutoPlay();
        });
      }

      function startAutoPlay() {
        if (slides.length <= 1) return;
        autoPlayInterval = setInterval(() => {
          goToSlide(currentIndex + 1);
        }, 5000);
      }

      function resetAutoPlay() {
        clearInterval(autoPlayInterval);
        startAutoPlay();
      }

      updateCarousel();
      if (autoPlay) startAutoPlay();
    }
  }

  // Initialize carousels
  setupCarousel('hero-track', 'carousel-prev', 'carousel-next', 'carousel-dots', true);
  setupCarousel('sesiones-track', 'sesiones-prev', 'sesiones-next', 'sesiones-dots', true);
  setupCarousel('feria-track', 'feria-prev', 'feria-next', 'feria-dots', true);


  // ── 3. FOOTER INFINITE SLIDER ──────────────────────────────
  const footerTrack = document.getElementById('footer-track');
  if (footerTrack) {
    // Duplicate slider items to make the continuous loop infinite
    const items = Array.from(footerTrack.children);
    items.forEach(item => {
      const clone = item.cloneNode(true);
      footerTrack.appendChild(clone);
    });
  }


  // ── 4. FORMULARIO "SUMATE" (FORMSPREE) ─────────────────────
  const form = document.getElementById('sumate-form');
  const formSuccess = document.getElementById('form-success');
  const formError = document.getElementById('form-error');

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      formError.classList.add('hidden');
      formError.textContent = '';

      // Simple frontend validation
      const nombre = document.getElementById('nombre').value.trim();
      const anio = document.getElementById('anio').value;
      const carrera = document.getElementById('carrera').value;
      const ciudad = document.getElementById('ciudad').value.trim();
      const telefono = document.getElementById('telefono').value.trim();

      if (!nombre || !anio || !carrera || !ciudad || !telefono) {
        showError('Por favor, completa todos los campos obligatorios (*).');
        return;
      }

      const submitBtn = document.getElementById('sumate-submit-btn');
      const originalBtnText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML = 'Enviando...';

      try {
        const formData = new FormData(form);
        const response = await fetch(form.action, {
          method: 'POST',
          body: formData,
          headers: {
            'Accept': 'application/json'
          }
        });

        if (response.ok) {
          form.reset();
          form.style.display = 'none';
          formSuccess.classList.add('visible');
        } else {
          const data = await response.json();
          if (data.errors) {
            showError(data.errors.map(err => err.message).join(', '));
          } else {
            showError('Hubo un problema al enviar el formulario. Intentalo de nuevo más tarde.');
          }
        }
      } catch (error) {
        showError('Error de conexión. Por favor, verificá tu internet e intentá nuevamente.');
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;
      }
    });
  }

  function showError(msg) {
    if (formError) {
      formError.textContent = msg;
      formError.classList.remove('hidden');
      formError.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }


  // ── 5. SCROLL TO TOP & FADE-IN OBSERVER ────────────────────
  const scrollTopBtn = document.getElementById('scroll-top-btn');
  if (scrollTopBtn) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 400) {
        scrollTopBtn.classList.add('visible');
      } else {
        scrollTopBtn.classList.remove('visible');
      }
    });

    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Fade-in animation on scroll using Intersection Observer
  const faders = document.querySelectorAll('.fade-in');
  if ('IntersectionObserver' in window && faders.length > 0) {
    const appearOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    const appearOnScroll = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      });
    }, appearOptions);

    faders.forEach(fader => appearOnScroll.observe(fader));
  } else {
    // Fallback if IntersectionObserver is not supported
    faders.forEach(fader => fader.classList.add('visible'));
  }

});

// ── 6. MODAL CONTROL HELPER FUNCTIONS ────────────────────────
function openModal(modalId) {
  const modalOverlay = document.getElementById(modalId);
  if (modalOverlay) {
    modalOverlay.classList.add('open');
    document.body.style.overflow = 'hidden'; // Disable page scrolling
  }
}

function closeModal(modalId) {
  const modalOverlay = document.getElementById(modalId);
  if (modalOverlay) {
    modalOverlay.classList.remove('open');
    document.body.style.overflow = ''; // Enable page scrolling
  }
}
