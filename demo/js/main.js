/* =============================================
   ISWARA Demo — Shared JavaScript
   Handles: Navbar, ScrollReveal, CountUp,
            Gallery Carousel, Mobile Menu, Charts
   ============================================= */

// ─────────────────────────────────────────────
// NAVBAR SCROLL BEHAVIOR
// ─────────────────────────────────────────────
(function initNavbar() {
  const inner = document.querySelector('.nav-inner');
  if (!inner) return;

  const isTransparentPage = inner.dataset.transparent === 'true';

  function update() {
    const scrolled = window.scrollY > 15;
    if (scrolled) {
      inner.classList.add('scrolled');
      inner.classList.remove('transparent', 'white-solid');
    } else {
      inner.classList.remove('scrolled');
      if (isTransparentPage) {
        inner.classList.add('transparent');
        inner.classList.remove('white-solid');
      } else {
        inner.classList.add('white-solid');
        inner.classList.remove('transparent');
      }
    }
  }

  window.addEventListener('scroll', update, { passive: true });
  update();

  // Mobile menu
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobile-menu');
  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      mobileMenu.classList.toggle('hidden');
    });
    // Close on link click
    mobileMenu.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => mobileMenu.classList.add('hidden'));
    });
  }
})();

// ─────────────────────────────────────────────
// SCROLL REVEAL (IntersectionObserver)
// ─────────────────────────────────────────────
(function initScrollReveal() {
  const elements = document.querySelectorAll('.reveal, .reveal-zoom');
  if (!elements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  elements.forEach(el => observer.observe(el));
})();

// ─────────────────────────────────────────────
// COUNT-UP ANIMATION
// ─────────────────────────────────────────────
function parseCountValue(raw) {
  // Returns { prefix, suffix, number }
  const str = String(raw).trim();
  const prefixMatch = str.match(/^([^0-9]*)/);
  const suffixMatch = str.match(/([^0-9.,]+)$/);
  const prefix = prefixMatch ? prefixMatch[1] : '';
  const suffix = suffixMatch ? suffixMatch[1] : '';
  const num = parseFloat(str.replace(/[^0-9.]/g, '')) || 0;
  const isFloat = str.includes('.');
  return { prefix, suffix, num, isFloat };
}

function animateCount(el, raw, duration = 1400) {
  const { prefix, suffix, num, isFloat } = parseCountValue(raw);
  const start = performance.now();
  const hasComma = String(raw).includes(',');

  function tick(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    // ease-out-cubic
    const ease = 1 - Math.pow(1 - progress, 3);
    const val = num * ease;

    let display;
    if (isFloat) {
      display = val.toFixed(1);
    } else if (hasComma || num >= 1000) {
      display = Math.round(val).toLocaleString('id-ID');
    } else {
      display = Math.round(val).toString();
    }

    el.textContent = prefix + display + suffix;
    if (progress < 1) requestAnimationFrame(tick);
    else el.textContent = prefix + (isFloat ? num.toFixed(1) : (hasComma || num >= 1000 ? num.toLocaleString('id-ID') : num.toString())) + suffix;
  }

  requestAnimationFrame(tick);
}

function initCountUp() {
  const els = document.querySelectorAll('[data-countup]');
  if (!els.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const raw = el.dataset.countup;
        animateCount(el, raw);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.3 });

  els.forEach(el => observer.observe(el));
}

// ─────────────────────────────────────────────
// GALLERY INFINITE AUTO-CAROUSEL
// ─────────────────────────────────────────────
function initCarousel(trackId, items) {
  const track = document.getElementById(trackId);
  if (!track) return;

  let isHovered = false;
  let activeIndex = 0;
  let intervalId = null;

  const dotsContainer = track.closest('.gallery-track-wrap')?.parentElement?.querySelector('.carousel-dots');
  const btnLeft   = track.closest('.gallery-track-wrap')?.parentElement?.querySelector('.btn-carousel-left');
  const btnRight  = track.closest('.gallery-track-wrap')?.parentElement?.querySelector('.btn-carousel-right');

  function getStepWidth() {
    const containerW = track.clientWidth;
    if (containerW >= 768) {
      const cardW = (containerW - 48) / 3;
      return cardW + 24;
    }
    return containerW + 24;
  }

  function smoothScroll(targetLeft, duration = 850) {
    const startLeft = track.scrollLeft;
    const distance = targetLeft - startLeft;
    let startTime = null;
    function anim(now) {
      if (!startTime) startTime = now;
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      track.scrollLeft = startLeft + distance * ease;
      if (elapsed < duration) requestAnimationFrame(anim);
    }
    requestAnimationFrame(anim);
  }

  function updateDots(idx) {
    if (!dotsContainer) return;
    dotsContainer.querySelectorAll('.carousel-dot').forEach((dot, i) => {
      dot.classList.toggle('active', i === idx % items.length);
    });
  }

  function scrollRight() {
    const step = getStepWidth();
    const singleSetW = items.length * step;
    let cur = track.scrollLeft;
    if (cur >= singleSetW * 2 - 50) {
      track.scrollLeft -= singleSetW;
      cur -= singleSetW;
    }
    activeIndex = (activeIndex + 1) % items.length;
    updateDots(activeIndex);
    smoothScroll(cur + step, 750);
  }

  function scrollLeft() {
    const step = getStepWidth();
    const singleSetW = items.length * step;
    let cur = track.scrollLeft;
    if (cur <= 50) {
      track.scrollLeft += singleSetW;
      cur += singleSetW;
    }
    activeIndex = (activeIndex - 1 + items.length) % items.length;
    updateDots(activeIndex);
    smoothScroll(cur - step, 750);
  }

  function startAuto() {
    intervalId = setInterval(scrollRight, 4500);
  }
  function stopAuto() {
    clearInterval(intervalId);
    intervalId = null;
  }

  track.addEventListener('mouseenter', () => { isHovered = true; stopAuto(); });
  track.addEventListener('mouseleave', () => { isHovered = false; startAuto(); });

  if (btnLeft) btnLeft.addEventListener('click', scrollLeft);
  if (btnRight) btnRight.addEventListener('click', scrollRight);

  if (dotsContainer) {
    dotsContainer.querySelectorAll('.carousel-dot').forEach((dot, i) => {
      dot.addEventListener('click', () => {
        const step = getStepWidth();
        activeIndex = i;
        updateDots(i);
        smoothScroll(i * step, 800);
      });
    });
  }

  // Initialize scroll position to middle set
  const initStep = getStepWidth();
  track.scrollLeft = items.length * initStep;
  updateDots(0);
  startAuto();
}

// ─────────────────────────────────────────────
// GALLERY FILTER (filterable gallery page)
// ─────────────────────────────────────────────
function initGalleryFilter(items) {
  const container = document.getElementById('gallery-container');
  const searchInput = document.getElementById('gallery-search');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxCat = document.getElementById('lightbox-cat');
  const lightboxClose = document.getElementById('lightbox-close');

  let activeCategory = 'Semua';
  let searchQuery = '';

  function render() {
    const filtered = items.filter(item => {
      const matchCat = activeCategory === 'Semua' || item.category === activeCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchSearch = !q || item.title.toLowerCase().includes(q) || item.category.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });

    container.innerHTML = filtered.length === 0
      ? `<div style="grid-column:1/-1;text-align:center;padding:4rem;color:var(--neutral-400)">Tidak ada hasil ditemukan.</div>`
      : filtered.map((item, idx) => `
        <div class="gallery-card reveal reveal-delay-${(idx % 3) + 1}" onclick="openLightbox(${idx}, ${JSON.stringify(filtered).replace(/"/g, '&quot;')})">
          <div class="gallery-img-wrap">
            <img src="${item.image}" alt="${item.title}" loading="lazy" onerror="this.style.display='none'">
            <div class="gallery-img-overlay">
              <span class="gallery-date-tag">${item.date}</span>
            </div>
            <span class="gallery-cat-tag">${item.category}</span>
          </div>
          <div class="gallery-card-body">
            <h3 class="gallery-card-title">${item.title}</h3>
            <div class="gallery-see-more">
              Lihat Detail
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
            </div>
          </div>
        </div>
      `).join('');

    // Re-run scroll reveal
    document.querySelectorAll('.reveal:not(.revealed)').forEach(el => {
      el.classList.add('revealed');
    });
  }

  if (searchInput) {
    let debounce;
    searchInput.addEventListener('input', e => {
      clearTimeout(debounce);
      debounce = setTimeout(() => { searchQuery = e.target.value; render(); }, 250);
    });
  }

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.cat;
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      render();
    });
  });

  // Lightbox
  window.openLightbox = function(idx, filteredItems) {
    const item = typeof filteredItems === 'string' ? JSON.parse(filteredItems)[idx] : filteredItems[idx];
    if (!item) return;
    lightboxImg.src = item.image;
    lightboxTitle.textContent = item.title;
    lightboxCat.textContent = item.category + ' · ' + item.date;
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightbox) lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLightbox(); });

  function closeLightbox() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }

  render();
}

// ─────────────────────────────────────────────
// ARTICLE FILTER
// ─────────────────────────────────────────────
function initArticleFilter(articles) {
  const container = document.getElementById('article-container');
  const searchInput = document.getElementById('article-search');
  const filterBtns = document.querySelectorAll('.filter-btn');

  let activeCategory = 'Semua';
  let searchQuery = '';

  function render() {
    const filtered = articles.filter(a => {
      const matchCat = activeCategory === 'Semua' || a.category === activeCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchSearch = !q || a.title.toLowerCase().includes(q) || a.excerpt.toLowerCase().includes(q) || a.category.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });

    container.innerHTML = filtered.length === 0
      ? `<div style="grid-column:1/-1;text-align:center;padding:4rem;color:var(--neutral-400)">Tidak ada artikel ditemukan.</div>`
      : filtered.map(a => `
        <article class="article-card reveal">
          <div class="article-card-img">
            <img src="${a.image}" alt="${a.title}" loading="lazy" onerror="this.style.display='none'">
            <span class="article-cat-tag">${a.category}</span>
          </div>
          <div class="article-card-body">
            <div class="article-meta">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>
              ${a.date}
              <span>·</span>
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              ${a.readTime}
            </div>
            <h3 class="article-title">${a.title}</h3>
            <p class="article-excerpt">${a.excerpt}</p>
            <div class="article-footer">
              <span>Lihat Selengkapnya</span>
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>
            </div>
          </div>
        </article>
      `).join('');

    document.querySelectorAll('.reveal:not(.revealed)').forEach(el => el.classList.add('revealed'));
  }

  if (searchInput) {
    let debounce;
    searchInput.addEventListener('input', e => {
      clearTimeout(debounce);
      debounce = setTimeout(() => { searchQuery = e.target.value; render(); }, 250);
    });
  }

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.cat;
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      render();
    });
  });

  render();
}

// ─────────────────────────────────────────────
// PERFORMANCE BAR ANIMATION
// ─────────────────────────────────────────────
function initPerfBars() {
  const bars = document.querySelectorAll('.perf-bar-fill[data-pct]');
  if (!bars.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const bar = entry.target;
        bar.style.transform = `scaleX(${parseFloat(bar.dataset.pct) / 100})`;
        observer.unobserve(bar);
      }
    });
  }, { threshold: 0.4 });

  bars.forEach(b => observer.observe(b));
}

// ─────────────────────────────────────────────
// CHART.JS — PERIOD TOGGLE
// ─────────────────────────────────────────────
function initPeriodToggle(chartInstance, periodData, currentPeriodRef) {
  document.querySelectorAll('.period-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const period = btn.dataset.period;
      if (period === currentPeriodRef.value) return;
      currentPeriodRef.value = period;

      document.querySelectorAll('.period-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const data = periodData[period];
      if (!data) return;

      chartInstance.data.labels = data.labels;
      chartInstance.data.datasets[0].data = data.incoming;
      chartInstance.data.datasets[1].data = data.residual;
      chartInstance.update('active');

      // Update pct badge
      const totalIn = data.incoming.reduce((a,b) => a+b, 0);
      const totalRes = data.residual.reduce((a,b) => a+b, 0);
      const pct = totalIn > 0 ? Math.round(((totalIn - totalRes) / totalIn) * 100) : 0;
      const pctEl = document.querySelector('.pct-badge-val');
      if (pctEl) pctEl.textContent = pct + '% Sampah Diolah';
    });
  });
}

// Initialize all on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  initCountUp();
  initPerfBars();
  initScrollReveal(); // re-run in case DOM loaded after script
});
