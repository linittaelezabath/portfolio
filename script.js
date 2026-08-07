// Hamburger menu
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  mobileMenu.classList.toggle('open');
});

// Close mobile menu on link click
document.querySelectorAll('.mobile-link').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    mobileMenu.classList.remove('open');
  });
});

// Scroll fade-in animation
const fadeEls = document.querySelectorAll(
  '.section-label, .section-title, .about-text, .about-skills, .exp-item, .project-card, .achievement-item, .contact-left, .contact-right, .cert-section'
);

fadeEls.forEach(el => el.classList.add('fade-in'));

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

fadeEls.forEach(el => observer.observe(el));

// Stagger project cards and exp items
document.querySelectorAll('.project-card').forEach((card, i) => {
  card.style.transitionDelay = `${i * 80}ms`;
});

document.querySelectorAll('.exp-item').forEach((item, i) => {
  item.style.transitionDelay = `${i * 100}ms`;
});
//dark mode toggle button
const toggle = document.getElementById("theme-toggle");

// Load saved theme
if(localStorage.getItem("theme") === "dark"){
    document.body.classList.add("dark-mode");
    toggle.checked = true;
}

toggle.addEventListener("change", () => {

    if(toggle.checked){
        document.body.classList.add("dark-mode");
        localStorage.setItem("theme","dark");
    }else{
        document.body.classList.remove("dark-mode");
        localStorage.setItem("theme","light");
    }

});

// Contact form
const form = document.getElementById('contactForm');
if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    btn.textContent = 'Sending…';
    btn.disabled = true;
    setTimeout(() => {
      btn.textContent = 'Message sent ✓';
      form.reset();
      setTimeout(() => {
        btn.textContent = 'Send message';
        btn.disabled = false;
      }, 3000);
    }, 1500);
  });
}

/* ============================================================
     ADD THIS JAVASCRIPT
     Paste inside your existing JavaScript file, preferably
     at the end (but before any DOMContentLoaded wrapper if you
     have one — or just wrap it in a DOMContentLoaded listener).
     ============================================================ */

(function() {
    'use strict';

    // ---- DOM refs ----
    const cat = document.getElementById('running-cat');
    if (!cat) return;

    // ---- State ----
    let currentX = 30;                     // current interpolated X
    let currentY = 30;                     // current interpolated Y
    let targetX = 30;                      // target X from scroll
    let targetY = 30;                      // target Y from scroll
    let isPaused = false;
    let pauseTimer = null;
    let rafId = null;

    // Speed / animation-rate control
    let speedFactor = 1;                  // 1 = full speed, 0 = paused
    let targetSpeedFactor = 1;
    let lastScrollTime = 0;

    // ---- Helpers ----
    function lerp(a, b, t) {
        return a + (b - a) * t;
    }

    function clamp(val, min, max) {
        return Math.min(Math.max(val, min), max);
    }

    // ---- Update target position from scroll ----
    function updateTargetFromScroll() {
        const scrollY = window.scrollY || window.pageYOffset || 0;
        const docHeight = document.documentElement.scrollHeight || 0;
        const winHeight = window.innerHeight || 0;
        const maxScroll = Math.max(docHeight - winHeight, 1);

        // progress ∈ [0, 1]
        let progress = scrollY / maxScroll;
        progress = clamp(progress, 0, 1);

        // Interpolate position: top-left → bottom-right
        targetX = lerp(30, window.innerWidth - 80, progress);
        targetY = lerp(30, window.innerHeight - 80, progress);
    }

    // ---- Speed / pause logic ----
    function handleScroll() {
        const now = performance.now();
        lastScrollTime = now;

        // If we were paused, unpause smoothly
        if (isPaused) {
            isPaused = false;
            cat.classList.remove('paused');
            targetSpeedFactor = 1;
        }

        // Reset pause timer
        if (pauseTimer) {
            cancelAnimationFrame(pauseTimer);
            pauseTimer = null;
        }

        // Set a timer to pause after 500ms of no scroll
        pauseTimer = requestAnimationFrame(function checkPause() {
            const elapsed = performance.now() - lastScrollTime;
            if (elapsed >= 500) {
                // No scroll for 500ms → pause
                isPaused = true;
                cat.classList.add('paused');
                targetSpeedFactor = 0;
                pauseTimer = null;
            } else {
                pauseTimer = requestAnimationFrame(checkPause);
            }
        });

        // Increase speed while scrolling
        targetSpeedFactor = 1;
    }

    // ---- Animation loop ----
    function animate() {
        // 1. Smoothly interpolate position
        currentX += (targetX - currentX) * 0.12;
        currentY += (targetY - currentY) * 0.12;

        // Apply transform (no layout thrash)
        cat.style.transform = 'translate3d(' + currentX + 'px, ' + currentY + 'px, 0)';

        // 2. Smoothly adjust animation speed
        speedFactor += (targetSpeedFactor - speedFactor) * 0.08;
        speedFactor = clamp(speedFactor, 0, 1);

        // Map speedFactor (0→1) to animation-duration multiplier
        // At speedFactor = 1 → normal speed (1x)
        // At speedFactor = 0 → effectively paused (very slow)
        // We use a min duration of 0.15s (fast) and max of 10s (nearly paused)
        const minDuration = 0.15;   // seconds (fastest)
        const maxDuration = 10;     // seconds (slowest / paused)
        const duration = maxDuration - (speedFactor * (maxDuration - minDuration));

        // Apply to all animated elements via CSS custom property
        // We set --cat-anim-duration on the container and use it in CSS
        // But since we have separate keyframes, we need to adjust each animation
        // We'll use a single custom property approach

        // Set a CSS custom property for the animation duration
        cat.style.setProperty('--cat-run-duration', duration + 's');

        // Apply to each animated element
        const animatedEls = cat.querySelectorAll('.cat-body, .cat-tail, .leg-fl, .leg-fr, .leg-bl, .leg-br');
        animatedEls.forEach(el => {
            el.style.animationDuration = duration + 's';
        });

        // 3. Continue loop
        rafId = requestAnimationFrame(animate);
    }

    // ---- Scroll listener ----
    let scrollTick = false;
    window.addEventListener('scroll', function() {
        if (!scrollTick) {
            scrollTick = true;
            requestAnimationFrame(function() {
                updateTargetFromScroll();
                handleScroll();
                scrollTick = false;
            });
        }
    }, { passive: true });

    // ---- Resize listener ----
    window.addEventListener('resize', function() {
        // Immediately update target on resize
        updateTargetFromScroll();
    }, { passive: true });

    // ---- Init ----
    function init() {
        updateTargetFromScroll();
        // Set initial position directly (no lerp)
        currentX = targetX;
        currentY = targetY;
        cat.style.transform = 'translate3d(' + currentX + 'px, ' + currentY + 'px, 0)';
        // Start the animation loop
        animate();
    }

    // Run after DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();

// Nav active state
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-links a');

const navObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(a => {
        a.style.color = '';
        if (a.getAttribute('href') === `#${entry.target.id}`) {
          a.style.color = 'var(--black)';
        }
      });
    }
  });
}, { threshold: 0.4 });

sections.forEach(s => navObserver.observe(s));
