const themeToggle = document.querySelector('.theme-toggle');
const themeIcon = document.querySelector('.theme-toggle-icon');
const themeLabel = document.querySelector('.theme-toggle-label');

const applyTheme = (theme) => {
  document.body.setAttribute('data-theme', theme);
  const isDark = theme === 'dark';
  if (themeToggle) {
    themeToggle.setAttribute('aria-pressed', String(isDark));
    themeToggle.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
  }
  if (themeIcon) {
    themeIcon.textContent = isDark ? '☀️' : '🌙';
  }
  if (themeLabel) {
    themeLabel.textContent = isDark ? 'Light' : 'Dark';
  }
  localStorage.setItem('site-theme', theme);
};

const storedTheme = localStorage.getItem('site-theme');
const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
const initialTheme = storedTheme || (systemPrefersDark ? 'dark' : 'light');
applyTheme(initialTheme);

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const nextTheme = document.body.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(nextTheme);
  });
}

(function () {
  const svg = document.querySelector('.strand-panel svg');
  const barCount = 42;
  const w = 360;
  const h = 420;
  const gap = w / barCount;
  let bars = '';

  for (let i = 0; i < barCount; i++) {
    const t = i / (barCount - 1);
    const noise = Math.sin(i * 1.7) * 0.08;
    const heightRatio = Math.min(1, Math.max(0.06, t * 0.85 + 0.1 + noise));
    const barH = heightRatio * (h * 0.72);
    const x = i * gap + gap * 0.28;
    const y = h - barH - 20;
    const bw = gap * 0.44;
    const color = t < 0.5 ? '#3A4568' : (t < 0.8 ? '#8A5A46' : '#FF5A3C');
    const delay = (i * 0.018).toFixed(3);
    bars += `<rect class="wave-bar" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${barH.toFixed(1)}" rx="1.5" fill="${color}" style="animation-delay:${delay}s"></rect>`;
  }

  bars += `<line x1="0" y1="${h - 20}" x2="${w}" y2="${h - 20}" stroke="rgba(255,255,255,0.18)" stroke-width="1"/>`;
  bars += `<text x="0" y="${h - 2}" fill="#9AA3B8" font-family="IBM Plex Mono, monospace" font-size="10">THINNING</text>`;
  bars += `<text x="${w - 70}" y="${h - 2}" fill="#FF5A3C" font-family="IBM Plex Mono, monospace" font-size="10">RESTORED</text>`;

  if (svg) {
    svg.innerHTML = bars;
  }
})();

const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
if (menuToggle && navLinks) {
  menuToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    menuToggle.classList.toggle('active', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      menuToggle.classList.remove('active');
      menuToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

document.querySelectorAll('.faq-item').forEach((item) => {
  const btn = item.querySelector('.faq-q');
  if (!btn) return;

  btn.addEventListener('click', () => {
    const isOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item').forEach((i) => {
      i.classList.remove('open');
      i.querySelector('.faq-q')?.setAttribute('aria-expanded', 'false');
    });

    if (!isOpen) {
      item.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
    }
  });
});

const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) {
      e.target.classList.add('in');
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

const stats = document.querySelectorAll('.stat .num');
const animateStat = (el) => {
  const target = Number(el.dataset.target || 0);
  const suffix = el.dataset.suffix || '';
  const duration = 1200;
  const start = performance.now();

  const step = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const value = Math.floor(progress * target);
    el.textContent = `${value}${suffix}`;

    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      el.textContent = `${target}${suffix}`;
    }
  };

  requestAnimationFrame(step);
};

const statObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      animateStat(entry.target);
      statObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.6 });

stats.forEach((stat) => statObserver.observe(stat));

const compareRange = document.getElementById('compareRange');
const compareFrame = document.getElementById('compareFrame');
if (compareRange && compareFrame) {
  const updateCompare = () => {
    compareFrame.style.setProperty('--split', `${compareRange.value}%`);
  };
  compareRange.addEventListener('input', updateCompare);
  updateCompare();
}

const procedure = document.getElementById('procedure');
const area = document.getElementById('area');
const grafts = document.getElementById('grafts');
const estimateValue = document.getElementById('estimateValue');
const estimateNote = document.getElementById('estimateNote');

const updateEstimate = () => {
  const base = Number(procedure?.value || 0);
  const areaCost = Number(area?.value || 0);
  const graftCount = Number(grafts?.value || 1800);
  const graftSurcharge = Math.max(0, graftCount - 1800) * 2.4;
  const total = base + areaCost + graftSurcharge;

  if (estimateValue) {
    estimateValue.textContent = total.toLocaleString('en-CA');
  }

  if (estimateNote) {
    estimateNote.textContent = `Estimated for ${graftCount.toLocaleString()} grafts in the ${area?.options[area.selectedIndex].text}`.toLowerCase();
  }
};

[procedure, area, grafts].forEach((el) => el && el.addEventListener('input', updateEstimate));
updateEstimate();

const quizButton = document.getElementById('quizButton');
const quizResult = document.getElementById('quizResult');
if (quizButton && quizResult) {
  quizButton.addEventListener('click', () => {
    const q1 = Number(document.getElementById('q1').value || 0);
    const q2 = Number(document.getElementById('q2').value || 0);
    const q3 = Number(document.getElementById('q3').value || 0);
    const score = q1 + q2 + q3;
    let copy = 'A consultation would help clarify the most suitable treatment path.';

    if (score >= 8) {
      copy = 'You appear to be looking for a high-density, premium surgical plan. A surgeon-led consultation would be a strong next step.';
    } else if (score >= 5) {
      copy = 'A tailored surgical or non-surgical plan could be a great fit based on your goals.';
    } else {
      copy = 'You may be exploring early-stage options, and a no-pressure consultation can help you compare your choices.';
    }

    quizResult.textContent = copy;
  });
}
