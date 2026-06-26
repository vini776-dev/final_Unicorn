// ── NAVBAR SCROLL EFFECT ──
const navbar = document.querySelector('.navbar');
window.addEventListener('scroll', () => {
  if (window.scrollY > 40) navbar.classList.add('scrolled');
  else navbar.classList.remove('scrolled');
});

// ── MOBILE MENU ──
const navToggle = document.querySelector('.nav-toggle');
const mobileMenu = document.querySelector('.mobile-menu');
navToggle?.addEventListener('click', () => {
  mobileMenu.classList.toggle('open');
});

// ── SEARCH TABS ──
document.querySelectorAll('.search-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.search-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
  });
});

// ── FAVORITES TOGGLE ──
document.querySelectorAll('.prop-fav').forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    btn.classList.toggle('active');
    btn.textContent = btn.classList.contains('active') ? '❤️' : '🤍';
  });
});

// ── SCROLL FADE-IN ANIMATION ──
const observer = new IntersectionObserver((entries) => {
  entries.forEach(el => {
    if (el.isIntersecting) el.target.classList.add('visible');
  });
}, { threshold: 0.12 });
document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));

// ── SIGNUP BANNER (show after 25 seconds if not logged in) ──
const userToken = localStorage.getItem('uvr_token');
if (!userToken) {
  setTimeout(() => {
    const banner = document.querySelector('.signup-banner');
    if (banner) banner.classList.add('show');
  }, 25000);
}
document.querySelector('.signup-banner-close')?.addEventListener('click', () => {
  document.querySelector('.signup-banner').classList.remove('show');
});

// ── LOCALITY CLICK ──
document.querySelectorAll('.locality-pill').forEach(pill => {
  pill.addEventListener('click', () => {
    const loc = pill.querySelector('.locality-name').textContent;
    window.location.href = `pages/listings.html?locality=${encodeURIComponent(loc)}`;
  });
});

// ── LUCKY DRAW LOGIC ──
const btnLuckyDraw = document.getElementById('btn-lucky-draw');
const luckyDrawModal = document.getElementById('luckyDrawModal');
const luckyDrawClose = document.getElementById('luckyDrawClose');
const luckyDrawSpinner = document.getElementById('luckyDrawSpinner');
const luckyDrawResult = document.getElementById('luckyDrawResult');
const luckyResultTitle = document.getElementById('luckyResultTitle');
const luckyResultDesc = document.getElementById('luckyResultDesc');

const luckOutcomes = [
  { title: "Perfect Day for You! 🌟", desc: "Today is your lucky day! You have unlocked a chance to get up to 2% discount on booking your dream home today." },
  { title: "Great Vibes Today! ✨", desc: "The stars are aligned! Connect with our agents today and you could get up to 3% off on your property deal." },
  { title: "It's Your Lucky Day! 🏡", desc: "What a great time to invest! You might be eligible for a special ₹50,000 waiver on registration charges." },
  { title: "A Golden Opportunity! 🏆", desc: "Your luck is shining bright! Reach out now and you might unlock a massive 5% discount on commercial spaces." },
  { title: "A Peaceful Future! 🌳", desc: "Today is the perfect day to secure your future. Talk to us and unlock a surprise discount on select properties!" }
];

if (btnLuckyDraw) {
  btnLuckyDraw.addEventListener('click', () => {
    luckyDrawModal.classList.add('show');
    luckyDrawSpinner.style.display = 'inline-block';
    luckyDrawResult.style.display = 'none';
    
    // Simulate spinning
    setTimeout(() => {
      const randomOutcome = luckOutcomes[Math.floor(Math.random() * luckOutcomes.length)];
      luckyDrawSpinner.style.display = 'none';
      luckyResultTitle.textContent = randomOutcome.title;
      luckyResultDesc.textContent = randomOutcome.desc;
      luckyDrawResult.style.display = 'block';
    }, 1500);
  });
}

if (luckyDrawClose) {
  luckyDrawClose.addEventListener('click', () => {
    luckyDrawModal.classList.remove('show');
  });
}

// ── PWA SERVICE WORKER REGISTRATION ──
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    // Determine path based on current location
    const swPath = window.location.pathname.includes('/pages/') ? '../sw.js' : 'sw.js';
    navigator.serviceWorker.register(swPath)
      .then(reg => console.log('Service Worker registered', reg))
      .catch(err => console.error('Service Worker registration failed', err));
  });
}


// ── HERO SLIDER LOGIC ──
let currentSlide = 0;
let slideInterval;
const totalSlides = 3;

async function initHeroSlider() {
  const layers = [
    document.getElementById('hero-bg-1'),
    document.getElementById('hero-bg-2'),
    document.getElementById('hero-bg-3')
  ];
  
  if (!layers[0]) return; // Not on homepage

  try {
    const data = await apiFetch('/settings');
    if (data && data.success && data.settings && data.settings.heroImages) {
      const images = data.settings.heroImages;
      if (images[0]) layers[0].style.backgroundImage = `url('${images[0]}')`;
      if (images[1]) layers[1].style.backgroundImage = `url('${images[1]}')`;
      if (images[2]) layers[2].style.backgroundImage = `url('${images[2]}')`;
    }
  } catch(err) {
    console.error('Failed to fetch hero images', err);
  }

  // Start auto slide
  startProgress();
}

function updateSlideClasses() {
  for (let i = 1; i <= totalSlides; i++) {
    const layer = document.getElementById('hero-bg-' + i);
    if (layer) {
      if (i - 1 === currentSlide) {
        layer.classList.add('active');
      } else {
        layer.classList.remove('active');
      }
    }
  }
  
  // Update counter
  const numSpan = document.getElementById('slider-current-num');
  if (numSpan) {
    numSpan.textContent = '0' + (currentSlide + 1);
  }
}

function startProgress() {
  clearInterval(slideInterval);
  
  // Reset and start CSS animation for progress bar
  const fill = document.getElementById('slider-progress-fill');
  if (fill) {
    fill.style.transition = 'none';
    fill.style.width = '0%';
    // Force reflow
    void fill.offsetWidth;
    fill.style.transition = 'width 5s linear';
    fill.style.width = '100%';
  }
  
  slideInterval = setInterval(nextSlide, 5000);
}

window.nextSlide = function() {
  currentSlide = (currentSlide + 1) % totalSlides;
  updateSlideClasses();
  startProgress();
};

window.prevSlide = function() {
  currentSlide = (currentSlide - 1 + totalSlides) % totalSlides;
  updateSlideClasses();
  startProgress();
};

// Start slider after DOM loads
document.addEventListener('DOMContentLoaded', () => {
  initHeroSlider();
});

window.switchTab = function(el) {
  // Remove active class from all sibling tabs
  const tabs = el.parentElement.querySelectorAll('.sc-tab');
  tabs.forEach(t => t.classList.remove('active'));
  // Add active to clicked tab
  el.classList.add('active');
};

// ── BFCache Fix: Force reload when navigating back ──
window.addEventListener('pageshow', (event) => {
  if (event.persisted) {
    window.location.reload();
  }
});

// ── ACTIVITY LINK CLICK HANDLER ──
document.addEventListener('click', (e) => {
  const activityLink = e.target.closest('.activity-nav-link');
  if (activityLink) {
    e.preventDefault();
    const token = localStorage.getItem('uvr_token');
    const basePath = window.location.pathname.includes('/pages/') ? '' : 'pages/';
    if (token) {
      window.location.href = basePath + 'dashboard-visitor.html';
    } else {
      window.location.href = basePath + 'login.html';
    }
  }
});
