 /* =========================================================
   SPIRIT & LLUVIA — dynamic interactions
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* ========== LOADER ========== */
  const loader = document.getElementById('loader');
  const hero = document.getElementById('hero');
  window.setTimeout(() => {
    loader.classList.add('hidden');
    hero.classList.add('loaded');
  }, 900);

  /* ========== HERO STARS ========== */
  const heroStars = document.getElementById('heroStars');
  if (heroStars) {
    for (let i = 0; i < 60; i++) {
      const star = document.createElement('span');
      star.className = 'star';
      star.style.left = Math.random() * 100 + '%';
      star.style.top = Math.random() * 60 + '%';
      star.style.animationDelay = Math.random() * 5 + 's';
      star.style.animationDuration = (2 + Math.random() * 4) + 's';
      star.style.width = star.style.height = (1 + Math.random() * 2) + 'px';
      heroStars.appendChild(star);
    }
  }

  /* ========== SCROLL REVEAL ========== */
  const revealEls = document.querySelectorAll('.reveal-up');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const delay = entry.target.dataset.delay ? Number(entry.target.dataset.delay) * 130 : 0;
        setTimeout(() => entry.target.classList.add('in-view'), delay);
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.18 });
  revealEls.forEach(el => revealObserver.observe(el));

  /* ========== SIDE NAV ========== */
  const navLinks = document.querySelectorAll('.side-nav a');
  const sections = Array.from(navLinks).map(a => document.querySelector(a.getAttribute('href')));
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = '#' + entry.target.id;
        navLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === id));
      }
    });
  }, { threshold: 0.5 });
  sections.forEach(s => s && navObserver.observe(s));

  /* ========== MUSIC TOGGLE ========== */
  const musicToggle = document.getElementById('musicToggle');
  const bgAudio = document.getElementById('bgAudio');
  let playing = false;
  musicToggle.addEventListener('click', () => {
    if (!playing) {
      bgAudio.volume = 0.5;
      bgAudio.play().catch(() => {});
      musicToggle.classList.add('playing');
      musicToggle.setAttribute('aria-label', 'Pausar música');
    } else {
      bgAudio.pause();
      musicToggle.classList.remove('playing');
      musicToggle.setAttribute('aria-label', 'Reproducir música');
    }
    playing = !playing;
  });

  /* ========== FIREFLY CANVAS (ambient particles) ========== */
  const canvas = document.getElementById('fireflies');
  const ctx = canvas.getContext('2d');
  let W, H, particles;

  function resizeCanvas() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = document.body.scrollHeight;
  }
  function initParticles() {
    particles = Array.from({ length: 46 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.6 + 0.6,
      speed: Math.random() * 0.25 + 0.05,
      drift: Math.random() * 0.6 - 0.3,
      alpha: Math.random() * 0.5 + 0.2,
      pulse: Math.random() * Math.PI * 2
    }));
  }
  resizeCanvas();
  initParticles();
  window.addEventListener('resize', () => { resizeCanvas(); });

  function animateParticles() {
    ctx.clearRect(0, 0, W, H);
    const scrollY = window.scrollY;
    particles.forEach(p => {
      p.pulse += 0.02;
      const alpha = p.alpha * (0.6 + 0.4 * Math.sin(p.pulse));
      const onScreenY = p.y - scrollY * 0.15;
      if (onScreenY > -20 && onScreenY < window.innerHeight + 20) {
        ctx.beginPath();
        ctx.fillStyle = `rgba(242,196,113,${alpha})`;
        ctx.arc(p.x, onScreenY, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      p.x += p.drift * 0.3;
      p.y -= p.speed;
      if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
      if (p.x < 0) p.x = W;
      if (p.x > W) p.x = 0;
    });
    requestAnimationFrame(animateParticles);
  }
  animateParticles();

  /* ========== HERO MOUSE TILT ========== */
  const heroTitle = document.querySelector('.hero-title');
  hero.addEventListener('mousemove', (e) => {
    const x = (e.clientX / window.innerWidth - 0.5) * 10;
    const y = (e.clientY / window.innerHeight - 0.5) * 6;
    if (heroTitle) heroTitle.style.transform = `translate(${x}px, ${y}px)`;
  });

  /* ========== TILT CARD ========== */
  const tiltCard = document.querySelector('.tilt-card');
  if (tiltCard) {
    tiltCard.addEventListener('mousemove', (e) => {
      const rect = tiltCard.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      tiltCard.style.transform = `rotate(${x * 4}deg) translateY(-6px) scale(1.02)`;
    });
    tiltCard.addEventListener('mouseleave', () => { tiltCard.style.transform = ''; });
  }

  /* ========== QUOTE ROTATOR ========== */
  const quotes = document.querySelectorAll('.quote');
  const dotsContainer = document.getElementById('quoteDots');
  let currentQuote = 0;
  let quoteInterval;

  if (quotes.length && dotsContainer) {
    quotes.forEach((_, i) => {
      const dot = document.createElement('span');
      if (i === 0) dot.classList.add('active');
      dot.addEventListener('click', () => showQuote(i));
      dotsContainer.appendChild(dot);
    });

    function showQuote(index) {
      quotes.forEach(q => q.classList.remove('active'));
      document.querySelectorAll('.quote-dots span').forEach(d => d.classList.remove('active'));
      quotes[index].classList.add('active');
      document.querySelectorAll('.quote-dots span')[index].classList.add('active');
      currentQuote = index;
    }

    function nextQuote() {
      showQuote((currentQuote + 1) % quotes.length);
    }

    quoteInterval = setInterval(nextQuote, 5000);
    dotsContainer.addEventListener('mouseenter', () => clearInterval(quoteInterval));
    dotsContainer.addEventListener('mouseleave', () => { quoteInterval = setInterval(nextQuote, 5000); });
  }

  /* ========== FLIP CARDS ========== */
  const flipCards = document.querySelectorAll('.flip-card');
  flipCards.forEach(card => {
    card.addEventListener('click', () => card.classList.toggle('flipped'));
  });

  /* ========== "EL CAMBIO" scroll-driven bond animation ========== */
  const bondSection = document.querySelector('.bond-section');
  const bondSpirit = document.getElementById('bondSpirit');
  const bondLluvia = document.getElementById('bondLluvia');
  const bondHeart = document.getElementById('bondHeart');
  const bondSteps = document.querySelectorAll('.bond-step');

  function updateBond() {
    if (!bondSection) return;
    const rect = bondSection.getBoundingClientRect();
    const total = rect.height - window.innerHeight;
    let progress = -rect.top / total;
    progress = Math.max(0, Math.min(1, progress));

    const travel = Math.min(progress / 0.72, 1);
    const ease = 1 - Math.pow(1 - travel, 3);

    const sx = -300 + ease * (300 - 40);
    const lx = 300 - ease * (300 - 40);

    bondSpirit.setAttribute('transform', `translate(${500 + sx}, ${260 - ease * 10})`);
    bondLluvia.setAttribute('transform', `translate(${500 + lx}, ${260 - ease * 10})`);

    const heartProgress = Math.max(0, (progress - 0.72) / 0.28);
    const heartClamped = Math.min(heartProgress, 1);
    const len = 340;
    bondHeart.style.strokeDashoffset = String(len - len * heartClamped);
    bondHeart.style.opacity = heartClamped > 0.02 ? '1' : '0';
    bondHeart.setAttribute('transform', 'translate(500,255) scale(0.9)');

    const stepIndex = Math.min(bondSteps.length - 1, Math.floor(progress * bondSteps.length));
    bondSteps.forEach((step, i) => step.classList.toggle('active', i === stepIndex));
  }
  window.addEventListener('scroll', () => window.requestAnimationFrame(updateBond));
  updateBond();

  /* ========== SECRETOS (fireflies) ========== */
  const secretsField = document.getElementById('secretsField');
  const secretToast = document.getElementById('secretToast');
  const secretQuotes = [
    '"No todo lo atado está roto." — la primera mirada de Lluvia junto al río.',
    'Spirit aprendió que proteger a alguien no era perder su libertad, era elegir cómo usarla.',
    'Cada vez que galopan juntos, ninguno mira atrás para ver si el otro sigue ahí. Ya lo saben.',
    'Little Creek fue quien crió a Lluvia, pero fue Spirit quien aprendió de ella a confiar.',
    'El corcel que nunca se dejó montar, sí se dejó acompañar.',
    'Su bandada no es una manada cualquiera: es un hogar hecho de elección diaria.',
    'La escena del galope final no es una huida. Es una promesa dicha al viento.',
    'Amar en libertad no significa amar solo. Significa que nadie se queda por obligación.'
  ];
  const fireflyPositions = [
    [8,20],[20,55],[32,15],[45,68],[58,30],[70,60],[82,18],[90,50],
    [15,80],[38,42],[62,82],[78,38]
  ];
  fireflyPositions.forEach((pos, i) => {
    const f = document.createElement('button');
    f.className = 'firefly';
    f.style.left = pos[0] + '%';
    f.style.top = pos[1] + '%';
    f.style.animationDelay = (i * 0.4) + 's';
    f.setAttribute('aria-label', 'Descubrir un secreto');
    f.addEventListener('click', () => {
      f.classList.add('found');
      const quote = secretQuotes[i % secretQuotes.length];
      secretToast.textContent = quote;
      secretToast.classList.add('show');
      clearTimeout(f._t);
      f._t = setTimeout(() => secretToast.classList.remove('show'), 4200);
    });
    secretsField.appendChild(f);
  });

  /* ========== HEART CURSOR TRAIL ========== */
  const heartLayer = document.getElementById('heartLayer');
  let lastHeart = 0;
  document.addEventListener('mousemove', (e) => {
    const now = Date.now();
    if (now - lastHeart < 260) return;
    lastHeart = now;
    if (Math.random() > 0.35) return;
    const heart = document.createElement('div');
    heart.className = 'mini-heart';
    heart.textContent = '♥';
    heart.style.left = e.clientX + 'px';
    heart.style.top = e.clientY + 'px';
    heartLayer.appendChild(heart);
    setTimeout(() => heart.remove(), 1450);
  });

/* ========== MINI CARTA paragraphs reveal on scroll ========== */
  const miniLetterBody = document.querySelector('.mini-letter-body');
  if (miniLetterBody) {
    const miniObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          miniLetterBody.classList.add('view');
          miniObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });
    miniObserver.observe(miniLetterBody);
  }

  /* ========== REPLAY BUTTON ========== */
  document.getElementById('replayBtn').addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

});
