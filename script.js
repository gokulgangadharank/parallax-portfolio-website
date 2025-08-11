

/* -------------------- Helpers -------------------- */
const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));

/* -------------------- DOM -------------------- */
const header = $('#site-header');
const yearEl = $('#year');
const hero = $('#hero');
const backLayer = $('#parallax-layer-back');
const midLayer = $('#parallax-layer-mid');
const holoCanvas = $('#holo-grid');
const particleCanvas = $('#particles');
const typeTarget = $('#typewriter');
const cursor = $('#cursor');
const toggleBtn = $('#dark-toggle');

/* -------------------- Constants -------------------- */
const TYPE_TEXT = 'Cyberpunk Web Developer • Interactive Interfaces • Visual Systems';
const TYPE_SPEED = 38;

/* -------------------- Init -------------------- */
(function init(){
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Header styling on scroll
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      header.classList.add('backdrop-blur-sm');
      header.querySelector('nav')?.classList?.add('shadow-md'); // optional
    } else {
      header.querySelector('nav')?.classList?.remove('shadow-md');
    }
  });

  // Typewriter
  typeWriter(TYPE_TEXT, typeTarget, TYPE_SPEED);

  // Parallax & mouse
  initParallaxLoop();

  // Canvas visuals
  initHoloGrid();
  initParticles();

  // Theme toggle
  toggleBtn?.addEventListener('click', () => {
    document.body.classList.toggle('light-mode');
  });

  // Contact form submit (demo)
  const form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      // Simple UI feedback - in real use, send to server
      alert('Message sent (demo). Replace with your backend endpoint.');
      form.reset();
    });
  }
})();

/* -------------------- Typewriter -------------------- */
async function typeWriter(text, el, speed = 50) {
  if (!el) return;
  el.textContent = '';
  for (let i = 0; i < text.length; i++) {
    el.textContent += text[i];
    await sleep(speed + (Math.random() * 18 - 9));
  }
  // keep blinking cursor active
  cursor.classList.add('blink');
}
function sleep(ms){ return new Promise(res=>setTimeout(res, ms)); }

/* -------------------- Parallax (mouse + scroll combined) -------------------- */
function initParallaxLoop() {
  let scrollY = 0;
  let mouseX = 0.5, mouseY = 0.5;

  window.addEventListener('scroll', () => scrollY = window.scrollY);
  hero?.addEventListener('mousemove', (e) => {
    const r = hero.getBoundingClientRect();
    mouseX = (e.clientX - r.left) / r.width;
    mouseY = (e.clientY - r.top) / r.height;
  });
  hero?.addEventListener('mouseleave', () => { mouseX = 0.5; mouseY = 0.5; });

  function raf() {
    // compute transforms
    if (backLayer) {
      const backY = scrollY * 0.04 + (mouseY - 0.5) * 10;
      backLayer.style.transform = `translate3d(0, ${backY}px, 0)`;
    }
    if (midLayer) {
      const midX = (mouseX - 0.5) * 18;
      const midY = scrollY * 0.08 + (mouseY - 0.5) * 12;
      midLayer.style.transform = `translate3d(${midX}px, ${midY}px, 0)`;
    }
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);
}

/* -------------------- Holographic grid (canvas) -------------------- */
function initHoloGrid(){
  const canvas = holoCanvas;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w = canvas.width = canvas.offsetWidth;
  let h = canvas.height = canvas.offsetHeight;
  let t = 0;

  const resize = () => { w = canvas.width = canvas.offsetWidth; h = canvas.height = canvas.offsetHeight; }
  window.addEventListener('resize', resize);

  // mouse pointer influence
  let mx = 0.5, my = 0.5;
  window.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    mx = (e.clientX - r.left) / r.width;
    my = (e.clientY - r.top) / r.height;
  });

  function draw(){
    t += 0.018;
    ctx.clearRect(0,0,w,h);

    // subtle glow
    const g = ctx.createLinearGradient(0,0,w,h);
    g.addColorStop(0, `rgba(0,255,247,0.04)`);
    g.addColorStop(1, `rgba(157,0,255,0.02)`);
    ctx.fillStyle = g;
    ctx.fillRect(0,0,w,h);

    // perspective grid lines
    ctx.save();
    ctx.translate(w/2, h); // origin bottom center
    ctx.rotate(-0.06);

    const rows = 36;
    for (let i = 0; i < rows; i++) {
      const depth = i / rows;
      const y = -depth * (h*0.9) + Math.sin(t*2 + depth*6) * 6;
      ctx.beginPath();
      ctx.moveTo(-w, y);
      ctx.lineTo(w, y);
      ctx.strokeStyle = `rgba(0,255,247,${0.04 + depth*0.06})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // vertical columns (slight parallax from mouse)
    for (let i = -20; i <= 20; i++) {
      const x = i * (w / 40) + (mx - 0.5) * 140;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, -h*0.5);
      ctx.strokeStyle = `rgba(157,0,255,${0.02 + Math.abs(i)/40 * 0.03})`;
      ctx.stroke();
    }

    ctx.restore();
    requestAnimationFrame(draw);
  }
  draw();
}

/* -------------------- Particles (sparks) -------------------- */
function initParticles(){
  const canvas = particleCanvas;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const resizeCanvas = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; };
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  const max = 90;
  let particles = [];
  function spawn(){
    return {
      x: Math.random() * canvas.width,
      y: canvas.height + Math.random() * 150,
      vx: (Math.random() - 0.5) * 0.6,
      vy: - (Math.random() * 0.7 + 0.2),
      size: Math.random() * 2.5 + 0.4,
      life: Math.random() * 220 + 80,
      color: Math.random() > 0.5 ? 'cyan' : 'magenta'
    };
  }
  for (let i = 0; i < max; i++) particles.push(spawn());

  function update(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    for (let p of particles){
      p.x += p.vx; p.y += p.vy; p.life -= 1; p.size *= 0.9996;
      if (p.life <= 0 || p.y < -20 || p.x < -30 || p.x > canvas.width + 30) {
        Object.assign(p, spawn());
      }
      ctx.beginPath();
      ctx.fillStyle = p.color === 'cyan' ? 'rgba(0,255,247,0.92)' : 'rgba(255,0,255,0.92)';
      ctx.arc(p.x, p.y, p.size, 0, Math.PI*2);
      ctx.fill();
    }
    requestAnimationFrame(update);
  }
  update();
}

/* -------------------- Accessibility / small UX -------------------- */
/* Keep keyboard outline, but it's fine as default in CSS */






// Typewriter Effect
const typewriter = document.getElementById('typewriter');
const text = "Building the future, one neon pixel at a time.";
let i = 0;

function typeEffect() {
    if (i < text.length) {
        typewriter.innerHTML = text.substring(0, i + 1) + "<span class='blinking-cursor'>_</span>";
        i++;
        setTimeout(typeEffect, 50);
    }
}
typeEffect();

// Navbar scroll effect
window.addEventListener('scroll', () => {
    const navbar = document.getElementById('navbar');
    if (window.scrollY > 50) {
        navbar.classList.add('bg-opacity-90');
    } else {
        navbar.classList.remove('bg-opacity-90');
    }
});















document.querySelector("form").addEventListener("submit", function(e) {
    e.preventDefault();

    // Get form values
    const name = document.querySelector('input[type="text"]').value;
    const email = document.querySelector('input[type="email"]').value;
    const message = document.querySelector('textarea').value;

    // WhatsApp number (international format without +)
    const phoneNumber = "9074179891"; // Replace with your number

    // Build WhatsApp message
    const whatsappMessage = `New message from ${name} (%0AEmail: ${email})%0A%0A${message}`;
    const whatsappURL = `https://wa.me/${907417981}?text=${encodeURIComponent(whatsappMessage)}`;

    // Open WhatsApp in a new tab
    window.open(whatsappURL, "_blank");

    // Email details
    const emailSubject = encodeURIComponent("New Contact Form Message");
    const emailBody = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`);
    const mailtoLink = `mailto:gokulgangadharan79@gmail.com?subject=${emailSubject}&body=${emailBody}`;

    // Open default email client
    window.open(mailtoLink, "_blank");
});
