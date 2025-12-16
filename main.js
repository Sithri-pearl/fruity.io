 (function () {
      const carousel = document.getElementById('carousel');
      const track = carousel.querySelector('.carousel-track');
      const slides = Array.from(carousel.querySelectorAll('.slide'));
      const nextBtn = document.getElementById('next');
      const prevBtn = document.getElementById('prev');
      const indicators = Array.from(carousel.querySelectorAll('.indicator'));
      let index = 0;
      let interval = null;
      const delay = 4000;

      function update() {
        track.style.transform = `translateX(-${index * 100}%)`;
        slides.forEach((s, i) => s.classList.toggle('is-active', i === index));
        indicators.forEach((d, i) => d.classList.toggle('bg-white/80', i === index));
      }

      function next() { index = (index + 1) % slides.length; update(); }
      function prev() { index = (index - 1 + slides.length) % slides.length; update(); }
      function goTo(i) { index = i % slides.length; update(); }

      nextBtn.addEventListener('click', () => { next(); restart(); });
      prevBtn.addEventListener('click', () => { prev(); restart(); });
      indicators.forEach((dot, i) => dot.addEventListener('click', () => { goTo(i); restart(); }));

      function start() { interval = setInterval(next, delay); }
      function stop() { clearInterval(interval); interval = null; }
      function restart() { stop(); start(); }

      // pause on hover/focus
      carousel.addEventListener('mouseenter', stop);
      carousel.addEventListener('mouseleave', start);
      carousel.addEventListener('focusin', stop);
      carousel.addEventListener('focusout', start);

      // keyboard
      document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') { next(); restart(); }
        if (e.key === 'ArrowLeft') { prev(); restart(); }
      });

      // touch swipe
      let startX = 0;
      carousel.addEventListener('touchstart', e => startX = e.touches[0].clientX, {passive:true});
      carousel.addEventListener('touchend', e => {
        const dx = (e.changedTouches[0].clientX - startX);
        if (dx > 40) prev();
        if (dx < -40) next();
        restart();
      }, {passive:true});

      // initialize
      update();
      start();
      // ensure layout stays correct on resize
      window.addEventListener('resize', update);
    })();

//theme toggle
     (function () {
    const root = document.documentElement;
    const btn = document.getElementById('theme-toggle');

    // read stored preference
    const stored = localStorage.getItem('theme'); // 'dark' | 'light' | null
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;

    function applyTheme(theme) {
      if (theme === 'dark') {
        root.classList.add('dark');
        btn.classList.remove('is-light');
        btn.classList.add('is-dark');
        btn.setAttribute('aria-pressed', 'true');
        btn.setAttribute('aria-label', 'Switch to light mode');
      } else {
        root.classList.remove('dark');
        btn.classList.remove('is-dark');
        btn.classList.add('is-light');
        btn.setAttribute('aria-pressed', 'false');
        btn.setAttribute('aria-label', 'Switch to dark mode');
      }
    }

    // initial theme: stored -> system -> light
    if (stored === 'dark' || (stored === null && prefersDark)) {
      applyTheme('dark');
    } else {
      applyTheme('light');
    }

    // toggle handler
    btn.addEventListener('click', () => {
      const isDark = root.classList.contains('dark');
      const next = isDark ? 'light' : 'dark';
      applyTheme(next);
      localStorage.setItem('theme', next);
    });

    // allow keyboard toggle (Space/Enter are default for buttons, but keep for robustness)
    btn.addEventListener('keydown', (e) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        btn.click();
      }
    });

    // if user has no explicit stored preference, follow system changes
    if (window.matchMedia) {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      mq.addEventListener && mq.addEventListener('change', (e) => {
        if (!localStorage.getItem('theme')) {
          applyTheme(e.matches ? 'dark' : 'light');
        }
      });
    }
  })();