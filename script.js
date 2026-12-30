/* ==========================================================================
   ANUSH S. K. — Marine Biology Portfolio Interactivity
   - Underwater bubble & bioluminescent plankton canvas
   - Dive depth scroll gauge
   - Typewriter marine researcher roles
   - Skill category filter, timeline progress fill, copy-to-clipboard toast
   ========================================================================== */

(function () {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Elements ----------
  const navbar = document.getElementById("navbar");
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");
  const scrollBar = document.getElementById("scrollProgress");
  const depthFill = document.getElementById("depthFill");
  const depthValue = document.getElementById("depthValue");
  const depthSpecies = document.getElementById("depthSpecies");
  let currentDepthMeters = 0;
  const cursorCaustic = document.getElementById("cursorCaustic");
  const timeline = document.getElementById("experienceTimeline");
  const timelineProgress = document.getElementById("timelineProgress");
  const toast = document.getElementById("toast");

  // ---------- Mobile Menu ----------
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      navToggle.classList.toggle("open", isOpen);
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        navToggle.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // ---------- Scroll Effects (Navbar, Progress, Dive Depth, Timeline) ----------
  const sections = document.querySelectorAll("main section[id]");
  const navAnchors = document.querySelectorAll(".nav-link");

  function onScroll() {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;

    if (navbar) navbar.classList.toggle("scrolled", scrollY > 40);
    if (scrollBar) scrollBar.style.width = `${(pct * 100).toFixed(2)}%`;

    // Dive Depth Gauge (0m surface → -120m mesophotic sanctuary depth)
    if (depthFill) depthFill.style.height = `${(pct * 100).toFixed(1)}%`;
    currentDepthMeters = pct * 120;
    if (depthValue) {
      const meters = currentDepthMeters.toFixed(1);
      const zone =
        currentDepthMeters < 15
          ? "SEAGRASS"
          : currentDepthMeters < 35
          ? "CORAL REEF"
          : currentDepthMeters < 65
          ? "LOWER REEF"
          : currentDepthMeters < 95
          ? "TWILIGHT"
          : "MESOPHOTIC";
      depthValue.textContent = `-${meters}m // ${zone}`;
    }
    if (depthSpecies) {
      const sp =
        currentDepthMeters < 15
          ? "Dugong · Tursiops · Chelonia"
          : currentDepthMeters < 35
          ? "Rhincodon · Mobula · Moray"
          : currentDepthMeters < 65
          ? "Sphyrna · Galeocerdo · Aurelia"
          : currentDepthMeters < 95
          ? "Carcharodon · Balaenoptera"
          : "Physeter · †Megalodon · Nautilus";
      depthSpecies.textContent = sp;
    }

    // Experience Timeline Fill
    if (timeline && timelineProgress) {
      const rect = timeline.getBoundingClientRect();
      const trigger = window.innerHeight * 0.68;
      const ratio = Math.min(1, Math.max(0, (trigger - rect.top) / rect.height));
      timelineProgress.style.height = `${(ratio * 100).toFixed(1)}%`;
    }

    // Active Nav Highlight
    let currentId = "";
    sections.forEach((sec) => {
      const top = sec.offsetTop - 130;
      if (scrollY >= top) currentId = sec.id;
    });
    navAnchors.forEach((a) => {
      a.classList.toggle("active", a.getAttribute("href") === `#${currentId}`);
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // ---------- Scroll Reveal ----------
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reducedMotion) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("visible"));
  }

  // ---------- Typewriter Effect ----------
  const typewriterEl = document.getElementById("typewriter");
  const roles = [
    "Marine Biologist (M.Sc.)",
    "Seagrass & Coral Researcher",
    "PADI Certified Open Water Diver",
    "Coastal Biodiversity Analyst",
    "Underwater Photographer",
  ];

  if (typewriterEl && !reducedMotion) {
    let roleIdx = 0;
    let charIdx = roles[0].length;
    let deleting = true;

    function tick() {
      const current = roles[roleIdx];
      if (!deleting) {
        charIdx++;
        typewriterEl.textContent = current.slice(0, charIdx);
        if (charIdx >= current.length) {
          deleting = true;
          setTimeout(tick, 2200);
          return;
        }
        setTimeout(tick, 60);
      } else {
        charIdx--;
        typewriterEl.textContent = current.slice(0, charIdx);
        if (charIdx <= 0) {
          deleting = false;
          roleIdx = (roleIdx + 1) % roles.length;
          setTimeout(tick, 320);
          return;
        }
        setTimeout(tick, 34);
      }
    }

    setTimeout(tick, 2400);
  }

  // ---------- Skill Filter ----------
  const filterBtns = document.querySelectorAll(".filter-btn");
  const skillCards = document.querySelectorAll(".skill-card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      skillCards.forEach((card) => {
        const cat = card.dataset.category;
        const show = filter === "all" || cat === filter;
        card.classList.toggle("hidden", !show);
      });
    });
  });

  // ---------- Copy to Clipboard Toast ----------
  let toastTimer;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
  }

  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.dataset.copy;
      const label = btn.dataset.label || "Copied!";
      try {
        await navigator.clipboard.writeText(text);
        showToast(label);
      } catch {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        showToast(label);
      }
    });
  });

  // ---------- Cursor Caustic Glow ----------
  if (cursorCaustic && !reducedMotion && window.matchMedia("(pointer: fine)").matches) {
    document.addEventListener("mousemove", (e) => {
      cursorCaustic.style.left = `${e.clientX}px`;
      cursorCaustic.style.top = `${e.clientY}px`;
      cursorCaustic.style.opacity = "1";
    });
    document.addEventListener("mouseleave", () => {
      cursorCaustic.style.opacity = "0";
    });
  }

  // ---------- Underwater Bubbles & Bioluminescent Plankton Canvas ----------
  const canvas = document.getElementById("oceanCanvas");
  if (canvas && !reducedMotion) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    const bubbles = [];
    const motes = [];
    const mouse = { x: -999, y: -999 };

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }

    function initParticles() {
      bubbles.length = 0;
      motes.length = 0;
      const bCount = Math.min(28, Math.max(12, Math.floor(width / 55)));
      const mCount = Math.min(48, Math.max(18, Math.floor(width / 32)));

      for (let i = 0; i < bCount; i++) {
        bubbles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 1.8 + Math.random() * 4.2,
          speed: 0.25 + Math.random() * 0.55,
          wobble: Math.random() * Math.PI * 2,
          wobbleSpeed: 0.008 + Math.random() * 0.015,
          alpha: 0.09 + Math.random() * 0.16,
        });
      }

      for (let i = 0; i < mCount; i++) {
        motes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 0.8 + Math.random() * 1.9,
          vx: (Math.random() - 0.5) * 0.22,
          vy: (Math.random() - 0.5) * 0.18,
          phase: Math.random() * Math.PI * 2,
          hue: Math.random() > 0.35 ? "94, 234, 212" : "125, 211, 252",
        });
      }
    }

    window.addEventListener("mousemove", (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    }, { passive: true });

    window.addEventListener("resize", () => {
      resize();
      initParticles();
    });

    resize();
    initParticles();

    function animate() {
      ctx.clearRect(0, 0, width, height);

      // Rising translucent bubbles
      for (const b of bubbles) {
        b.y -= b.speed;
        b.wobble += b.wobbleSpeed;
        const bx = b.x + Math.sin(b.wobble) * 14;
        if (b.y < -20) {
          b.y = height + 20;
          b.x = Math.random() * width;
        }

        ctx.beginPath();
        ctx.arc(bx, b.y, b.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(153, 246, 228, ${b.alpha})`;
        ctx.lineWidth = 0.9;
        ctx.stroke();

        // Tiny specular highlight
        ctx.beginPath();
        ctx.arc(bx - b.r * 0.32, b.y - b.r * 0.32, b.r * 0.24, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(240, 249, 255, ${b.alpha * 1.3})`;
        ctx.fill();
      }

      // Bioluminescent drifting plankton motes
      for (const m of motes) {
        m.x += m.vx;
        m.y += m.vy;
        m.phase += 0.02;

        // Gentle repulsion near pointer
        const dx = m.x - mouse.x;
        const dy = m.y - mouse.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 110 && dist > 0) {
          m.x += (dx / dist) * 0.6;
          m.y += (dy / dist) * 0.6;
        }

        if (m.x < -10) m.x = width + 10;
        if (m.x > width + 10) m.x = -10;
        if (m.y < -10) m.y = height + 10;
        if (m.y > height + 10) m.y = -10;

        const glow = 0.14 + Math.sin(m.phase) * 0.12;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${m.hue}, ${Math.max(0.05, glow)})`;
        ctx.fill();
      }

      requestAnimationFrame(animate);
    }

    animate();
  }

  // ---------- Realistic Multi-Species Reef Fish & Sea Turtle Engine ----------
  const fishCanvas = document.getElementById("fishCanvas");
  if (fishCanvas && !reducedMotion) {
    const fctx = fishCanvas.getContext("2d");
    let fw = 0;
    let fh = 0;
    const fishes = [];
    let turtle = null;

    function resizeFish() {
      const parent = fishCanvas.parentElement;
      fw = fishCanvas.width = parent ? parent.clientWidth : window.innerWidth;
      fh = fishCanvas.height = parent ? parent.clientHeight : window.innerHeight;
    }

    function initFish() {
      fishes.length = 0;
      const speciesConfigs = [
        // Royal Blue Tangs (bright blue body + yellow tail!)
        { species: "tang", yBase: 0.28, count: 4, dir: -1, speed: 0.58, scale: 1.08, alpha: 0.88 },
        // Clownfish (nod to Anush's CFC'23 Clown Fish Culture training! Keep low near seagrass/coral)
        { species: "clown", yBase: 0.84, count: 4, dir: 1, speed: 0.44, scale: 1.0, alpha: 0.9 },
        // Golden Butterflyfish
        { species: "butterfly", yBase: 0.42, count: 4, dir: 1, speed: 0.44, scale: 1.05, alpha: 0.82 },
        // Shimmering Turquoise Chromis / Fusilier schools
        { species: "chromis", yBase: 0.2, count: 9, dir: 1, speed: 0.72, scale: 0.68, alpha: 0.65 },
        { species: "chromis", yBase: 0.52, count: 8, dir: -1, speed: 0.62, scale: 0.62, alpha: 0.56 },
      ];

      for (const g of speciesConfigs) {
        const startX = Math.random() * fw;
        for (let i = 0; i < g.count; i++) {
          fishes.push({
            species: g.species,
            x: (startX + (Math.random() - 0.5) * (g.species === "chromis" ? 210 : 340) + fw) % fw,
            y: fh * g.yBase + (Math.random() - 0.5) * 90,
            dir: g.dir,
            speed: g.speed * (0.82 + Math.random() * 0.34),
            scale: g.scale * (0.85 + Math.random() * 0.35),
            phase: Math.random() * Math.PI * 2,
            alpha: g.alpha,
          });
        }
      }

      turtle = {
        x: fw * 0.62,
        y: fh * 0.26,
        speed: 0.24,
        scale: 1.08,
        phase: 0,
      };
    }

    function drawTang(f, t) {
      const s = f.scale * 22;
      const wag = Math.sin(t * 0.008 + f.phase) * 3.5;
      fctx.save();
      fctx.translate(f.x, f.y + Math.sin(t * 0.002 + f.phase) * 6);
      if (f.dir < 0) fctx.scale(-1, 1);
      fctx.globalAlpha = f.alpha;

      // Bright yellow forked tail fin
      fctx.fillStyle = "#facc15";
      fctx.beginPath();
      fctx.moveTo(-s * 0.72, 0);
      fctx.lineTo(-s * 1.24, -s * 0.36 + wag * 0.5);
      fctx.lineTo(-s * 1.08, wag * 0.25);
      fctx.lineTo(-s * 1.24, s * 0.36 + wag * 0.5);
      fctx.closePath();
      fctx.fill();

      // Dorsal & anal fins
      fctx.fillStyle = "#0284c7";
      fctx.beginPath();
      fctx.moveTo(-s * 0.55, -s * 0.32);
      fctx.quadraticCurveTo(0, -s * 0.72, s * 0.48, -s * 0.32);
      fctx.closePath();
      fctx.fill();

      fctx.beginPath();
      fctx.moveTo(-s * 0.55, s * 0.3);
      fctx.quadraticCurveTo(-s * 0.05, s * 0.62, s * 0.38, s * 0.26);
      fctx.closePath();
      fctx.fill();

      // Vibrant blue oval body
      const grad = fctx.createLinearGradient(-s, -s * 0.45, s, s * 0.45);
      grad.addColorStop(0, "#0369a1");
      grad.addColorStop(0.5, "#0ea5e9");
      grad.addColorStop(1, "#38bdf8");
      fctx.fillStyle = grad;
      fctx.beginPath();
      fctx.ellipse(0, 0, s * 0.85, s * 0.46, 0, 0, Math.PI * 2);
      fctx.fill();

      // Dark palette marking
      fctx.strokeStyle = "#082f49";
      fctx.lineWidth = s * 0.14;
      fctx.lineCap = "round";
      fctx.beginPath();
      fctx.moveTo(-s * 0.56, -s * 0.04);
      fctx.quadraticCurveTo(s * 0.12, -s * 0.28, s * 0.35, -s * 0.04);
      fctx.stroke();

      // Pectoral fin flutter
      fctx.fillStyle = "rgba(250, 204, 21, 0.75)";
      fctx.beginPath();
      fctx.moveTo(s * 0.15, s * 0.08);
      fctx.quadraticCurveTo(-s * 0.22, s * 0.12 + wag * 0.3, -s * 0.28, s * 0.24 + wag * 0.2);
      fctx.quadraticCurveTo(-s * 0.05, s * 0.22, s * 0.15, s * 0.08);
      fctx.fill();

      // Eye + glint
      fctx.fillStyle = "#0f172a";
      fctx.beginPath();
      fctx.arc(s * 0.52, -s * 0.1, s * 0.085, 0, Math.PI * 2);
      fctx.fill();
      fctx.fillStyle = "#ffffff";
      fctx.beginPath();
      fctx.arc(s * 0.55, -s * 0.125, s * 0.032, 0, Math.PI * 2);
      fctx.fill();

      fctx.restore();
    }

    function drawClownfish(f, t) {
      const s = f.scale * 19;
      const wag = Math.sin(t * 0.009 + f.phase) * 3;
      fctx.save();
      fctx.translate(f.x, f.y + Math.sin(t * 0.0024 + f.phase) * 5.5);
      if (f.dir < 0) fctx.scale(-1, 1);
      fctx.globalAlpha = f.alpha;

      // Rounded tail fin
      fctx.fillStyle = "#ea580c";
      fctx.beginPath();
      fctx.moveTo(-s * 0.72, 0);
      fctx.quadraticCurveTo(-s * 1.18, -s * 0.38 + wag * 0.5, -s * 1.18, wag * 0.3);
      fctx.quadraticCurveTo(-s * 1.18, s * 0.38 + wag * 0.5, -s * 0.72, 0);
      fctx.fill();

      // Dorsal fins
      fctx.fillStyle = "#f97316";
      fctx.beginPath();
      fctx.ellipse(-s * 0.08, -s * 0.38, s * 0.42, s * 0.18, -0.1, 0, Math.PI * 2);
      fctx.fill();

      // Body
      const grad = fctx.createLinearGradient(0, -s * 0.45, 0, s * 0.45);
      grad.addColorStop(0, "#fb923c");
      grad.addColorStop(0.55, "#f97316");
      grad.addColorStop(1, "#c2410c");
      fctx.fillStyle = grad;
      fctx.beginPath();
      fctx.ellipse(0, 0, s * 0.8, s * 0.42, 0, 0, Math.PI * 2);
      fctx.fill();

      // Crisp white vertical bands with subtle dark edge
      fctx.strokeStyle = "#431407";
      fctx.lineWidth = s * 0.22;
      fctx.lineCap = "round";
      [-0.42, 0.0, 0.36].forEach((pos) => {
        fctx.beginPath();
        fctx.moveTo(s * pos, -s * 0.34);
        fctx.quadraticCurveTo(s * (pos - 0.08), 0, s * pos, s * 0.34);
        fctx.stroke();
      });
      fctx.strokeStyle = "#ffffff";
      fctx.lineWidth = s * 0.15;
      [-0.42, 0.0, 0.36].forEach((pos) => {
        fctx.beginPath();
        fctx.moveTo(s * pos, -s * 0.33);
        fctx.quadraticCurveTo(s * (pos - 0.08), 0, s * pos, s * 0.33);
        fctx.stroke();
      });

      // Eye + glint
      fctx.fillStyle = "#0f172a";
      fctx.beginPath();
      fctx.arc(s * 0.56, -s * 0.09, s * 0.08, 0, Math.PI * 2);
      fctx.fill();
      fctx.fillStyle = "#ffffff";
      fctx.beginPath();
      fctx.arc(s * 0.59, -s * 0.115, s * 0.03, 0, Math.PI * 2);
      fctx.fill();

      fctx.restore();
    }

    function drawButterfly(f, t) {
      const s = f.scale * 20;
      const wag = Math.sin(t * 0.007 + f.phase) * 3;
      fctx.save();
      fctx.translate(f.x, f.y + Math.sin(t * 0.0019 + f.phase) * 6);
      if (f.dir < 0) fctx.scale(-1, 1);
      fctx.globalAlpha = f.alpha;

      // Tail
      fctx.fillStyle = "rgba(253, 224, 71, 0.85)";
      fctx.beginPath();
      fctx.moveTo(-s * 0.68, 0);
      fctx.lineTo(-s * 1.15, -s * 0.3 + wag * 0.5);
      fctx.lineTo(-s * 1.15, s * 0.3 + wag * 0.5);
      fctx.closePath();
      fctx.fill();

      // Diamond pearlescent body
      const grad = fctx.createLinearGradient(-s * 0.6, -s * 0.6, s * 0.6, s * 0.6);
      grad.addColorStop(0, "#fef08a");
      grad.addColorStop(0.45, "#f0f9ff");
      grad.addColorStop(1, "#f59e0b");
      fctx.fillStyle = grad;
      fctx.beginPath();
      fctx.moveTo(s * 0.85, 0);
      fctx.quadraticCurveTo(s * 0.15, -s * 0.72, -s * 0.72, -s * 0.18);
      fctx.lineTo(-s * 0.72, s * 0.18);
      fctx.quadraticCurveTo(s * 0.15, s * 0.72, s * 0.85, 0);
      fctx.closePath();
      fctx.fill();

      // Diagonal reef stripes
      fctx.strokeStyle = "rgba(202, 138, 4, 0.72)";
      fctx.lineWidth = s * 0.1;
      [-0.25, 0.1].forEach((pos) => {
        fctx.beginPath();
        fctx.moveTo(s * pos, -s * 0.48);
        fctx.lineTo(s * (pos - 0.15), s * 0.48);
        fctx.stroke();
      });

      // Eye band
      fctx.strokeStyle = "#1e293b";
      fctx.lineWidth = s * 0.11;
      fctx.beginPath();
      fctx.moveTo(s * 0.42, -s * 0.34);
      fctx.lineTo(s * 0.32, s * 0.32);
      fctx.stroke();

      fctx.fillStyle = "#0f172a";
      fctx.beginPath();
      fctx.arc(s * 0.44, -s * 0.08, s * 0.075, 0, Math.PI * 2);
      fctx.fill();
      fctx.fillStyle = "#fff";
      fctx.beginPath();
      fctx.arc(s * 0.465, -s * 0.1, s * 0.028, 0, Math.PI * 2);
      fctx.fill();

      fctx.restore();
    }

    function drawChromis(f, t) {
      const s = f.scale * 16;
      const wag = Math.sin(t * 0.011 + f.phase) * 2.5;
      fctx.save();
      fctx.translate(f.x, f.y + Math.sin(t * 0.002 + f.phase) * 4.5);
      if (f.dir < 0) fctx.scale(-1, 1);
      fctx.globalAlpha = f.alpha;

      const grad = fctx.createLinearGradient(-s, -s * 0.35, s, s * 0.35);
      grad.addColorStop(0, "rgba(14, 165, 233, 0.5)");
      grad.addColorStop(0.6, "rgba(94, 234, 212, 0.85)");
      grad.addColorStop(1, "rgba(224, 242, 254, 0.95)");
      fctx.fillStyle = grad;

      fctx.beginPath();
      fctx.moveTo(s, 0);
      fctx.quadraticCurveTo(s * 0.18, -s * 0.44, -s * 0.72, -s * 0.1);
      fctx.lineTo(-s * 1.28, -s * 0.42 + wag * 0.5);
      fctx.lineTo(-s * 1.05, wag * 0.25);
      fctx.lineTo(-s * 1.28, s * 0.42 + wag * 0.5);
      fctx.lineTo(-s * 0.72, s * 0.1);
      fctx.quadraticCurveTo(s * 0.18, s * 0.44, s, 0);
      fctx.closePath();
      fctx.fill();

      fctx.fillStyle = "rgba(15, 23, 42, 0.7)";
      fctx.beginPath();
      fctx.arc(s * 0.62, -s * 0.06, s * 0.075, 0, Math.PI * 2);
      fctx.fill();
      fctx.restore();
    }

    function drawSeaTurtle(tr, t) {
      const s = tr.scale * 34;
      const flap = Math.sin(t * 0.0028) * 0.22;
      fctx.save();
      fctx.translate(tr.x, tr.y + Math.sin(t * 0.0014) * 10);
      fctx.rotate(-0.08 + Math.sin(t * 0.0011) * 0.04);
      fctx.globalAlpha = 0.58;

      // Far front flipper
      fctx.save();
      fctx.translate(-s * 0.35, -s * 0.22);
      fctx.rotate(-flap * 0.9);
      fctx.fillStyle = "#0e7490";
      fctx.beginPath();
      fctx.moveTo(0, 0);
      fctx.quadraticCurveTo(-s * 0.5, -s * 0.68, s * 0.28, -s * 0.72);
      fctx.quadraticCurveTo(s * 0.14, -s * 0.34, s * 0.3, 0);
      fctx.fill();
      fctx.restore();

      // Rear flippers
      fctx.fillStyle = "#0e7490";
      fctx.beginPath();
      fctx.ellipse(s * 0.86, -s * 0.18, s * 0.32, s * 0.12, -0.4, 0, Math.PI * 2);
      fctx.ellipse(s * 0.82, s * 0.24, s * 0.32, s * 0.12, 0.45, 0, Math.PI * 2);
      fctx.fill();

      // Head
      fctx.fillStyle = "#14b8a6";
      fctx.beginPath();
      fctx.ellipse(-s * 0.98, -s * 0.08, s * 0.34, s * 0.2, -0.15, 0, Math.PI * 2);
      fctx.fill();

      // Shell with radial ocean carapace shading
      const shellGrad = fctx.createRadialGradient(-s * 0.1, -s * 0.15, s * 0.1, 0, 0, s * 0.9);
      shellGrad.addColorStop(0, "#5eead4");
      shellGrad.addColorStop(0.5, "#0d9488");
      shellGrad.addColorStop(1, "#064e3b");
      fctx.fillStyle = shellGrad;
      fctx.beginPath();
      fctx.ellipse(0, 0, s * 0.88, s * 0.52, 0, 0, Math.PI * 2);
      fctx.fill();

      // Subtle shell scute pattern
      fctx.strokeStyle = "rgba(204, 251, 241, 0.42)";
      fctx.lineWidth = 1.2;
      fctx.beginPath();
      fctx.ellipse(0, -s * 0.02, s * 0.52, s * 0.28, 0, 0, Math.PI * 2);
      fctx.stroke();

      // Near sweeping front flipper
      fctx.save();
      fctx.translate(-s * 0.32, s * 0.22);
      fctx.rotate(flap);
      fctx.fillStyle = "#14b8a6";
      fctx.beginPath();
      fctx.moveTo(0, 0);
      fctx.quadraticCurveTo(-s * 0.42, s * 0.78, s * 0.4, s * 0.72);
      fctx.quadraticCurveTo(s * 0.16, s * 0.36, s * 0.34, 0);
      fctx.fill();
      fctx.restore();

      // Eye
      fctx.fillStyle = "#042f2e";
      fctx.beginPath();
      fctx.arc(-s * 1.08, -s * 0.12, s * 0.055, 0, Math.PI * 2);
      fctx.fill();
      fctx.restore();
    }

    resizeFish();
    initFish();
    window.addEventListener("resize", () => {
      resizeFish();
      initFish();
    });

    function animateFish(t) {
      fctx.clearRect(0, 0, fw, fh);

      if (turtle) {
        turtle.x -= turtle.speed;
        if (turtle.x < -120) {
          turtle.x = fw + 120;
          turtle.y = fh * (0.18 + Math.random() * 0.24);
        }
        drawSeaTurtle(turtle, t);
      }

      for (const f of fishes) {
        f.x += f.speed * f.dir;
        if (f.dir > 0 && f.x > fw + 80) f.x = -80;
        if (f.dir < 0 && f.x < -80) f.x = fw + 80;
        if (f.species === "tang") drawTang(f, t);
        else if (f.species === "clown") drawClownfish(f, t);
        else if (f.species === "butterfly") drawButterfly(f, t);
        else drawChromis(f, t);
      }
      requestAnimationFrame(animateFish);
    }

    requestAnimationFrame(animateFish);
  }

  // ---------- Depth-Responsive Marine Species Layer (0m → 120m) ----------
  const depthCanvas = document.getElementById("depthSpeciesCanvas");
  if (depthCanvas && !reducedMotion) {
    const dctx = depthCanvas.getContext("2d");
    let dw = 0;
    let dh = 0;
    const creatures = [];

    function resizeDepth() {
      dw = depthCanvas.width = window.innerWidth;
      dh = depthCanvas.height = window.innerHeight;
    }

    function initCreatures() {
      creatures.length = 0;

      // 0–18m | Seagrass Meadows & Sunlit Epipelagic: Dugong, Manatee, Bottlenose/Spinner/Irrawaddy Dolphins, Harbor Porpoise, Sea Lion
      creatures.push(
        { type: "dugong", minD: 0, maxD: 22, x: dw * 0.24, y: dh * 0.72, dir: 1, speed: 0.24, scale: 1.05, phase: 0.3 },
        { type: "manatee", minD: 0, maxD: 20, x: dw * 0.78, y: dh * 0.76, dir: -1, speed: 0.2, scale: 1.0, phase: 1.6 },
        { type: "dolphin", minD: 0, maxD: 28, x: dw * 0.62, y: dh * 0.24, dir: -1, speed: 0.76, scale: 1.02, phase: 0.0 },
        { type: "spinner", minD: 2, maxD: 26, x: dw * 0.22, y: dh * 0.26, dir: 1, speed: 0.86, scale: 0.9, phase: 1.2 },
        { type: "irrawaddy", minD: 0, maxD: 22, x: dw * 0.44, y: dh * 0.16, dir: 1, speed: 0.56, scale: 0.92, phase: 0.8 },
        { type: "porpoise", minD: 0, maxD: 26, x: dw * 0.86, y: dh * 0.34, dir: -1, speed: 0.62, scale: 0.8, phase: 2.3 },
        { type: "sealion", minD: 0, maxD: 28, x: dw * 0.14, y: dh * 0.54, dir: 1, speed: 0.64, scale: 0.95, phase: 1.1 }
      );

      // 12–46m | Coral Reef, Kelp & Open Shelf: Whale Shark, Manta Ray, Orca, Humpback, Minke, Moray Eel, Octopus, Cuttlefish, Shrimp, Moorish Idol
      creatures.push(
        { type: "whaleshark", minD: 12, maxD: 46, x: dw * 0.24, y: dh * 0.24, dir: 1, speed: 0.32, scale: 1.15, phase: 0.5 },
        { type: "manta", minD: 12, maxD: 46, x: dw * 0.74, y: dh * 0.32, dir: -1, speed: 0.46, scale: 1.08, phase: 0.4 },
        { type: "orca", minD: 16, maxD: 48, x: dw * 0.62, y: dh * 0.18, dir: -1, speed: 0.5, scale: 1.08, phase: 0.9 },
        { type: "humpback", minD: 18, maxD: 54, x: dw * 0.36, y: dh * 0.66, dir: 1, speed: 0.26, scale: 1.14, phase: 1.4 },
        { type: "minke", minD: 16, maxD: 56, x: dw * 0.78, y: dh * 0.54, dir: -1, speed: 0.42, scale: 0.98, phase: 2.0 },
        { type: "octopus", minD: 15, maxD: 42, x: dw * 0.84, y: dh * 0.72, dir: -1, speed: 0.2, scale: 1.0, phase: 0.3 },
        { type: "cuttlefish", minD: 16, maxD: 44, x: dw * 0.16, y: dh * 0.56, dir: 1, speed: 0.24, scale: 0.92, phase: 1.1 },
        { type: "shrimp", minD: 10, maxD: 48, x: dw * 0.32, y: dh * 0.78, dir: 1, speed: 0.48, scale: 0.95, phase: 0.4 },
        { type: "shrimp", minD: 10, maxD: 48, x: dw * 0.66, y: dh * 0.8, dir: -1, speed: 0.44, scale: 0.85, phase: 1.9 },
        { type: "moray", minD: 14, maxD: 44, x: dw * 0.14, y: dh * 0.76, dir: 1, speed: 0.22, scale: 1.0, phase: 0.8 },
        { type: "moorish", minD: 14, maxD: 40, x: dw * 0.26, y: dh * 0.52, dir: 1, speed: 0.55, scale: 0.95, phase: 1.2 },
        { type: "moorish", minD: 14, maxD: 40, x: dw * 0.34, y: dh * 0.58, dir: 1, speed: 0.52, scale: 0.82, phase: 2.8 }
      );

      // 28–66m | Outer Reef Drop-Off: Hammerhead, Tiger Shark, Beluga, Moon Jellyfish, Lionfish, Krill Swarm
      creatures.push(
        { type: "hammerhead", minD: 24, maxD: 60, x: dw * 0.76, y: dh * 0.22, dir: -1, speed: 0.5, scale: 1.05, phase: 0.6 },
        { type: "tigershark", minD: 30, maxD: 68, x: dw * 0.22, y: dh * 0.66, dir: 1, speed: 0.46, scale: 1.08, phase: 1.7 },
        { type: "beluga", minD: 26, maxD: 62, x: dw * 0.32, y: dh * 0.22, dir: 1, speed: 0.34, scale: 0.98, phase: 0.7 },
        { type: "jelly", minD: 32, maxD: 82, x: dw * 0.14, y: dh * 0.34, dir: 1, speed: 0.18, scale: 1.0, phase: 0.5, hue: "186, 230, 253" },
        { type: "jelly", minD: 38, maxD: 90, x: dw * 0.86, y: dh * 0.62, dir: -1, speed: 0.14, scale: 0.85, phase: 2.4, hue: "196, 181, 253" },
        { type: "lionfish", minD: 34, maxD: 66, x: dw * 0.78, y: dh * 0.46, dir: -1, speed: 0.26, scale: 1.0, phase: 0.9 }
      );

      // 46–96m | Open Pelagic / Twilight Transition: Great White, Blue Whale, Fin Whale, Narwhal, Squid, Krill, Comb Jelly, Lanternfish
      creatures.push(
        { type: "greatwhite", minD: 46, maxD: 86, x: dw * 0.72, y: dh * 0.2, dir: -1, speed: 0.52, scale: 1.12, phase: 0.2 },
        { type: "bluewhale", minD: 56, maxD: 98, x: dw * 0.36, y: dh * 0.18, dir: 1, speed: 0.24, scale: 1.15, phase: 1.1 },
        { type: "finwhale", minD: 50, maxD: 94, x: dw * 0.64, y: dh * 0.68, dir: -1, speed: 0.32, scale: 1.06, phase: 0.6 },
        { type: "narwhal", minD: 54, maxD: 98, x: dw * 0.78, y: dh * 0.28, dir: -1, speed: 0.3, scale: 1.02, phase: 2.1 },
        { type: "squid", minD: 48, maxD: 110, x: dw * 0.18, y: dh * 0.44, dir: 1, speed: 0.42, scale: 0.96, phase: 0.5 },
        { type: "comb", minD: 62, maxD: 112, x: dw * 0.18, y: dh * 0.64, dir: 1, speed: 0.16, scale: 1.0, phase: 0.2 },
        { type: "comb", minD: 68, maxD: 118, x: dw * 0.84, y: dh * 0.28, dir: -1, speed: 0.14, scale: 0.85, phase: 2.0 }
      );
      for (let i = 0; i < 14; i++) {
        creatures.push({
          type: "krill",
          minD: 42,
          maxD: 115,
          x: Math.random() * dw,
          y: dh * (0.22 + Math.random() * 0.62),
          dir: i % 2 === 0 ? 1 : -1,
          speed: 0.3 + Math.random() * 0.35,
          scale: 0.75 + Math.random() * 0.45,
          phase: Math.random() * Math.PI * 2,
        });
      }
      for (let i = 0; i < 8; i++) {
        creatures.push({
          type: "lantern",
          minD: 64,
          maxD: 120,
          x: Math.random() * dw,
          y: dh * (0.2 + Math.random() * 0.62),
          dir: i % 2 === 0 ? 1 : -1,
          speed: 0.5 + Math.random() * 0.4,
          scale: 0.75 + Math.random() * 0.4,
          phase: Math.random() * Math.PI * 2,
        });
      }

      // 84–120m | Mesophotic Deep & Paleo Shadow: Sperm Whale, †Megalodon, Nautilus
      creatures.push(
        { type: "spermwhale", minD: 82, maxD: 120, x: dw * 0.3, y: dh * 0.18, dir: 1, speed: 0.22, scale: 1.12, phase: 0.4 },
        { type: "megalodon", minD: 92, maxD: 120, x: dw * 0.68, y: dh * 0.24, dir: -1, speed: 0.28, scale: 1.18, phase: 1.6 },
        { type: "nautilus", minD: 90, maxD: 120, x: dw * 0.84, y: dh * 0.42, dir: -1, speed: 0.2, scale: 1.05, phase: 0.6 }
      );
    }

    function zoneAlpha(depth, minD, maxD) {
      if (depth < minD - 8 || depth > maxD + 8) return 0;
      const fadeIn = Math.min(1, Math.max(0, (depth - (minD - 8)) / 10));
      const fadeOut = Math.min(1, Math.max(0, ((maxD + 8) - depth) / 10));
      return Math.min(fadeIn, fadeOut);
    }

    function drawDugong(c, t, a) {
      const s = c.scale * 38;
      const tail = Math.sin(t * 0.0032 + c.phase) * 4;
      dctx.save();
      dctx.translate(c.x, c.y + Math.sin(t * 0.0014 + c.phase) * 6);
      if (c.dir < 0) dctx.scale(-1, 1);
      dctx.globalAlpha = a * 0.54;

      const grad = dctx.createLinearGradient(-s, -s * 0.4, s, s * 0.45);
      grad.addColorStop(0, "#64748b");
      grad.addColorStop(0.55, "#94a3b8");
      grad.addColorStop(1, "#cbd5e1");
      dctx.fillStyle = grad;

      // Iconic fluked whale-like tail (distinguishes dugong from manatee!)
      dctx.beginPath();
      dctx.moveTo(-s * 0.86, 0);
      dctx.lineTo(-s * 1.4, -s * 0.36 + tail);
      dctx.quadraticCurveTo(-s * 1.24, tail * 0.4, -s * 1.18, tail * 0.3);
      dctx.quadraticCurveTo(-s * 1.24, tail * 0.4, -s * 1.4, s * 0.36 + tail);
      dctx.closePath();
      dctx.fill();

      // Plump gentle body + characteristic downward-angled seagrass snout
      dctx.beginPath();
      dctx.moveTo(s * 0.96, s * 0.22);
      dctx.quadraticCurveTo(s * 1.05, -s * 0.04, s * 0.72, -s * 0.24);
      dctx.quadraticCurveTo(s * 0.1, -s * 0.46, -s * 0.92, -s * 0.08);
      dctx.lineTo(-s * 0.92, s * 0.12);
      dctx.quadraticCurveTo(s * 0.05, s * 0.42, s * 0.78, s * 0.24);
      dctx.quadraticCurveTo(s * 0.88, s * 0.34, s * 0.96, s * 0.22);
      dctx.closePath();
      dctx.fill();

      // Pectoral flipper
      dctx.fillStyle = "#64748b";
      dctx.beginPath();
      dctx.ellipse(s * 0.34, s * 0.28, s * 0.24, s * 0.12, 0.55, 0, Math.PI * 2);
      dctx.fill();

      // Gentle small eye
      dctx.fillStyle = "#0f172a";
      dctx.beginPath();
      dctx.arc(s * 0.68, -s * 0.02, 2.2, 0, Math.PI * 2);
      dctx.fill();
      dctx.restore();
    }

    function drawDolphin(c, t, a) {
      const s = c.scale * 34;
      const arc = Math.sin(t * 0.0024 + c.phase);
      dctx.save();
      dctx.translate(c.x, c.y + arc * 14);
      dctx.rotate(Math.cos(t * 0.0024 + c.phase) * 0.1 * c.dir);
      if (c.dir < 0) dctx.scale(-1, 1);
      dctx.globalAlpha = a * 0.56;

      const grad = dctx.createLinearGradient(0, -s * 0.45, 0, s * 0.38);
      grad.addColorStop(0, "#0ea5e9");
      grad.addColorStop(0.55, "#7dd3fc");
      grad.addColorStop(1, "#e0f2fe");
      dctx.fillStyle = grad;

      // Sleek body, curved dorsal fin, elongated rostrum & horizontal flukes
      dctx.beginPath();
      dctx.moveTo(s * 1.18, s * 0.06);
      dctx.quadraticCurveTo(s * 0.9, s * 0.02, s * 0.72, -s * 0.16);
      dctx.quadraticCurveTo(s * 0.3, -s * 0.38, s * 0.06, -s * 0.32);
      // Curved dorsal fin
      dctx.quadraticCurveTo(-s * 0.12, -s * 0.66, -s * 0.24, -s * 0.62);
      dctx.quadraticCurveTo(-s * 0.16, -s * 0.34, -s * 0.28, -s * 0.24);
      dctx.quadraticCurveTo(-s * 0.75, -s * 0.14, -s * 1.08, -s * 0.04);
      // Tail flukes
      dctx.lineTo(-s * 1.38, -s * 0.3 + arc * 4);
      dctx.quadraticCurveTo(-s * 1.24, 0, -s * 1.38, s * 0.28 + arc * 4);
      dctx.lineTo(-s * 1.08, s * 0.08);
      dctx.quadraticCurveTo(-s * 0.45, s * 0.32, s * 0.3, s * 0.24);
      dctx.quadraticCurveTo(s * 0.8, s * 0.24, s * 1.18, s * 0.06);
      dctx.closePath();
      dctx.fill();

      // Pectoral flipper
      dctx.fillStyle = "#38bdf8";
      dctx.beginPath();
      dctx.moveTo(s * 0.34, s * 0.18);
      dctx.quadraticCurveTo(s * 0.08, s * 0.56, -s * 0.06, s * 0.48);
      dctx.quadraticCurveTo(s * 0.08, s * 0.28, s * 0.18, s * 0.18);
      dctx.fill();
      dctx.restore();
    }

    function drawWhaleShark(c, t, a) {
      const s = c.scale * 56;
      const tail = Math.sin(t * 0.0028 + c.phase) * 5;
      dctx.save();
      dctx.translate(c.x, c.y + Math.sin(t * 0.0012 + c.phase) * 8);
      if (c.dir < 0) dctx.scale(-1, 1);
      dctx.globalAlpha = a * 0.5;

      const grad = dctx.createLinearGradient(0, -s * 0.4, 0, s * 0.4);
      grad.addColorStop(0, "#0c4a6e");
      grad.addColorStop(0.55, "#0e7490");
      grad.addColorStop(1, "#bae6fd");
      dctx.fillStyle = grad;

      // Iconic broad flat snout + tall dorsal & crescent caudal fin
      dctx.beginPath();
      dctx.moveTo(s * 1.02, -s * 0.06);
      dctx.quadraticCurveTo(s * 0.94, -s * 0.24, s * 0.25, -s * 0.32);
      dctx.lineTo(s * 0.02, -s * 0.66);
      dctx.quadraticCurveTo(-s * 0.08, -s * 0.32, -s * 0.22, -s * 0.28);
      dctx.lineTo(-s * 0.56, -s * 0.42);
      dctx.lineTo(-s * 0.64, -s * 0.18);
      dctx.lineTo(-s * 1.08, -s * 0.12);
      dctx.lineTo(-s * 1.48, -s * 0.56 + tail);
      dctx.quadraticCurveTo(-s * 1.24, tail * 0.3, -s * 1.18, tail * 0.2);
      dctx.lineTo(-s * 1.38, s * 0.38 + tail);
      dctx.lineTo(-s * 1.02, s * 0.08);
      dctx.quadraticCurveTo(-s * 0.2, s * 0.32, s * 0.62, s * 0.26);
      dctx.quadraticCurveTo(s * 1.0, s * 0.18, s * 1.02, -s * 0.06);
      dctx.closePath();
      dctx.fill();

      // Pectoral wing fin
      dctx.beginPath();
      dctx.moveTo(s * 0.42, s * 0.16);
      dctx.quadraticCurveTo(s * 0.12, s * 0.68, -s * 0.08, s * 0.58);
      dctx.quadraticCurveTo(s * 0.1, s * 0.28, s * 0.2, s * 0.16);
      dctx.fill();

      // Iconic white checkerboard spot pattern!
      dctx.fillStyle = "rgba(224, 242, 254, 0.72)";
      const rows = [-0.14, -0.02, 0.09];
      for (const ry of rows) {
        for (let rx = -0.68; rx <= 0.62; rx += 0.19) {
          dctx.beginPath();
          dctx.arc(s * rx, s * ry, 1.8, 0, Math.PI * 2);
          dctx.fill();
        }
      }
      dctx.restore();
    }

    function drawMoray(c, t, a) {
      const s = c.scale * 34;
      dctx.save();
      dctx.translate(c.x, c.y);
      if (c.dir < 0) dctx.scale(-1, 1);
      dctx.globalAlpha = a * 0.55;

      // Sinuous ribbon body undulating like a moray eel
      dctx.lineCap = "round";
      dctx.strokeStyle = "#10b981";
      dctx.lineWidth = 10 * c.scale;
      dctx.beginPath();
      for (let i = 0; i <= 18; i++) {
        const px = -s * 1.4 + i * (s * 0.14);
        const py = Math.sin(t * 0.004 + i * 0.55 + c.phase) * 9;
        if (i === 0) dctx.moveTo(px, py);
        else dctx.lineTo(px, py);
      }
      dctx.stroke();

      // Bright yellow-green dorsal ridge fin
      dctx.strokeStyle = "rgba(163, 230, 53, 0.72)";
      dctx.lineWidth = 3.2 * c.scale;
      dctx.beginPath();
      for (let i = 0; i <= 17; i++) {
        const px = -s * 1.4 + i * (s * 0.14);
        const py = Math.sin(t * 0.004 + i * 0.55 + c.phase) * 9 - 5 * c.scale;
        if (i === 0) dctx.moveTo(px, py);
        else dctx.lineTo(px, py);
      }
      dctx.stroke();

      // Head + eye
      const hy = Math.sin(t * 0.004 + 18 * 0.55 + c.phase) * 9;
      dctx.fillStyle = "#059669";
      dctx.beginPath();
      dctx.ellipse(s * 1.18, hy, s * 0.28, s * 0.16, 0, 0, Math.PI * 2);
      dctx.fill();
      dctx.fillStyle = "#fef08a";
      dctx.beginPath();
      dctx.arc(s * 1.28, hy - 2.5, 2.2, 0, Math.PI * 2);
      dctx.fill();
      dctx.restore();
    }

    function drawHammerhead(c, t, a) {
      const s = c.scale * 44;
      const tail = Math.sin(t * 0.004 + c.phase) * 5;
      dctx.save();
      dctx.translate(c.x, c.y + Math.sin(t * 0.0016 + c.phase) * 8);
      if (c.dir < 0) dctx.scale(-1, 1);
      dctx.globalAlpha = a * 0.5;

      dctx.fillStyle = "#64748b";
      // Sleek shark body with tall sickle dorsal fin
      dctx.beginPath();
      dctx.moveTo(s * 0.96, 0);
      dctx.quadraticCurveTo(s * 0.35, -s * 0.24, s * 0.12, -s * 0.22);
      dctx.lineTo(-s * 0.06, -s * 0.72);
      dctx.quadraticCurveTo(-s * 0.14, -s * 0.28, -s * 0.3, -s * 0.18);
      dctx.lineTo(-s * 1.0, -s * 0.08);
      dctx.lineTo(-s * 1.46, -s * 0.54 + tail);
      dctx.lineTo(-s * 1.18, tail * 0.25);
      dctx.lineTo(-s * 1.32, s * 0.34 + tail);
      dctx.lineTo(-s * 0.98, s * 0.08);
      dctx.quadraticCurveTo(-s * 0.2, s * 0.24, s * 0.65, s * 0.18);
      dctx.closePath();
      dctx.fill();

      // Unmistakable T-shaped cephalofoil (hammer head!)
      dctx.fillStyle = "#94a3b8";
      dctx.beginPath();
      dctx.ellipse(s * 0.95, -s * 0.04, s * 0.12, s * 0.34, 0.18, 0, Math.PI * 2);
      dctx.fill();

      // Pectoral fin
      dctx.fillStyle = "#475569";
      dctx.beginPath();
      dctx.moveTo(s * 0.38, s * 0.12);
      dctx.lineTo(s * 0.06, s * 0.54);
      dctx.lineTo(s * 0.02, s * 0.14);
      dctx.closePath();
      dctx.fill();
      dctx.restore();
    }

    function drawTigerShark(c, t, a) {
      const s = c.scale * 46;
      const tail = Math.sin(t * 0.0038 + c.phase) * 5;
      dctx.save();
      dctx.translate(c.x, c.y + Math.sin(t * 0.0015 + c.phase) * 8);
      if (c.dir < 0) dctx.scale(-1, 1);
      dctx.globalAlpha = a * 0.52;

      const grad = dctx.createLinearGradient(0, -s * 0.34, 0, s * 0.32);
      grad.addColorStop(0, "#475569");
      grad.addColorStop(0.55, "#64748b");
      grad.addColorStop(1, "#cbd5e1");
      dctx.fillStyle = grad;

      // Blunt snout + sleek body + long upper tail lobe
      dctx.beginPath();
      dctx.moveTo(s * 0.98, 0);
      dctx.quadraticCurveTo(s * 0.88, -s * 0.22, s * 0.22, -s * 0.26);
      dctx.lineTo(s * 0.04, -s * 0.6);
      dctx.quadraticCurveTo(-s * 0.08, -s * 0.26, -s * 0.24, -s * 0.22);
      dctx.lineTo(-s * 1.0, -s * 0.1);
      dctx.lineTo(-s * 1.48, -s * 0.52 + tail);
      dctx.lineTo(-s * 1.18, tail * 0.25);
      dctx.lineTo(-s * 1.32, s * 0.28 + tail);
      dctx.lineTo(-s * 0.98, s * 0.08);
      dctx.quadraticCurveTo(-s * 0.2, s * 0.28, s * 0.72, s * 0.22);
      dctx.quadraticCurveTo(s * 0.96, s * 0.14, s * 0.98, 0);
      dctx.closePath();
      dctx.fill();

      // Distinctive faint dark vertical tiger stripes!
      dctx.strokeStyle = "rgba(15, 23, 42, 0.58)";
      dctx.lineWidth = 2.6;
      dctx.lineCap = "round";
      [-0.68, -0.5, -0.32, -0.14, 0.04, 0.22, 0.4].forEach((pos) => {
        dctx.beginPath();
        dctx.moveTo(s * pos, -s * 0.2);
        dctx.lineTo(s * (pos - 0.04), s * 0.06);
        dctx.stroke();
      });

      // Pectoral fin
      dctx.fillStyle = "#475569";
      dctx.beginPath();
      dctx.moveTo(s * 0.38, s * 0.14);
      dctx.lineTo(s * 0.06, s * 0.56);
      dctx.lineTo(s * 0.02, s * 0.14);
      dctx.closePath();
      dctx.fill();
      dctx.restore();
    }

    function drawGreatWhite(c, t, a) {
      const s = c.scale * 48;
      const tail = Math.sin(t * 0.0042 + c.phase) * 5;
      dctx.save();
      dctx.translate(c.x, c.y + Math.sin(t * 0.0014 + c.phase) * 7);
      if (c.dir < 0) dctx.scale(-1, 1);
      dctx.globalAlpha = a * 0.5;

      // Upper dark slate dorsal countershading
      dctx.fillStyle = "#334155";
      dctx.beginPath();
      dctx.moveTo(s * 1.06, 0);
      dctx.quadraticCurveTo(s * 0.52, -s * 0.32, s * 0.14, -s * 0.3);
      dctx.lineTo(-s * 0.02, -s * 0.72);
      dctx.quadraticCurveTo(-s * 0.14, -s * 0.3, -s * 0.32, -s * 0.24);
      dctx.lineTo(-s * 0.98, -s * 0.08);
      dctx.lineTo(-s * 1.38, -s * 0.52 + tail);
      dctx.lineTo(-s * 1.16, tail * 0.2);
      dctx.lineTo(-s * 1.36, s * 0.44 + tail);
      dctx.lineTo(-s * 0.98, s * 0.08);
      dctx.lineTo(s * 1.06, 0);
      dctx.closePath();
      dctx.fill();

      // Bright white belly countershading!
      dctx.fillStyle = "rgba(226, 232, 240, 0.85)";
      dctx.beginPath();
      dctx.moveTo(s * 1.06, 0);
      dctx.quadraticCurveTo(s * 0.5, s * 0.28, -s * 0.22, s * 0.24);
      dctx.lineTo(-s * 0.98, s * 0.08);
      dctx.lineTo(s * 1.06, 0);
      dctx.closePath();
      dctx.fill();

      // Large triangular pectoral fin
      dctx.fillStyle = "#334155";
      dctx.beginPath();
      dctx.moveTo(s * 0.38, s * 0.12);
      dctx.lineTo(-s * 0.02, s * 0.62);
      dctx.lineTo(-s * 0.08, s * 0.14);
      dctx.closePath();
      dctx.fill();
      dctx.restore();
    }

    function drawBlueWhale(c, t, a) {
      const s = c.scale * 76;
      const fluke = Math.sin(t * 0.0018 + c.phase) * 6;
      dctx.save();
      dctx.translate(c.x, c.y + Math.sin(t * 0.001 + c.phase) * 10);
      if (c.dir < 0) dctx.scale(-1, 1);
      dctx.globalAlpha = a * 0.42;

      const grad = dctx.createLinearGradient(-s, -s * 0.28, s, s * 0.28);
      grad.addColorStop(0, "#1d4ed8");
      grad.addColorStop(0.55, "#0284c7");
      grad.addColorStop(1, "#7dd3fc");
      dctx.fillStyle = grad;

      // Colossal streamlined rorqual body + tiny far-back dorsal fin
      dctx.beginPath();
      dctx.moveTo(s * 1.12, -s * 0.02);
      dctx.quadraticCurveTo(s * 0.85, -s * 0.22, s * 0.1, -s * 0.24);
      dctx.lineTo(-s * 0.56, -s * 0.18);
      dctx.lineTo(-s * 0.64, -s * 0.28);
      dctx.lineTo(-s * 0.72, -s * 0.15);
      dctx.lineTo(-s * 1.12, -s * 0.06);
      dctx.lineTo(-s * 1.46, -s * 0.28 + fluke);
      dctx.lineTo(-s * 1.28, fluke * 0.3);
      dctx.lineTo(-s * 1.46, s * 0.28 + fluke);
      dctx.lineTo(-s * 1.12, s * 0.06);
      dctx.quadraticCurveTo(-s * 0.2, s * 0.26, s * 0.78, s * 0.22);
      dctx.quadraticCurveTo(s * 1.08, s * 0.16, s * 1.12, -s * 0.02);
      dctx.closePath();
      dctx.fill();

      // Subtle throat pleats
      dctx.strokeStyle = "rgba(186, 230, 253, 0.32)";
      dctx.lineWidth = 1.2;
      [0.06, 0.11, 0.16].forEach((py) => {
        dctx.beginPath();
        dctx.moveTo(s * 0.22, s * py);
        dctx.lineTo(s * 0.92, s * (py - 0.02));
        dctx.stroke();
      });

      // Slender pectoral flipper
      dctx.fillStyle = "#0369a1";
      dctx.beginPath();
      dctx.moveTo(s * 0.36, s * 0.14);
      dctx.quadraticCurveTo(s * 0.02, s * 0.44, -s * 0.14, s * 0.38);
      dctx.quadraticCurveTo(s * 0.08, s * 0.22, s * 0.2, s * 0.14);
      dctx.fill();
      dctx.restore();
    }

    function drawSpermWhale(c, t, a) {
      const s = c.scale * 62;
      const fluke = Math.sin(t * 0.0019 + c.phase) * 5;
      dctx.save();
      dctx.translate(c.x, c.y + Math.sin(t * 0.0011 + c.phase) * 9);
      if (c.dir < 0) dctx.scale(-1, 1);
      dctx.globalAlpha = a * 0.44;

      const grad = dctx.createLinearGradient(0, -s * 0.35, 0, s * 0.3);
      grad.addColorStop(0, "#1e3a5f");
      grad.addColorStop(0.65, "#334155");
      grad.addColorStop(1, "#64748b");
      dctx.fillStyle = grad;

      // Iconic massive square spermaceti head (1/3 of body length!)
      dctx.beginPath();
      dctx.moveTo(s * 1.02, -s * 0.28);
      dctx.lineTo(s * 0.2, -s * 0.28);
      // Slight dorsal hump & crenulations
      dctx.quadraticCurveTo(-s * 0.3, -s * 0.3, -s * 0.56, -s * 0.16);
      dctx.lineTo(-s * 1.08, -s * 0.06);
      dctx.lineTo(-s * 1.4, -s * 0.32 + fluke);
      dctx.lineTo(-s * 1.26, fluke * 0.3);
      dctx.lineTo(-s * 1.4, s * 0.32 + fluke);
      dctx.lineTo(-s * 1.08, s * 0.06);
      dctx.quadraticCurveTo(-s * 0.3, s * 0.28, s * 0.32, s * 0.26);
      // Slender lower jaw
      dctx.lineTo(s * 0.9, s * 0.24);
      dctx.lineTo(s * 0.9, s * 0.14);
      dctx.lineTo(s * 1.06, s * 0.08);
      dctx.lineTo(s * 1.02, -s * 0.28);
      dctx.closePath();
      dctx.fill();

      // Stubby rounded flipper
      dctx.beginPath();
      dctx.ellipse(s * 0.22, s * 0.22, s * 0.16, s * 0.09, 0.3, 0, Math.PI * 2);
      dctx.fill();
      dctx.restore();
    }

    function drawMegalodon(c, t, a) {
      const s = c.scale * 62;
      const tail = Math.sin(t * 0.0028 + c.phase) * 6;
      dctx.save();
      dctx.translate(c.x, c.y + Math.sin(t * 0.0012 + c.phase) * 8);
      if (c.dir < 0) dctx.scale(-1, 1);
      dctx.globalAlpha = a * 0.36;

      // Subtle ancient bioluminescent halo to mark paleontological fossil species (†)
      dctx.shadowColor = "rgba(94, 234, 212, 0.45)";
      dctx.shadowBlur = 18;

      const grad = dctx.createLinearGradient(-s, -s * 0.4, s, s * 0.4);
      grad.addColorStop(0, "#0f172a");
      grad.addColorStop(0.55, "#1e3a4c");
      grad.addColorStop(1, "#38bdf8");
      dctx.fillStyle = grad;

      // Massive broad-shouldered prehistoric apex shark silhouette
      dctx.beginPath();
      dctx.moveTo(s * 1.06, -s * 0.02);
      dctx.quadraticCurveTo(s * 0.62, -s * 0.38, s * 0.16, -s * 0.34);
      dctx.lineTo(-s * 0.04, -s * 0.8);
      dctx.quadraticCurveTo(-s * 0.18, -s * 0.34, -s * 0.34, -s * 0.26);
      dctx.lineTo(-s * 0.98, -s * 0.1);
      dctx.lineTo(-s * 1.46, -s * 0.6 + tail);
      dctx.lineTo(-s * 1.2, tail * 0.25);
      dctx.lineTo(-s * 1.4, s * 0.5 + tail);
      dctx.lineTo(-s * 0.98, s * 0.12);
      dctx.quadraticCurveTo(-s * 0.2, s * 0.38, s * 0.66, s * 0.3);
      dctx.quadraticCurveTo(s * 1.04, s * 0.2, s * 1.06, -s * 0.02);
      dctx.closePath();
      dctx.fill();

      // Broad massive pectoral wing
      dctx.beginPath();
      dctx.moveTo(s * 0.42, s * 0.18);
      dctx.lineTo(-s * 0.04, s * 0.72);
      dctx.lineTo(-s * 0.12, s * 0.18);
      dctx.closePath();
      dctx.fill();

      // 5 gill slits hint
      dctx.shadowBlur = 0;
      dctx.strokeStyle = "rgba(153, 246, 228, 0.35)";
      dctx.lineWidth = 1.6;
      for (let i = 0; i < 5; i++) {
        dctx.beginPath();
        dctx.moveTo(s * (0.48 + i * 0.055), -s * 0.06);
        dctx.lineTo(s * (0.46 + i * 0.055), s * 0.12);
        dctx.stroke();
      }
      dctx.restore();
    }

    function drawOrca(c, t, a) {
      const s = c.scale * 48;
      const fluke = Math.sin(t * 0.0028 + c.phase) * 5;
      dctx.save();
      dctx.translate(c.x, c.y + Math.sin(t * 0.0016 + c.phase) * 8);
      if (c.dir < 0) dctx.scale(-1, 1);
      dctx.globalAlpha = a * 0.56;

      // Jet black dorsal silhouette + tall iconic dorsal fin
      dctx.fillStyle = "#0b1929";
      dctx.beginPath();
      dctx.moveTo(s * 1.04, 0);
      dctx.quadraticCurveTo(s * 0.55, -s * 0.32, s * 0.08, -s * 0.3);
      dctx.lineTo(-s * 0.08, -s * 0.84);
      dctx.quadraticCurveTo(-s * 0.18, -s * 0.32, -s * 0.36, -s * 0.22);
      dctx.lineTo(-s * 1.02, -s * 0.08);
      dctx.lineTo(-s * 1.38, -s * 0.32 + fluke);
      dctx.lineTo(-s * 1.24, fluke * 0.25);
      dctx.lineTo(-s * 1.38, s * 0.32 + fluke);
      dctx.lineTo(-s * 1.02, s * 0.08);
      dctx.quadraticCurveTo(-s * 0.2, s * 0.32, s * 0.72, s * 0.24);
      dctx.closePath();
      dctx.fill();

      // White belly & iconic eye patch
      dctx.fillStyle = "#f1f5f9";
      dctx.beginPath();
      dctx.ellipse(s * 0.58, -s * 0.06, s * 0.16, s * 0.065, -0.18, 0, Math.PI * 2);
      dctx.fill();
      dctx.beginPath();
      dctx.ellipse(s * 0.26, s * 0.22, s * 0.44, s * 0.09, -0.05, 0, Math.PI * 2);
      dctx.fill();
      dctx.restore();
    }

    function drawHumpback(c, t, a) {
      const s = c.scale * 64;
      const fluke = Math.sin(t * 0.0018 + c.phase) * 6;
      dctx.save();
      dctx.translate(c.x, c.y + Math.sin(t * 0.0011 + c.phase) * 10);
      if (c.dir < 0) dctx.scale(-1, 1);
      dctx.globalAlpha = a * 0.44;

      dctx.fillStyle = "#0e4d6c";
      dctx.beginPath();
      dctx.moveTo(s * 1.02, -s * 0.04);
      dctx.quadraticCurveTo(s * 0.55, -s * 0.26, -s * 0.15, -s * 0.24);
      dctx.lineTo(-s * 0.55, -s * 0.28);
      dctx.lineTo(-s * 1.08, -s * 0.06);
      dctx.lineTo(-s * 1.44, -s * 0.34 + fluke);
      dctx.lineTo(-s * 1.24, fluke * 0.3);
      dctx.lineTo(-s * 1.44, s * 0.34 + fluke);
      dctx.lineTo(-s * 1.08, s * 0.08);
      dctx.quadraticCurveTo(-s * 0.1, s * 0.34, s * 0.85, s * 0.2);
      dctx.closePath();
      dctx.fill();

      // Iconic extra-long sweeping white pectoral flipper!
      dctx.fillStyle = "rgba(224, 242, 254, 0.82)";
      dctx.beginPath();
      dctx.moveTo(s * 0.36, s * 0.16);
      dctx.quadraticCurveTo(-s * 0.1, s * 0.72, -s * 0.34, s * 0.68);
      dctx.quadraticCurveTo(-s * 0.06, s * 0.36, s * 0.16, s * 0.16);
      dctx.fill();
      dctx.restore();
    }

    function drawBeluga(c, t, a) {
      const s = c.scale * 38;
      const fluke = Math.sin(t * 0.0026 + c.phase) * 4;
      dctx.save();
      dctx.translate(c.x, c.y + Math.sin(t * 0.0014 + c.phase) * 8);
      if (c.dir < 0) dctx.scale(-1, 1);
      dctx.globalAlpha = a * 0.54;

      dctx.fillStyle = "#e2f5ff";
      dctx.beginPath();
      dctx.moveTo(s * 1.06, s * 0.06);
      dctx.quadraticCurveTo(s * 0.96, -s * 0.34, s * 0.45, -s * 0.3);
      dctx.quadraticCurveTo(-s * 0.2, -s * 0.28, -s * 1.0, -s * 0.06);
      dctx.lineTo(-s * 1.32, -s * 0.28 + fluke);
      dctx.lineTo(-s * 1.2, fluke * 0.25);
      dctx.lineTo(-s * 1.32, s * 0.28 + fluke);
      dctx.lineTo(-s * 1.0, s * 0.08);
      dctx.quadraticCurveTo(-s * 0.15, s * 0.3, s * 0.78, s * 0.24);
      dctx.closePath();
      dctx.fill();
      dctx.restore();
    }

    function drawNarwhal(c, t, a) {
      const s = c.scale * 40;
      const fluke = Math.sin(t * 0.0026 + c.phase) * 4;
      dctx.save();
      dctx.translate(c.x, c.y + Math.sin(t * 0.0014 + c.phase) * 8);
      if (c.dir < 0) dctx.scale(-1, 1);
      dctx.globalAlpha = a * 0.52;

      // Iconic long spiral ivory tusk!
      dctx.strokeStyle = "#fef3c7";
      dctx.lineWidth = 2.6;
      dctx.lineCap = "round";
      dctx.beginPath();
      dctx.moveTo(s * 0.88, -s * 0.02);
      dctx.lineTo(s * 1.88, -s * 0.08);
      dctx.stroke();

      dctx.fillStyle = "#94a3b8";
      dctx.beginPath();
      dctx.moveTo(s * 0.94, 0);
      dctx.quadraticCurveTo(s * 0.75, -s * 0.3, s * 0.25, -s * 0.28);
      dctx.quadraticCurveTo(-s * 0.4, -s * 0.22, -s * 1.0, -s * 0.06);
      dctx.lineTo(-s * 1.34, -s * 0.28 + fluke);
      dctx.lineTo(-s * 1.2, fluke * 0.25);
      dctx.lineTo(-s * 1.34, s * 0.28 + fluke);
      dctx.lineTo(-s * 1.0, s * 0.08);
      dctx.quadraticCurveTo(-s * 0.15, s * 0.28, s * 0.78, s * 0.2);
      dctx.closePath();
      dctx.fill();
      dctx.restore();
    }

    function drawOctopus(c, t, a) {
      const s = c.scale * 22;
      dctx.save();
      dctx.translate(c.x, c.y + Math.sin(t * 0.0016 + c.phase) * 10);
      dctx.globalAlpha = a * 0.54;

      // 8 undulating curling arms
      dctx.strokeStyle = "#fb7185";
      dctx.lineWidth = 3.2;
      dctx.lineCap = "round";
      for (let i = -3.5; i <= 3.5; i += 1) {
        dctx.beginPath();
        dctx.moveTo(i * s * 0.12, s * 0.15);
        dctx.bezierCurveTo(
          i * s * 0.26 + Math.sin(t * 0.004 + i) * 8,
          s * 0.72,
          i * s * 0.38 - Math.cos(t * 0.003 + i) * 10,
          s * 1.12,
          i * s * 0.44,
          s * 1.45
        );
        dctx.stroke();
      }
      // Bulbous mantle
      dctx.fillStyle = "#e11d48";
      dctx.beginPath();
      dctx.ellipse(0, -s * 0.28, s * 0.54, s * 0.62, -0.1, 0, Math.PI * 2);
      dctx.fill();
      dctx.fillStyle = "#fef08a";
      dctx.beginPath();
      dctx.arc(-s * 0.2, s * 0.06, 2.2, 0, Math.PI * 2);
      dctx.arc(s * 0.2, s * 0.06, 2.2, 0, Math.PI * 2);
      dctx.fill();
      dctx.restore();
    }

    function drawSquid(c, t, a) {
      const s = c.scale * 22;
      dctx.save();
      dctx.translate(c.x, c.y + Math.sin(t * 0.002 + c.phase) * 8);
      if (c.dir < 0) dctx.scale(-1, 1);
      dctx.globalAlpha = a * 0.52;

      dctx.strokeStyle = "rgba(249, 168, 212, 0.78)";
      dctx.lineWidth = 1.6;
      for (let i = -2; i <= 2; i++) {
        dctx.beginPath();
        dctx.moveTo(-s * 0.6, i * s * 0.09);
        dctx.quadraticCurveTo(-s * 1.2, i * s * 0.14 + Math.sin(t * 0.006 + i) * 5, -s * 1.65, i * s * 0.12);
        dctx.stroke();
      }
      // Sleek torpedo mantle & triangular tail fins
      dctx.fillStyle = "rgba(244, 114, 182, 0.62)";
      dctx.beginPath();
      dctx.moveTo(s * 1.12, 0);
      dctx.lineTo(s * 0.55, -s * 0.42);
      dctx.lineTo(s * 0.28, -s * 0.22);
      dctx.lineTo(-s * 0.65, -s * 0.18);
      dctx.lineTo(-s * 0.65, s * 0.18);
      dctx.lineTo(s * 0.28, s * 0.22);
      dctx.lineTo(s * 0.55, s * 0.42);
      dctx.closePath();
      dctx.fill();
      dctx.restore();
    }

    function drawCuttlefish(c, t, a) {
      const s = c.scale * 22;
      dctx.save();
      dctx.translate(c.x, c.y + Math.sin(t * 0.0018 + c.phase) * 7);
      if (c.dir < 0) dctx.scale(-1, 1);
      dctx.globalAlpha = a * 0.55;

      // Rippling skirt fin
      dctx.fillStyle = "rgba(94, 234, 212, 0.45)";
      dctx.beginPath();
      dctx.ellipse(0, 0, s * 0.85, s * 0.48, 0, 0, Math.PI * 2);
      dctx.fill();
      // Mantle with subtle zebra shimmer
      dctx.fillStyle = "#c084fc";
      dctx.beginPath();
      dctx.ellipse(0, 0, s * 0.68, s * 0.32, 0, 0, Math.PI * 2);
      dctx.fill();
      dctx.strokeStyle = "rgba(240, 249, 255, 0.65)";
      dctx.lineWidth = 1.6;
      [-0.36, -0.14, 0.08, 0.28].forEach((p) => {
        dctx.beginPath();
        dctx.moveTo(s * p, -s * 0.26);
        dctx.lineTo(s * (p - 0.05), s * 0.26);
        dctx.stroke();
      });
      dctx.restore();
    }

    function drawManatee(c, t, a) {
      const s = c.scale * 38;
      const pad = Math.sin(t * 0.0028 + c.phase) * 3.5;
      dctx.save();
      dctx.translate(c.x, c.y + Math.sin(t * 0.0012 + c.phase) * 5);
      if (c.dir < 0) dctx.scale(-1, 1);
      dctx.globalAlpha = a * 0.5;
      dctx.fillStyle = "#7b8c9a";
      // Characteristic rounded paddle tail
      dctx.beginPath();
      dctx.ellipse(-s * 1.15, pad * 0.4, s * 0.34, s * 0.24, 0, 0, Math.PI * 2);
      dctx.fill();
      // Round plump body
      dctx.beginPath();
      dctx.ellipse(-s * 0.08, 0, s * 0.92, s * 0.38, 0, 0, Math.PI * 2);
      dctx.fill();
      dctx.beginPath();
      dctx.ellipse(s * 0.78, s * 0.08, s * 0.28, s * 0.22, 0.2, 0, Math.PI * 2);
      dctx.fill();
      dctx.fillStyle = "#475569";
      dctx.beginPath();
      dctx.ellipse(s * 0.28, s * 0.26, s * 0.22, s * 0.11, 0.5, 0, Math.PI * 2);
      dctx.fill();
      dctx.restore();
    }

    function drawIrrawaddy(c, t, a) {
      const s = c.scale * 30;
      const arc = Math.sin(t * 0.0022 + c.phase);
      dctx.save();
      dctx.translate(c.x, c.y + arc * 10);
      if (c.dir < 0) dctx.scale(-1, 1);
      dctx.globalAlpha = a * 0.5;
      dctx.fillStyle = "#94a3b8";
      // Rounded beakless bulbous forehead!
      dctx.beginPath();
      dctx.moveTo(s * 1.0, s * 0.06);
      dctx.quadraticCurveTo(s * 0.95, -s * 0.34, s * 0.38, -s * 0.3);
      dctx.quadraticCurveTo(-s * 0.2, -s * 0.34, -s * 1.0, -s * 0.06);
      dctx.lineTo(-s * 1.32, -s * 0.26 + arc * 3);
      dctx.lineTo(-s * 1.2, 0);
      dctx.lineTo(-s * 1.32, s * 0.26 + arc * 3);
      dctx.lineTo(-s * 1.0, s * 0.08);
      dctx.quadraticCurveTo(-s * 0.2, s * 0.28, s * 0.78, s * 0.22);
      dctx.closePath();
      dctx.fill();
      dctx.restore();
    }

    function drawPorpoise(c, t, a) {
      const s = c.scale * 26;
      const arc = Math.sin(t * 0.003 + c.phase);
      dctx.save();
      dctx.translate(c.x, c.y + arc * 8);
      if (c.dir < 0) dctx.scale(-1, 1);
      dctx.globalAlpha = a * 0.48;
      dctx.fillStyle = "#64748b";
      // Compact body + short triangular dorsal fin
      dctx.beginPath();
      dctx.moveTo(s * 0.95, s * 0.04);
      dctx.quadraticCurveTo(s * 0.55, -s * 0.3, s * 0.05, -s * 0.26);
      dctx.lineTo(-s * 0.12, -s * 0.52);
      dctx.lineTo(-s * 0.26, -s * 0.22);
      dctx.lineTo(-s * 0.98, -s * 0.06);
      dctx.lineTo(-s * 1.26, -s * 0.24 + arc * 3);
      dctx.lineTo(-s * 1.16, 0);
      dctx.lineTo(-s * 1.26, s * 0.24 + arc * 3);
      dctx.lineTo(-s * 0.98, s * 0.08);
      dctx.quadraticCurveTo(-s * 0.2, s * 0.28, s * 0.78, s * 0.18);
      dctx.closePath();
      dctx.fill();
      dctx.restore();
    }

    function drawSeaLion(c, t, a) {
      const s = c.scale * 30;
      const glide = Math.sin(t * 0.003 + c.phase);
      dctx.save();
      dctx.translate(c.x, c.y + glide * 10);
      if (c.dir < 0) dctx.scale(-1, 1);
      dctx.globalAlpha = a * 0.52;
      dctx.fillStyle = "#785a46";
      dctx.beginPath();
      dctx.moveTo(s * 1.05, -s * 0.08);
      dctx.quadraticCurveTo(s * 0.85, -s * 0.28, s * 0.45, -s * 0.18);
      dctx.quadraticCurveTo(-s * 0.2, -s * 0.28, -s * 1.0, -s * 0.04);
      dctx.lineTo(-s * 1.28, -s * 0.16);
      dctx.lineTo(-s * 1.28, s * 0.18);
      dctx.lineTo(-s * 1.0, s * 0.1);
      dctx.quadraticCurveTo(-s * 0.1, s * 0.26, s * 0.76, s * 0.14);
      dctx.closePath();
      dctx.fill();
      // Sweeping front flippers
      dctx.beginPath();
      dctx.moveTo(s * 0.34, s * 0.12);
      dctx.quadraticCurveTo(s * 0.02, s * 0.56 + glide * 5, -s * 0.2, s * 0.48 + glide * 4);
      dctx.lineTo(s * 0.1, s * 0.12);
      dctx.fill();
      dctx.restore();
    }

    function drawMinke(c, t, a) {
      const s = c.scale * 50;
      const fluke = Math.sin(t * 0.0022 + c.phase) * 4;
      dctx.save();
      dctx.translate(c.x, c.y + Math.sin(t * 0.0014 + c.phase) * 8);
      if (c.dir < 0) dctx.scale(-1, 1);
      dctx.globalAlpha = a * 0.48;
      dctx.fillStyle = "#334155";
      dctx.beginPath();
      dctx.moveTo(s * 1.12, 0);
      dctx.quadraticCurveTo(s * 0.65, -s * 0.2, -s * 0.3, -s * 0.22);
      dctx.lineTo(-s * 0.46, -s * 0.38);
      dctx.lineTo(-s * 0.58, -s * 0.16);
      dctx.lineTo(-s * 1.08, -s * 0.06);
      dctx.lineTo(-s * 1.4, -s * 0.26 + fluke);
      dctx.lineTo(-s * 1.24, 0);
      dctx.lineTo(-s * 1.4, s * 0.26 + fluke);
      dctx.lineTo(-s * 1.08, s * 0.06);
      dctx.quadraticCurveTo(-s * 0.15, s * 0.26, s * 0.85, s * 0.16);
      dctx.closePath();
      dctx.fill();
      // White flipper band
      dctx.fillStyle = "#f1f5f9";
      dctx.beginPath();
      dctx.moveTo(s * 0.36, s * 0.12);
      dctx.lineTo(s * 0.06, s * 0.42);
      dctx.lineTo(-s * 0.02, s * 0.12);
      dctx.closePath();
      dctx.fill();
      dctx.restore();
    }

    function drawFinWhale(c, t, a) {
      const s = c.scale * 68;
      const fluke = Math.sin(t * 0.002 + c.phase) * 5;
      dctx.save();
      dctx.translate(c.x, c.y + Math.sin(t * 0.0012 + c.phase) * 9);
      if (c.dir < 0) dctx.scale(-1, 1);
      dctx.globalAlpha = a * 0.44;
      dctx.fillStyle = "#1e3a5f";
      dctx.beginPath();
      dctx.moveTo(s * 1.14, 0);
      dctx.quadraticCurveTo(s * 0.8, -s * 0.2, -s * 0.4, -s * 0.18);
      dctx.lineTo(-s * 0.56, -s * 0.34);
      dctx.lineTo(-s * 0.66, -s * 0.14);
      dctx.lineTo(-s * 1.12, -s * 0.05);
      dctx.lineTo(-s * 1.44, -s * 0.26 + fluke);
      dctx.lineTo(-s * 1.26, 0);
      dctx.lineTo(-s * 1.44, s * 0.26 + fluke);
      dctx.lineTo(-s * 1.12, s * 0.05);
      dctx.quadraticCurveTo(-s * 0.15, s * 0.24, s * 0.82, s * 0.16);
      dctx.closePath();
      dctx.fill();
      // Bright white lower-right jaw signature!
      dctx.fillStyle = "rgba(226, 232, 240, 0.72)";
      dctx.beginPath();
      dctx.moveTo(s * 1.14, 0);
      dctx.lineTo(s * 0.6, s * 0.15);
      dctx.lineTo(s * 0.64, s * 0.04);
      dctx.closePath();
      dctx.fill();
      dctx.restore();
    }

    function drawShrimp(c, t, a) {
      const s = c.scale * 12;
      dctx.save();
      dctx.translate(c.x, c.y + Math.sin(t * 0.005 + c.phase) * 4);
      if (c.dir < 0) dctx.scale(-1, 1);
      dctx.globalAlpha = a * 0.62;
      dctx.strokeStyle = "#fda4af";
      dctx.lineWidth = 1.1;
      dctx.beginPath();
      dctx.moveTo(s * 0.8, 0);
      dctx.quadraticCurveTo(s * 1.5, -s * 0.5, s * 2.0, -s * 0.25);
      dctx.stroke();
      dctx.fillStyle = "#fb7185";
      dctx.beginPath();
      dctx.ellipse(0, 0, s * 0.8, s * 0.28, -0.15, 0, Math.PI * 2);
      dctx.fill();
      dctx.restore();
    }

    function drawKrill(c, t, a) {
      const s = c.scale * 7;
      dctx.save();
      dctx.translate(c.x, c.y + Math.sin(t * 0.004 + c.phase) * 6);
      if (c.dir < 0) dctx.scale(-1, 1);
      const glow = 0.45 + 0.4 * Math.sin(t * 0.008 + c.phase);
      dctx.globalAlpha = a * glow;
      dctx.fillStyle = "#fbcfe8";
      dctx.beginPath();
      dctx.ellipse(0, 0, s, s * 0.3, 0, 0, Math.PI * 2);
      dctx.fill();
      dctx.fillStyle = "#5eead4";
      dctx.beginPath();
      dctx.arc(0, 0, 1.4, 0, Math.PI * 2);
      dctx.fill();
      dctx.restore();
    }

    function drawManta(c, t, a) {
      const s = c.scale * 44;
      const flap = Math.sin(t * 0.0022 + c.phase) * 0.25;
      dctx.save();
      dctx.translate(c.x, c.y + Math.sin(t * 0.0014 + c.phase) * 14);
      if (c.dir < 0) dctx.scale(-1, 1);
      dctx.globalAlpha = a * 0.42;

      // Tail whip
      dctx.strokeStyle = "#7dd3fc";
      dctx.lineWidth = 1.6;
      dctx.beginPath();
      dctx.moveTo(-s * 0.55, 0);
      dctx.quadraticCurveTo(-s * 1.1, Math.sin(t * 0.003) * 10, -s * 1.55, Math.sin(t * 0.002) * 14);
      dctx.stroke();

      // Sweeping wing-like pectoral fins
      const grad = dctx.createLinearGradient(0, -s, 0, s);
      grad.addColorStop(0, "#7dd3fc");
      grad.addColorStop(0.5, "#0e7490");
      grad.addColorStop(1, "#5eead4");
      dctx.fillStyle = grad;
      dctx.beginPath();
      dctx.moveTo(s * 0.55, 0);
      dctx.quadraticCurveTo(s * 0.1, -s * (0.72 + flap * 0.5), -s * 0.18, -s * (1.02 + flap * 0.45));
      dctx.quadraticCurveTo(-s * 0.28, -s * 0.3, -s * 0.62, 0);
      dctx.quadraticCurveTo(-s * 0.28, s * 0.3, -s * 0.18, s * (1.02 - flap * 0.45));
      dctx.quadraticCurveTo(s * 0.1, s * (0.72 - flap * 0.5), s * 0.55, 0);
      dctx.closePath();
      dctx.fill();

      // Cephalic lobes
      dctx.beginPath();
      dctx.moveTo(s * 0.5, -s * 0.14);
      dctx.lineTo(s * 0.78, -s * 0.22);
      dctx.lineTo(s * 0.54, -s * 0.04);
      dctx.moveTo(s * 0.5, s * 0.14);
      dctx.lineTo(s * 0.78, s * 0.22);
      dctx.lineTo(s * 0.54, s * 0.04);
      dctx.fill();
      dctx.restore();
    }

    function drawMoorishIdol(c, t, a) {
      const s = c.scale * 22;
      dctx.save();
      dctx.translate(c.x, c.y + Math.sin(t * 0.002 + c.phase) * 7);
      if (c.dir < 0) dctx.scale(-1, 1);
      dctx.globalAlpha = a * 0.68;

      // Iconic trailing dorsal streamer
      dctx.strokeStyle = "#f8fafc";
      dctx.lineWidth = 2;
      dctx.beginPath();
      dctx.moveTo(s * 0.08, -s * 0.72);
      dctx.quadraticCurveTo(-s * 0.6, -s * 1.1, -s * 1.4, -s * 0.55 + Math.sin(t * 0.005 + c.phase) * 6);
      dctx.stroke();

      // Disc body
      dctx.fillStyle = "#f8fafc";
      dctx.beginPath();
      dctx.moveTo(s * 0.92, s * 0.08);
      dctx.quadraticCurveTo(s * 0.12, -s * 0.85, -s * 0.66, -s * 0.2);
      dctx.lineTo(-s * 0.66, s * 0.25);
      dctx.quadraticCurveTo(s * 0.12, s * 0.85, s * 0.92, s * 0.08);
      dctx.closePath();
      dctx.fill();

      // Yellow dorsal saddle + snout accent
      dctx.fillStyle = "#facc15";
      dctx.beginPath();
      dctx.ellipse(-s * 0.18, -s * 0.22, s * 0.34, s * 0.38, 0.2, 0, Math.PI * 2);
      dctx.fill();

      // Dramatic black vertical bands
      dctx.fillStyle = "#0f172a";
      dctx.fillRect(s * 0.05, -s * 0.62, s * 0.22, s * 1.24);
      dctx.fillRect(-s * 0.64, -s * 0.34, s * 0.24, s * 0.7);
      dctx.fillStyle = "#facc15";
      dctx.beginPath();
      dctx.arc(s * 0.68, s * 0.06, s * 0.07, 0, Math.PI * 2);
      dctx.fill();
      dctx.restore();
    }

    function drawMoonJelly(c, t, a) {
      const s = c.scale * 34;
      const pulse = Math.sin(t * 0.0026 + c.phase);
      const wScale = 1 + pulse * 0.12;
      const hScale = 1 - pulse * 0.1;
      dctx.save();
      dctx.translate(c.x, c.y + Math.sin(t * 0.001 + c.phase) * 18);
      dctx.globalAlpha = a * 0.56;

      // Trailing delicate tentacles
      dctx.strokeStyle = `rgba(${c.hue}, 0.5)`;
      dctx.lineWidth = 1.2;
      for (let i = -3; i <= 3; i++) {
        dctx.beginPath();
        const tx = i * (s * 0.2);
        dctx.moveTo(tx, 0);
        dctx.bezierCurveTo(
          tx + Math.sin(t * 0.003 + i) * 10,
          s * 0.7,
          tx - Math.cos(t * 0.0025 + i) * 12,
          s * 1.2,
          tx + Math.sin(t * 0.002 + i) * 8,
          s * 1.75
        );
        dctx.stroke();
      }

      // Translucent pulsing bell
      dctx.scale(wScale, hScale);
      const grad = dctx.createRadialGradient(0, -s * 0.35, s * 0.1, 0, 0, s);
      grad.addColorStop(0, `rgba(255, 255, 255, 0.72)`);
      grad.addColorStop(0.55, `rgba(${c.hue}, 0.38)`);
      grad.addColorStop(1, `rgba(${c.hue}, 0.08)`);
      dctx.fillStyle = grad;
      dctx.beginPath();
      dctx.arc(0, 0, s * 0.85, Math.PI, 0);
      dctx.quadraticCurveTo(0, s * 0.16, -s * 0.85, 0);
      dctx.closePath();
      dctx.fill();
      dctx.strokeStyle = `rgba(${c.hue}, 0.75)`;
      dctx.lineWidth = 1.3;
      dctx.stroke();

      // Characteristic cloverleaf gonads of Aurelia aurita
      dctx.strokeStyle = "rgba(244, 114, 182, 0.55)";
      dctx.lineWidth = 1.6;
      [-0.22, 0.22].forEach((ox) => {
        dctx.beginPath();
        dctx.arc(s * ox, -s * 0.26, s * 0.14, 0, Math.PI * 2);
        dctx.stroke();
      });
      dctx.restore();
    }

    function drawLionfish(c, t, a) {
      const s = c.scale * 24;
      dctx.save();
      dctx.translate(c.x, c.y + Math.sin(t * 0.0018 + c.phase) * 7);
      if (c.dir < 0) dctx.scale(-1, 1);
      dctx.globalAlpha = a * 0.58;

      // Fanning spiny dorsal & pectoral rays
      dctx.strokeStyle = "rgba(254, 215, 170, 0.85)";
      dctx.lineWidth = 1.8;
      for (let i = -5; i <= 5; i++) {
        const ang = -Math.PI * 0.5 + i * 0.17;
        dctx.beginPath();
        dctx.moveTo(0, -s * 0.1);
        dctx.lineTo(Math.cos(ang) * s * 1.18, Math.sin(ang) * s * 1.18);
        dctx.stroke();
      }
      for (let i = 0; i < 6; i++) {
        const ang = Math.PI * 0.65 + i * 0.16;
        dctx.beginPath();
        dctx.moveTo(s * 0.12, s * 0.12);
        dctx.lineTo(Math.cos(ang) * s * 0.95, Math.sin(ang) * s * 0.95);
        dctx.stroke();
      }

      // Striped body
      dctx.fillStyle = "#9a3412";
      dctx.beginPath();
      dctx.ellipse(0, 0, s * 0.68, s * 0.34, 0, 0, Math.PI * 2);
      dctx.fill();
      dctx.strokeStyle = "#fff7ed";
      dctx.lineWidth = 2.6;
      [-0.36, -0.1, 0.16, 0.38].forEach((pos) => {
        dctx.beginPath();
        dctx.moveTo(s * pos, -s * 0.28);
        dctx.lineTo(s * pos, s * 0.28);
        dctx.stroke();
      });
      dctx.restore();
    }

    function drawCombJelly(c, t, a) {
      const s = c.scale * 24;
      dctx.save();
      dctx.translate(c.x, c.y + Math.sin(t * 0.0012 + c.phase) * 14);
      dctx.globalAlpha = a * 0.62;

      const grad = dctx.createRadialGradient(0, 0, s * 0.1, 0, 0, s * 1.1);
      grad.addColorStop(0, "rgba(153, 246, 228, 0.55)");
      grad.addColorStop(0.6, "rgba(56, 189, 248, 0.25)");
      grad.addColorStop(1, "rgba(45, 212, 191, 0)");
      dctx.fillStyle = grad;
      dctx.beginPath();
      dctx.ellipse(0, 0, s * 0.72, s * 1.0, 0, 0, Math.PI * 2);
      dctx.fill();

      // Bioluminescent shimmering comb rows
      [-0.4, -0.18, 0, 0.18, 0.4].forEach((row, idx) => {
        const pulse = 0.5 + 0.5 * Math.sin(t * 0.006 + idx * 0.9 + c.phase);
        dctx.strokeStyle = idx % 2 === 0
          ? `rgba(46, 242, 226, ${0.4 + pulse * 0.55})`
          : `rgba(251, 191, 36, ${0.35 + pulse * 0.5})`;
        dctx.lineWidth = 1.6;
        dctx.beginPath();
        dctx.ellipse(0, 0, Math.abs(s * row) + 2, s * 0.94, 0, 0, Math.PI * 2);
        dctx.stroke();
      });
      dctx.restore();
    }

    function drawLanternfish(c, t, a) {
      const s = c.scale * 13;
      dctx.save();
      dctx.translate(c.x, c.y + Math.sin(t * 0.002 + c.phase) * 5);
      if (c.dir < 0) dctx.scale(-1, 1);
      dctx.globalAlpha = a * 0.65;

      dctx.fillStyle = "rgba(125, 211, 252, 0.45)";
      dctx.beginPath();
      dctx.ellipse(0, 0, s, s * 0.34, 0, 0, Math.PI * 2);
      dctx.fill();
      dctx.beginPath();
      dctx.moveTo(-s * 0.88, 0);
      dctx.lineTo(-s * 1.38, -s * 0.32);
      dctx.lineTo(-s * 1.38, s * 0.32);
      dctx.closePath();
      dctx.fill();

      // Glowing ventral photophores!
      const glow = 0.55 + 0.45 * Math.sin(t * 0.008 + c.phase);
      dctx.fillStyle = `rgba(94, 234, 212, ${glow})`;
      [-0.5, -0.2, 0.1, 0.4].forEach((px) => {
        dctx.beginPath();
        dctx.arc(s * px, s * 0.22, 1.5, 0, Math.PI * 2);
        dctx.fill();
      });
      dctx.restore();
    }

    function drawNautilus(c, t, a) {
      const s = c.scale * 26;
      dctx.save();
      dctx.translate(c.x, c.y + Math.sin(t * 0.0014 + c.phase) * 9);
      if (c.dir < 0) dctx.scale(-1, 1);
      dctx.globalAlpha = a * 0.55;

      // Delicate trailing tentacles
      dctx.strokeStyle = "rgba(253, 230, 138, 0.58)";
      dctx.lineWidth = 1.2;
      for (let i = -2; i <= 2; i++) {
        dctx.beginPath();
        dctx.moveTo(s * 0.55, s * (i * 0.11));
        dctx.quadraticCurveTo(s * 1.0, s * (i * 0.18) + Math.sin(t * 0.004 + i) * 4, s * 1.35, s * (i * 0.14));
        dctx.stroke();
      }

      // Logarithmic spiral shell
      const grad = dctx.createRadialGradient(-s * 0.1, -s * 0.1, s * 0.1, 0, 0, s * 0.78);
      grad.addColorStop(0, "#fef3c7");
      grad.addColorStop(0.65, "#f59e0b");
      grad.addColorStop(1, "#78350f");
      dctx.fillStyle = grad;
      dctx.beginPath();
      dctx.arc(0, 0, s * 0.74, 0, Math.PI * 2);
      dctx.fill();

      // Inner spiral chamber lines
      dctx.strokeStyle = "rgba(120, 53, 15, 0.55)";
      dctx.lineWidth = 1.2;
      dctx.beginPath();
      for (let ang = 0; ang < Math.PI * 4.2; ang += 0.25) {
        const rad = (ang / (Math.PI * 4.2)) * s * 0.68;
        const px = Math.cos(ang) * rad;
        const py = Math.sin(ang) * rad;
        if (ang === 0) dctx.moveTo(px, py);
        else dctx.lineTo(px, py);
      }
      dctx.stroke();
      dctx.restore();
    }

    resizeDepth();
    initCreatures();
    window.addEventListener("resize", () => {
      resizeDepth();
      initCreatures();
    });

    function animateDepthSpecies(t) {
      dctx.clearRect(0, 0, dw, dh);
      for (const c of creatures) {
        c.x += c.speed * c.dir;
        if (c.dir > 0 && c.x > dw + 140) c.x = -140;
        if (c.dir < 0 && c.x < -140) c.x = dw + 140;

        const a = zoneAlpha(currentDepthMeters, c.minD, c.maxD);
        if (a <= 0.01) continue;

        if (c.type === "dugong") drawDugong(c, t, a);
        else if (c.type === "manatee") drawManatee(c, t, a);
        else if (c.type === "dolphin" || c.type === "spinner") drawDolphin(c, t, a);
        else if (c.type === "irrawaddy") drawIrrawaddy(c, t, a);
        else if (c.type === "porpoise") drawPorpoise(c, t, a);
        else if (c.type === "sealion") drawSeaLion(c, t, a);
        else if (c.type === "orca") drawOrca(c, t, a);
        else if (c.type === "humpback") drawHumpback(c, t, a);
        else if (c.type === "minke") drawMinke(c, t, a);
        else if (c.type === "finwhale") drawFinWhale(c, t, a);
        else if (c.type === "beluga") drawBeluga(c, t, a);
        else if (c.type === "narwhal") drawNarwhal(c, t, a);
        else if (c.type === "octopus") drawOctopus(c, t, a);
        else if (c.type === "squid") drawSquid(c, t, a);
        else if (c.type === "cuttlefish") drawCuttlefish(c, t, a);
        else if (c.type === "shrimp") drawShrimp(c, t, a);
        else if (c.type === "krill") drawKrill(c, t, a);
        else if (c.type === "whaleshark") drawWhaleShark(c, t, a);
        else if (c.type === "moray") drawMoray(c, t, a);
        else if (c.type === "hammerhead") drawHammerhead(c, t, a);
        else if (c.type === "tigershark") drawTigerShark(c, t, a);
        else if (c.type === "greatwhite") drawGreatWhite(c, t, a);
        else if (c.type === "bluewhale") drawBlueWhale(c, t, a);
        else if (c.type === "spermwhale") drawSpermWhale(c, t, a);
        else if (c.type === "megalodon") drawMegalodon(c, t, a);
        else if (c.type === "manta") drawManta(c, t, a);
        else if (c.type === "moorish") drawMoorishIdol(c, t, a);
        else if (c.type === "jelly") drawMoonJelly(c, t, a);
        else if (c.type === "lionfish") drawLionfish(c, t, a);
        else if (c.type === "comb") drawCombJelly(c, t, a);
        else if (c.type === "lantern") drawLanternfish(c, t, a);
        else if (c.type === "nautilus") drawNautilus(c, t, a);
      }
      requestAnimationFrame(animateDepthSpecies);
    }

    requestAnimationFrame(animateDepthSpecies);
  }
})();
