/**
 * SEN DIAGNOSTICS - MULTI-PAGE 3D & CLINICAL ENGINE
 * Tailwind + Vanilla 3D integration
 * Functions:
 * - 3D Canvas Molecular Mesh (Home)
 * - Interactive Package Cards & Scrollable Checklist Mechanics (Packages & Home)
 * - Real-Time Test Search & Category Filter (Tests & Home)
 * - Interactive Booking Engine & Direct WhatsApp Dispatch
 * - 2026 List of Holidays Modal
 * - Mobile Navigation Drawer
 * - Toast Feedback Alerts
 */

document.addEventListener('DOMContentLoaded', () => {
  init3DCanvas();
  init3DTilt();
  initFlipCards();
  initTestDirectory();
  initBookingSystem();
  initHolidayModal();
  initAccordion();
  initMobileNav();
  initTimelineTree();
  initHeroTypewriter();
  initHeroVideo();
  initSenAIDoctorBot();
  initPatnaMapNetwork();
});

/* ==========================================================================
   1. Interactive 3D Canvas Molecular Simulation (Home Page Hero)
   ========================================================================== */
function init3DCanvas() {
  const container = document.getElementById('canvas3d-container');
  if (!container) return;

  const canvas = document.createElement('canvas');
  canvas.id = 'hero-3d-canvas';
  container.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  let width, height;
  let particles = [];
  const particleCount = 45;
  const connectionDistance = 140;

  const mouse = {
    x: null,
    y: null,
    radius: 160
  };

  window.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });

  window.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
  });

  function resize() {
    width = canvas.width = container.clientWidth;
    height = canvas.height = container.clientHeight;
    createParticles();
  }

  class BioNode {
    constructor() {
      this.reset();
    }

    reset() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.z = Math.random() * 200 + 50;
      this.vx = (Math.random() - 0.5) * 0.7;
      this.vy = (Math.random() - 0.5) * 0.7;
      this.radius = (Math.random() * 3 + 2) * (this.z / 150);
      
      // Clinical palette: Deep Navy, Cerulean Blue, Ice Sky, Verified Emerald
      const colors = ['#157CBF', '#38BDF8', '#102C58', '#0284C7'];
      this.color = colors[Math.floor(Math.random() * colors.length)];
      this.baseAlpha = Math.random() * 0.5 + 0.3;
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;

      if (this.x < 0 || this.x > width) this.vx *= -1;
      if (this.y < 0 || this.y > height) this.vy *= -1;

      if (mouse.x !== null && mouse.y !== null) {
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < mouse.radius) {
          const force = (mouse.radius - dist) / mouse.radius;
          this.x -= (dx / dist) * force * 3;
          this.y -= (dy / dist) * force * 3;
        }
      }
    }

    draw() {
      const alpha = this.baseAlpha * (this.z / 200);
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.globalAlpha = alpha;
      ctx.shadowBlur = 10;
      ctx.shadowColor = this.color;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
    }
  }

  function createParticles() {
    particles = [];
    for (let i = 0; i < particleCount; i++) {
      particles.push(new BioNode());
    }
  }

  function connectParticles() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < connectionDistance) {
          const alpha = (1 - dist / connectionDistance) * 0.22;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = '#0284C7';
          ctx.globalAlpha = alpha;
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
    }
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);
    connectParticles();
    particles.forEach(p => {
      p.update();
      p.draw();
    });
    requestAnimationFrame(animate);
  }

  window.addEventListener('resize', resize);
  resize();
  animate();
}

/* ==========================================================================
   2. 3D Perspective Tilt on Mouse Movement
   ========================================================================== */
function init3DTilt() {
  if (window.matchMedia && !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const tiltCards = document.querySelectorAll('[data-3d-tilt]');

  tiltCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = ((y - centerY) / centerY) * -8;
      const rotateY = ((x - centerX) / centerX) * 8;

      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
    });
  });
}

/* ==========================================================================
   3. Interactive Health Package Details Card & Scroll Slider Mechanics
   ========================================================================== */
function initFlipCards() {
  const flipCards = document.querySelectorAll('.flip-card-3d-wrap');
  if (!flipCards.length) return;

  flipCards.forEach(card => {
    const inner = card.querySelector('.flip-card-3d-inner');
    const backFace = card.querySelector('.flip-card-3d-back');
    const scrollArea = card.querySelector('.back-test-scroll-area');
    const backActionBar = card.querySelector('.back-action-bar');
    if (!inner) return;

    inner.style.transform = '';

    // Remove any legacy corner fold if present
    card.querySelectorAll('.flip-corner-fold').forEach(el => el.remove());

    // Build interactive bottom 2-way range slider bar for details checklist
    let sliderBar = null;
    if (backFace && scrollArea && backActionBar && !backFace.querySelector('.back-scroll-slider-bar')) {
      sliderBar = document.createElement('div');
      sliderBar.className = 'back-scroll-slider-bar';
      sliderBar.innerHTML = `
        <button type="button" class="back-scroll-step-btn"><i class="fas fa-angles-down"></i> More Tests</button>
        <input type="range" class="back-details-range-slider" min="0" max="100" value="0" aria-label="Scroll test details slider">
        <span class="back-scroll-pct">0%</span>
      `;
      backFace.insertBefore(sliderBar, backActionBar);

      const stepBtn = sliderBar.querySelector('.back-scroll-step-btn');
      const rangeInput = sliderBar.querySelector('.back-details-range-slider');
      const pctEl = sliderBar.querySelector('.back-scroll-pct');

      const syncSliderState = () => {
        const maxScroll = Math.max(0, scrollArea.scrollHeight - scrollArea.clientHeight);
        if (maxScroll <= 6) {
          sliderBar.style.display = 'none';
          return;
        }
        sliderBar.style.display = 'flex';
        const pct = Math.min(100, Math.max(0, Math.round((scrollArea.scrollTop / maxScroll) * 100)));
        if (rangeInput && document.activeElement !== rangeInput) {
          rangeInput.value = String(pct);
          rangeInput.style.background = `linear-gradient(90deg, #38BDF8 ${pct}%, rgba(255,255,255,0.2) ${pct}%)`;
        }
        if (pctEl) pctEl.textContent = `${pct}%`;
        if (stepBtn) {
          stepBtn.innerHTML = scrollArea.scrollTop >= maxScroll - 8
            ? '<i class="fas fa-angles-up"></i> Top'
            : '<i class="fas fa-angles-down"></i> More Tests';
        }
      };

      scrollArea.addEventListener('scroll', syncSliderState, { passive: true });
      if (rangeInput) {
        const handleScrub = () => {
          const maxScroll = Math.max(0, scrollArea.scrollHeight - scrollArea.clientHeight);
          const pct = Number(rangeInput.value) || 0;
          scrollArea.scrollTop = (pct / 100) * maxScroll;
          rangeInput.style.background = `linear-gradient(90deg, #38BDF8 ${pct}%, rgba(255,255,255,0.2) ${pct}%)`;
          if (pctEl) pctEl.textContent = `${pct}%`;
        };
        rangeInput.addEventListener('input', handleScrub);
        rangeInput.addEventListener('change', handleScrub);
        rangeInput.addEventListener('click', (e) => e.stopPropagation());
      }
      if (stepBtn) {
        stepBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const maxScroll = Math.max(0, scrollArea.scrollHeight - scrollArea.clientHeight);
          if (scrollArea.scrollTop >= maxScroll - 8) {
            scrollArea.scrollTo({ top: 0, behavior: 'smooth' });
          } else {
            scrollArea.scrollBy({ top: 150, behavior: 'smooth' });
          }
        });
      }
      card._syncScrollSlider = syncSliderState;
      setTimeout(syncSliderState, 60);
    }

    let settleTimer = null;
    let pointerDownPos = null;
    let scrollAtDown = 0;

    card.addEventListener('pointerdown', (e) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
      scrollAtDown = scrollArea ? scrollArea.scrollTop : 0;
    }, { passive: true });

    const openDetails = () => {
      if (settleTimer) clearTimeout(settleTimer);
      card.classList.remove('is-settled');
      card.classList.add('flipped');
      if (scrollArea) scrollArea.scrollTop = 0;
      if (card._syncScrollSlider) {
        setTimeout(card._syncScrollSlider, 80);
        setTimeout(card._syncScrollSlider, 640);
      }
      settleTimer = setTimeout(() => {
        if (card.classList.contains('flipped')) {
          card.classList.add('is-settled');
        }
      }, 620);
    };

    const closeDetails = () => {
      if (settleTimer) clearTimeout(settleTimer);
      if (card.classList.contains('is-settled')) {
        inner.style.transition = 'none';
        card.classList.remove('is-settled');
        void inner.offsetWidth;
        inner.style.transition = '';
      }
      card.classList.remove('flipped');
    };

    const toggleDetails = () => {
      if (card.classList.contains('flipped')) closeDetails();
      else openDetails();
    };

    // 1-tap flips to details, and another clean tap anywhere non-interactive flips smoothly back!
    card.addEventListener('click', (e) => {
      if (e.target.closest('button, a, input, label, .back-scroll-slider-bar')) return;

      // Ignore if the user dragged/swiped/scrolled or highlighted text instead of tapping
      if (pointerDownPos) {
        const dx = Math.abs(e.clientX - pointerDownPos.x);
        const dy = Math.abs(e.clientY - pointerDownPos.y);
        const dScroll = scrollArea ? Math.abs(scrollArea.scrollTop - scrollAtDown) : 0;
        if (dx > 8 || dy > 8 || dScroll > 4) return;
      }
      const sel = window.getSelection && window.getSelection();
      if (sel && sel.toString().length > 0) return;

      // Ignore clicks directly on the right-edge scrollbar gutter
      if (scrollArea && e.target === scrollArea) {
        const r = scrollArea.getBoundingClientRect();
        if (e.clientX >= r.right - 14) return;
      }

      toggleDetails();
    });

    const backTriggers = card.querySelectorAll('.btn-flip-back');
    backTriggers.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();
        closeDetails();
      });
    });

    const frontTriggers = card.querySelectorAll('.btn-trigger-flip, .flip-flop-indicator');
    frontTriggers.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();
        openDetails();
      });
    });

    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'region');
    card.setAttribute('aria-label', 'Health package card. Select View Full Tests to inspect included tests.');
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        if (e.target.closest('button, a, .back-test-scroll-area')) return;
        e.preventDefault();
        if (card.classList.contains('flipped')) closeDetails();
        else openDetails();
      }
    });
  });

  // Package Category Tabs
  const tabBtns = document.querySelectorAll('.tab-filter-package');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => {
        b.classList.remove('bg-[#F37021]', 'bg-[#157CBF]', 'bg-[#102C58]', 'text-white', 'border-[#F37021]', 'border-[#157CBF]', 'border-indigo-600', 'shadow-md');
        b.classList.add('bg-white', 'text-[#157CBF]', 'border', 'border-[#157CBF]', 'hover:bg-[#157CBF]', 'hover:text-white');
      });
      btn.classList.add('bg-[#157CBF]', 'text-white', 'border-[#157CBF]', 'shadow-md');
      btn.classList.remove('bg-white', 'text-[#157CBF]', 'text-gray-700', 'border-gray-300', 'hover:bg-[#157CBF]', 'hover:text-white');

      const filter = btn.getAttribute('data-filter');
      flipCards.forEach(card => {
        const cat = card.getAttribute('data-category');
        if (filter === 'all' || cat === filter) {
          card.style.display = 'block';
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'scale(1)';
          }, 50);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'scale(0.95)';
          setTimeout(() => {
            card.style.display = 'none';
          }, 250);
        }
      });
    });
  });
}

/* ==========================================================================
   4. Real-Time Diagnostic Test Search Engine
   ========================================================================== */
const testDatabase = [
  { name: 'Complete Blood Count (CBC) with Peripheral Smear', price: 350, sample: 'EDTA Whole Blood', time: 'Same Day', cat: 'hematology' },
  { name: 'Kidney Function Test (KFT / RFT - 7 Tests)', price: 900, sample: 'Serum (Fasting/Random)', time: 'Same Day', cat: 'biochemistry' },
  { name: 'Liver Function Test (LFT - 11 Tests)', price: 900, sample: 'Serum (Fasting)', time: 'Same Day', cat: 'biochemistry' },
  { name: 'LFT + KFT Combo Profile', price: 1530, sample: 'Serum', time: 'Same Day', cat: 'biochemistry' },
  { name: 'Lipid Profile (8 Essential Parameters)', price: 900, sample: 'Serum (10-12 hrs Fasting)', time: 'Same Day', cat: 'cardiac' },
  { name: 'HbA1c (Glycosylated Hemoglobin)', price: 500, sample: 'EDTA Blood (Random)', time: 'Same Day', cat: 'diabetes' },
  { name: 'Thyroid Profile Total (T3, T4, TSH)', price: 600, sample: 'Serum (Fasting)', time: 'Same Day', cat: 'biochemistry' },
  { name: 'Vitamin D (25-Hydroxy)', price: 1200, sample: 'Serum', time: 'Same Day', cat: 'biochemistry' },
  { name: 'Vitamin B12 (Cyanocobalamin)', price: 1000, sample: 'Serum', time: 'Same Day', cat: 'biochemistry' },
  { name: 'Serum Ferritin', price: 650, sample: 'Serum', time: 'Same Day', cat: 'hematology' },
  { name: 'HOMA-IR (Insulin Resistance Index)', price: 900, sample: 'Fasting Serum', time: 'Same Day', cat: 'diabetes' },
  { name: 'Blood Urea Nitrogen (BUN)', price: 150, sample: 'Serum', time: 'Same Day', cat: 'biochemistry' },
  { name: 'Serum Creatinine', price: 150, sample: 'Serum', time: 'Same Day', cat: 'biochemistry' },
  { name: 'Serum Uric Acid', price: 150, sample: 'Serum', time: 'Same Day', cat: 'biochemistry' },
  { name: 'Serum Electrolytes (Na+, K+, Cl-)', price: 450, sample: 'Serum', time: 'Same Day', cat: 'biochemistry' },
  { name: 'Beta Thalassemia HPLC (Hemoglobin Variant)', price: 1000, sample: 'EDTA Whole Blood', time: '48 Hours', cat: 'hematology' },
  { name: 'Cardiac High-Sensitivity CRP (hs-CRP)', price: 600, sample: 'Serum', time: 'Same Day', cat: 'cardiac' },
  { name: 'NT-proBNP (Heart Failure Marker)', price: 2500, sample: 'Serum/Plasma', time: 'Same Day', cat: 'cardiac' },
  { name: 'Troponin-I (High Sensitivity)', price: 1400, sample: 'Serum', time: 'Same Day', cat: 'cardiac' },
  { name: 'D-Dimer Quantitative Assay', price: 1200, sample: 'Citrate Plasma', time: 'Same Day', cat: 'hematology' },
  { name: 'Urine Albumin:Creatinine Ratio (ACR)', price: 550, sample: 'Spot Urine', time: 'Same Day', cat: 'routine' },
  { name: 'Urine Routine & Microscopic Examination', price: 150, sample: 'Clean Catch Urine', time: 'Same Day', cat: 'routine' },
  { name: 'Blood Glucose (Fasting or PP or Random)', price: 60, sample: 'Fluoride Plasma', time: 'Same Day', cat: 'diabetes' },
  { name: 'Total IgE (Allergy Screening Marker)', price: 800, sample: 'Serum', time: 'Same Day', cat: 'immunology' },
  { name: 'Rheumatoid Factor (RA Factor) Quantitative', price: 400, sample: 'Serum', time: 'Same Day', cat: 'immunology' },
  { name: 'Anti-Streptolysin O (ASO Titre)', price: 400, sample: 'Serum', time: 'Same Day', cat: 'immunology' },
  { name: 'Viral Markers Combo (HIV 1 & 2, HBsAg, HCV)', price: 1200, sample: 'Serum', time: 'Same Day', cat: 'immunology' },
  { name: 'Microbiological Automated Culture & Sensitivity', price: 800, sample: 'Urine/Pus/Sputum', time: '48-72 Hours', cat: 'routine' },
  { name: 'Serum Lipase / Amylase', price: 700, sample: 'Serum', time: 'Same Day', cat: 'biochemistry' },
  { name: 'Fluid Analysis (Pleural / Ascitic Fluid)', price: 750, sample: 'Aspirated Fluid', time: 'Same Day', cat: 'routine' }
];

const senExtraTestsCatalog = [
  { name: "Fluid/Urine Lipase", price: 700, type: "Lab Test", cat: "Clinical Pathology", sample: "Random", time: "Same Day" },
  { name: "Urine Urea", price: 350, type: "Lab Test", cat: "Clinical Pathology", sample: "Random", time: "Same Day" },
  { name: "Urine PO4", price: 500, type: "Lab Test", cat: "Clinical Pathology", sample: "Random", time: "Same Day" },
  { name: "Serum Chloride", price: 170, type: "Lab Test", cat: "Biochemistry", sample: "Random", time: "Same Day" },
  { name: "Fluid/Urine Sodium", price: 400, type: "Lab Test", cat: "Clinical Pathology", sample: "Random", time: "Same Day" },
  { name: "Fluid/Urine Potassium", price: 400, type: "Lab Test", cat: "Clinical Pathology", sample: "Random", time: "Same Day" },
  { name: "Fluid Chem+TLC", price: 600, type: "Lab Test", cat: "Clinical Pathology", sample: "Random", time: "Next Day" },
  { name: "Ascitic/Peritoneal Fluid Analysis", price: 750, type: "Lab Test", cat: "Clinical Pathology", sample: "Random", time: "Next Day" },
  { name: "Pleural/Chest Fluid Analysis", price: 1300, type: "Lab Test", cat: "Clinical Pathology", sample: "Random", time: "Next Day" },
  { name: "Sodium", price: 170, type: "Lab Test", cat: "Biochemistry", sample: "Random", time: "Same Day" },
  { name: "Lactose Dehydrogenase (LDH)", price: 550, type: "Lab Test", cat: "Laboratory Test", sample: "Random", time: "Same Day" },
  { name: "Serum Zinc", price: 300, type: "Lab Test", cat: "Laboratory Test", sample: "Random", time: "Same Day" },
  { name: "Bilirubin", price: 110, type: "Lab Test", cat: "Biochemistry", sample: "Random", time: "Same Day" },
  { name: "Glucose Oral Glucose Tolerance Test", price: 60, type: "Lab Test", cat: "Diabetes Care", sample: "After Glucose", time: "Same Day" },
  { name: "Fluid/Urine Calcium", price: 500, type: "Lab Test", cat: "Clinical Pathology", sample: "Random", time: "Same Day" },
  { name: "Fluid/Urine Uric Acid", price: 350, type: "Lab Test", cat: "Clinical Pathology", sample: "Random", time: "Same Day" },
  { name: "Urine Protein 24Hr", price: 400, type: "Lab Test", cat: "Clinical Pathology", sample: "After 24 hrs urine collection", time: "Same Day" },
  { name: "Fluid/Urine Creatinine", price: 300, type: "Lab Test", cat: "Clinical Pathology", sample: "Random", time: "Same Day" },
  { name: "Glucose PP (PPBS)", price: 60, type: "Lab Test", cat: "Diabetes Care", sample: "2 hrs after meal", time: "Same Day" },
  { name: "Fluid/Urine Albumin", price: 500, type: "Lab Test", cat: "Clinical Pathology", sample: "Random", time: "Same Day" },
  { name: "ASO Titre", price: 400, type: "Lab Test", cat: "Laboratory Test", sample: "Random", time: "Same Day" },
  { name: "ADA Fluid", price: 500, type: "Lab Test", cat: "Clinical Pathology", sample: "Random", time: "Same Day" },
  { name: "Bicarbonate CO2", price: 300, type: "Lab Test", cat: "Laboratory Test", sample: "Random", time: "Same Day" },
  { name: "Kidney Function Test (KFT)", price: 900, type: "Lab Test", cat: "Biochemistry", sample: "Random", time: "Same Day" },
  { name: "Urine Osmolality", price: 600, type: "Lab Test", cat: "Clinical Pathology", sample: "Random", time: "Same Day" },
  { name: "Ammonia", price: 600, type: "Lab Test", cat: "Laboratory Test", sample: "Random", time: "Same Day" },
  { name: "HOMA-IR", price: 900, type: "Lab Test", cat: "Diabetes Care", sample: "Fasting", time: "Same Day" },
  { name: "AST (GOT)", price: 110, type: "Lab Test", cat: "Biochemistry", sample: "Random", time: "Same Day" },
  { name: "Fluid/Urine Chloride", price: 400, type: "Lab Test", cat: "Clinical Pathology", sample: "Random", time: "Same Day" },
  { name: "Liver Function Test + Kidney Function Test", price: 1530, type: "Lab Test", cat: "Laboratory Test", sample: "Random", time: "Same Day" },
  { name: "Uric Acid", price: 150, type: "Lab Test", cat: "Biochemistry", sample: "Random", time: "Same Day" },
  { name: "RA Factor", price: 400, type: "Lab Test", cat: "Laboratory Test", sample: "Random", time: "Same Day" },
  { name: "Serum IgE", price: 800, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "Urine Protein SPOT", price: 150, type: "Lab Test", cat: "Clinical Pathology", sample: "Random", time: "Same Day" },
  { name: "ALT (GPT)", price: 110, type: "Lab Test", cat: "Biochemistry", sample: "Random", time: "Same Day" },
  { name: "ALP", price: 150, type: "Lab Test", cat: "Biochemistry", sample: "Random", time: "Same Day" },
  { name: "Triglyceride", price: 200, type: "Lab Test", cat: "Cardiac & Lipid", sample: "Fasting", time: "Same Day" },
  { name: "CSF Chem+TLC", price: 600, type: "Lab Test", cat: "Clinical Pathology", sample: "Random", time: "Same Day" },
  { name: "PO4", price: 350, type: "Lab Test", cat: "Laboratory Test", sample: "Random", time: "Same Day" },
  { name: "CPK", price: 600, type: "Lab Test", cat: "Cardiac & Lipid", sample: "Random", time: "Same Day" },
  { name: "Serum Iron", price: 600, type: "Lab Test", cat: "Hematology", sample: "Random", time: "Same Day" },
  { name: "CRP", price: 400, type: "Lab Test", cat: "Laboratory Test", sample: "Random", time: "Same Day" },
  { name: "Gamma-glutamyl transpeptidase", price: 700, type: "Lab Test", cat: "Biochemistry", sample: "Random", time: "Same Day" },
  { name: "Lipid Profile", price: 750, type: "Health Package", cat: "Diagnostic Profile", sample: "Fasting", time: "Same Day" },
  { name: "Calcium", price: 300, type: "Lab Test", cat: "Biochemistry", sample: "Random", time: "Same Day" },
  { name: "Lipase", price: 650, type: "Lab Test", cat: "Biochemistry", sample: "Random", time: "Same Day" },
  { name: "D-Dimer", price: 1000, type: "Lab Test", cat: "Hematology", sample: "Random", time: "Same Day" },
  { name: "Magnesium", price: 600, type: "Lab Test", cat: "Biochemistry", sample: "Random", time: "Same Day" },
  { name: "Potassium", price: 170, type: "Lab Test", cat: "Biochemistry", sample: "Random", time: "Same Day" },
  { name: "Cholesterol", price: 200, type: "Lab Test", cat: "Cardiac & Lipid", sample: "Fasting", time: "Same Day" },
  { name: "Serum Osmolality", price: 600, type: "Lab Test", cat: "Laboratory Test", sample: "Random", time: "Same Day" },
  { name: "Amylase", price: 550, type: "Lab Test", cat: "Biochemistry", sample: "Random", time: "Same Day" },
  { name: "Creatinine", price: 150, type: "Lab Test", cat: "Biochemistry", sample: "Random", time: "Same Day" },
  { name: "24 hr Urine Protein Creatinine Ratio", price: 550, type: "Lab Test", cat: "Clinical Pathology", sample: "Random", time: "Same Day" },
  { name: "Urine Protein Creatinine Ratio", price: 450, type: "Lab Test", cat: "Clinical Pathology", sample: "Random", time: "Same Day" },
  { name: "Cholesterol Triglyceride HDL-Cholesterol", price: 650, type: "Lab Test", cat: "Cardiac & Lipid", sample: "Fasting", time: "Same Day" },
  { name: "Full LFT+KFT", price: 1850, type: "Lab Test", cat: "Biochemistry", sample: "Random", time: "Same Day" },
  { name: "Complete LFT + GGT", price: 1000, type: "Lab Test", cat: "Biochemistry", sample: "Random", time: "Same Day" },
  { name: "Cardiac HS-CRP", price: 500, type: "Lab Test", cat: "Cardiac & Lipid", sample: "Random", time: "Same Day" },
  { name: "Protein", price: 150, type: "Lab Test", cat: "Biochemistry", sample: "Random", time: "Same Day" },
  { name: "Oral Glucose Challenge Test", price: 500, type: "Lab Test", cat: "Diabetes Care", sample: "Please ask while billing", time: "Same Day" },
  { name: "Glucose Random (RBS)", price: 60, type: "Lab Test", cat: "Diabetes Care", sample: "Random", time: "Same Day" },
  { name: "ADA Blood", price: 500, type: "Lab Test", cat: "Laboratory Test", sample: "Random", time: "Same Day" },
  { name: "Glucose Fasting (FBS)", price: 60, type: "Lab Test", cat: "Diabetes Care", sample: "Fasting 8-10 hrs", time: "Same Day" },
  { name: "Seminal Fluid", price: 400, type: "Lab Test", cat: "Clinical Pathology", sample: "Random", time: "Same Day" },
  { name: "Stool R/E", price: 150, type: "Lab Test", cat: "Clinical Pathology", sample: "Random", time: "Same Day" },
  { name: "Semen Fructose", price: 150, type: "Lab Test", cat: "Clinical Pathology", sample: "Random", time: "Same Day" },
  { name: "Sperm Agglutination", price: 200, type: "Lab Test", cat: "Clinical Pathology", sample: "Random", time: "Same Day" },
  { name: "Fluid/Urine Amylase", price: 600, type: "Lab Test", cat: "Clinical Pathology", sample: "Random", time: "Same Day" },
  { name: "Fluid/Urine LDH", price: 600, type: "Lab Test", cat: "Clinical Pathology", sample: "Random", time: "Same Day" },
  { name: "B.J.Protein", price: 200, type: "Lab Test", cat: "Biochemistry", sample: "Random", time: "Same Day" },
  { name: "APTT", price: 350, type: "Lab Test", cat: "Hematology", sample: "Random", time: "Same Day" },
  { name: "ABO+Rh Type (Blood Grouping)", price: 70, type: "Lab Test", cat: "Hematology", sample: "Random", time: "Same Day" },
  { name: "Hemoglobin", price: 70, type: "Lab Test", cat: "Hematology", sample: "Random", time: "Same Day" },
  { name: "Filaria-Smear", price: 200, type: "Lab Test", cat: "Microbiology", sample: "Random", time: "Same Day" },
  { name: "Rapid Plasma Reagin (RPR for Syphillis)", price: 200, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "Indirect Coomb Test (Indirect AHG)", price: 300, type: "Lab Test", cat: "Hematology", sample: "Random", time: "Same Day" },
  { name: "Lupus Anticoagulant", price: 1500, type: "Lab Test", cat: "Hematology", sample: "Random", time: "Same Day" },
  { name: "Reticulocyte", price: 300, type: "Lab Test", cat: "Hematology", sample: "Random", time: "Same Day" },
  { name: "Prothrombin Time (PT/INR)", price: 350, type: "Lab Test", cat: "Hematology", sample: "Random", time: "Same Day" },
  { name: "Hemoglobin, Total and Differential Leukocyte Count", price: 200, type: "Lab Test", cat: "Hematology", sample: "Random", time: "Same Day" },
  { name: "Malaria-Smear", price: 150, type: "Lab Test", cat: "Microbiology", sample: "Random", time: "Same Day" },
  { name: "Total Leukocyte Count", price: 70, type: "Lab Test", cat: "Hematology", sample: "Random", time: "Same Day" },
  { name: "VDRL for Syphillis", price: 200, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "HbA1c (HPLC)", price: 450, type: "Lab Test", cat: "Diabetes Care", sample: "Random", time: "Same Day" },
  { name: "Erythrocyte Sedimentation Rate (ESR)", price: 120, type: "Lab Test", cat: "Hematology", sample: "Random", time: "Same Day" },
  { name: "Direct Coomb Test (AHG)", price: 300, type: "Lab Test", cat: "Hematology", sample: "Random", time: "Same Day" },
  { name: "BT/CT", price: 50, type: "Lab Test", cat: "Hematology", sample: "Random", time: "Same Day" },
  { name: "Platelet Profile", price: 250, type: "Health Package", cat: "Diagnostic Profile", sample: "Random", time: "Same Day" },
  { name: "TLC Protein Electrophoresis", price: 1000, type: "Lab Test", cat: "Biochemistry", sample: "Random", time: "Same Day" },
  { name: "G6PD", price: 450, type: "Lab Test", cat: "Hematology", sample: "Random", time: "Same Day" },
  { name: "WIDAL", price: 200, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "Basic Anemia Profile", price: 1600, type: "Health Package", cat: "Diagnostic Profile", sample: "Random", time: "Same Day" },
  { name: "Beta Thalassemia + Complete Blood Count", price: 750, type: "Lab Test", cat: "Hematology", sample: "Random", time: "2 Days" },
  { name: "Beta Thalassemia Profile (CBC+Thal+Iron)", price: 1500, type: "Health Package", cat: "Diagnostic Profile", sample: "Random", time: "2 Days" },
  { name: "Complete Blood Count + Peripheral Smear", price: 350, type: "Lab Test", cat: "Hematology", sample: "Random", time: "Same Day" },
  { name: "Complete Blood Count + Peripheral Smear + Reticulocyte Count", price: 450, type: "Lab Test", cat: "Hematology", sample: "Random", time: "Same Day" },
  { name: "Basic Bleeding Profile", price: 1000, type: "Health Package", cat: "Diagnostic Profile", sample: "Random", time: "Same Day" },
  { name: "CA 125", price: 800, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "Cortisol (evening sample)", price: 600, type: "Lab Test", cat: "Immunology & Serology", sample: "As per Doctor's Instructions", time: "Same Day" },
  { name: "Anti Nuclear Antibody (ANA)", price: 650, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Next Day" },
  { name: "Carcinoembryonic Antigen (CEA)", price: 800, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "Anti HCV", price: 450, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "Human papillomavirus PCR", price: 2500, type: "Lab Test", cat: "Molecular Diagnostics", sample: "Random", time: "Same Day" },
  { name: "Cortisol (morning sample)", price: 600, type: "Lab Test", cat: "Immunology & Serology", sample: "As per doctor's instruction", time: "Same Day" },
  { name: "HCG URINE", price: 650, type: "Lab Test", cat: "Clinical Pathology", sample: "Random", time: "Same Day" },
  { name: "Anti Hepatitis A virus antibody", price: 450, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "CK-MB", price: 600, type: "Lab Test", cat: "Cardiac & Lipid", sample: "Random", time: "Same Day" },
  { name: "Paratharmone", price: 1200, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "HCG SERUM", price: 650, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "Anticardiolipin Antibodies", price: 1500, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Next Day" },
  { name: "HBsAg Hi-Sens", price: 350, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "Free-T3", price: 250, type: "Lab Test", cat: "Immunology & Serology", sample: "As per doctor's instruction", time: "Same Day" },
  { name: "HBe-Ag", price: 500, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "HBc-IgM", price: 500, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "Dengue Ag+Ab", price: 1500, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "Leishmania Rapid Test", price: 400, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "Insulin Post Prandial", price: 550, type: "Lab Test", cat: "Immunology & Serology", sample: "2 hrs post meal", time: "Same Day" },
  { name: "Mycobacterium tuberculosis PCR", price: 2500, type: "Lab Test", cat: "Molecular Diagnostics", sample: "Random", time: "Next Day" },
  { name: "Anti-Thyroid Peroxidase (TPO)", price: 500, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "TSH Receptor Antibody (TRAB)", price: 4000, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "48 hrs" },
  { name: "Anti HBs", price: 600, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "Malaria Rapid Card", price: 400, type: "Lab Test", cat: "Microbiology", sample: "Random", time: "Same Day" },
  { name: "COVID Antibody IgG", price: 1200, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "DHEA-SO4", price: 800, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "Pregnancy (POC)", price: 100, type: "Lab Test", cat: "Clinical Pathology", sample: "Random", time: "Same Day" },
  { name: "Typhoid IgM/IgG", price: 500, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "Treponema Pallidum Hemagglutination Assay (TPHA)", price: 500, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "Troponin I", price: 700, type: "Lab Test", cat: "Cardiac & Lipid", sample: "Random", time: "Same Day" },
  { name: "Cytomegalovirus (CMV) IgG+M", price: 550, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "H1N1 RT-PCR", price: 2500, type: "Lab Test", cat: "Molecular Diagnostics", sample: "Random", time: "Same Day" },
  { name: "Swine Flu Panel (H1N1/H3N2 RTPCR)", price: 3000, type: "Health Package", cat: "Diagnostic Profile", sample: "Random", time: "Same Day" },
  { name: "Toxoplasma IgG+M", price: 550, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "HBc-Total", price: 500, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "Anti Beta 2 Glycoprotein", price: 2000, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Next Day" },
  { name: "Free-T4", price: 250, type: "Lab Test", cat: "Immunology & Serology", sample: "As per doctor's instructions", time: "Same Day" },
  { name: "Chikungunya IgM", price: 1500, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "Follicle Stimulating Hormone (FSH)", price: 450, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "Western Blot for HIV", price: 2500, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "C3 C4", price: 1500, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "Leutenizing Hormone (LH)", price: 450, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "Vitamin D3", price: 1200, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "Hepatitis B Viral Load", price: 4000, type: "Lab Test", cat: "Molecular Diagnostics", sample: "Random", time: "Next Day" },
  { name: "Rubella IgG+M", price: 550, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "Anti-Thyroglobulin", price: 500, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "Herpes Simplex Virus IgG+M", price: 550, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "Insulin Fasting", price: 550, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "Estradiol (E2)", price: 700, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "Inhibin", price: 1000, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "Anti HBe", price: 500, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "Anti ds-DNA", price: 650, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Next Day" },
  { name: "Anti Cyclic Citrullinated Peptide Antibody (Anti-CCP)", price: 1000, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "Anti Mullerian Hormone (AMH)", price: 2000, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "HS-TSH", price: 250, type: "Lab Test", cat: "Immunology & Serology", sample: "As per doctor's instructions", time: "Same Day" },
  { name: "CA 15-3", price: 1000, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "Homocystein", price: 1000, type: "Lab Test", cat: "Cardiac & Lipid", sample: "Random", time: "Same Day" },
  { name: "Alpha feto protein", price: 800, type: "Lab Test", cat: "Biochemistry", sample: "Random", time: "Same Day" },
  { name: "PSA Total + Free", price: 1000, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "HIV 4th Gen", price: 500, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "Hepatitis E Virus", price: 450, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "Hepatitis C Viral Load", price: 4000, type: "Lab Test", cat: "Molecular Diagnostics", sample: "Random", time: "Same Day" },
  { name: "Testosterone", price: 700, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "Interleukin 6", price: 2500, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "HLA-B27", price: 2500, type: "Lab Test", cat: "Molecular Diagnostics", sample: "Random", time: "Next Day" },
  { name: "C-Peptide", price: 900, type: "Lab Test", cat: "Diabetes Care", sample: "Random", time: "Same Day" },
  { name: "PSA Total", price: 800, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "CA 19-9", price: 1000, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "TORCH", price: 2200, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "Procalcitonin", price: 1000, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "Growth Hormone", price: 800, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "Ferritin", price: 600, type: "Lab Test", cat: "Hematology", sample: "Random", time: "Same Day" },
  { name: "Prolactin", price: 450, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "Unconjugated Estriol uE3", price: 700, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "HIV 1 & 2 Viral Load", price: 3500, type: "Lab Test", cat: "Molecular Diagnostics", sample: "Random", time: "Next Day" },
  { name: "Folate", price: 600, type: "Lab Test", cat: "Hematology", sample: "Random", time: "Same Day" },
  { name: "Progesterone", price: 700, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "Dual Marker", price: 2200, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Next Day" },
  { name: "Marker Hepatitis B", price: 2600, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "Quadruple Marker", price: 2300, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Next Day" },
  { name: "Polycystic Ovarian Syndrome (PCOS/PCOD) Panel", price: 3500, type: "Health Package", cat: "Diagnostic Profile", sample: "Random", time: "Same Day" },
  { name: "NT pro-BNP", price: 2500, type: "Lab Test", cat: "Cardiac & Lipid", sample: "Random", time: "Same Day" },
  { name: "APLA Screen", price: 4500, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Next Day" },
  { name: "Vitamin B12", price: 600, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "H. pylori Stool Antigen Test", price: 1000, type: "Lab Test", cat: "Clinical Pathology", sample: "Random", time: "Same Day" },
  { name: "Acid Fast Bacilli (AFB) Routine Microscopic Examination", price: 350, type: "Lab Test", cat: "Microbiology", sample: "Random", time: "Next Day" },
  { name: "Fungus Microscopy (KOH)", price: 250, type: "Lab Test", cat: "Microbiology", sample: "Random", time: "Next Day" },
  { name: "Mantoux Test (PPD 5TU)", price: 50, type: "Lab Test", cat: "Microbiology", sample: "Random", time: "3 Days" },
  { name: "Gram Stain", price: 250, type: "Lab Test", cat: "Microbiology", sample: "Random", time: "Next Day" },
  { name: "Aerobic/Anaerobic Blood C/S (3 Samples)", price: 2700, type: "Lab Test", cat: "Microbiology", sample: "Random", time: "5 Days" },
  { name: "Aerobic Blood C/S", price: 900, type: "Lab Test", cat: "Microbiology", sample: "Random", time: "5 Days" },
  { name: "Anaerobic Blood C/S", price: 1200, type: "Lab Test", cat: "Microbiology", sample: "Random", time: "5 Days" },
  { name: "Fungus Culture AST", price: 700, type: "Lab Test", cat: "Microbiology", sample: "Random", time: "2-3 Days" },
  { name: "Lipoprotein a - Lp(a)", price: 800, type: "Lab Test", cat: "Cardiac & Lipid", sample: "12 hrs Fasting", time: "Same Day" },
  { name: "Apolipoprotein A1 & B (Apo A1 & B)", price: 1000, type: "Lab Test", cat: "Cardiac & Lipid", sample: "12 hrs Fasting", time: "Same Day" },
  { name: "Serum ACE (Angiotensin Converting Enzyme)", price: 1500, type: "Lab Test", cat: "Biochemistry", sample: "12 hrs Fasting", time: "Same Day" },
  { name: "Stool C/S", price: 650, type: "Lab Test", cat: "Microbiology", sample: "Random", time: "2 Days" },
  { name: "Pyogenic C/S", price: 650, type: "Lab Test", cat: "Microbiology", sample: "Random", time: "2-3 Days" },
  { name: "Throat Swab", price: 650, type: "Lab Test", cat: "Microbiology", sample: "Random", time: "2-3 Days" },
  { name: "Urine C/S", price: 550, type: "Lab Test", cat: "Microbiology", sample: "Random", time: "2 Days" },
  { name: "Mantoux Test (PPD 10TU)", price: 50, type: "Lab Test", cat: "Microbiology", sample: "Random", time: "3 Days" },
  { name: "H. pylori Antibody Test", price: 1000, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "Fine Needle Aspiration Cytology (Large)", price: 1500, type: "Lab Test", cat: "Cytopathology", sample: "Random", time: "2 Days" },
  { name: "Fine Needle Aspiration Cytology (Multiple Sites)", price: 2000, type: "Lab Test", cat: "Cytopathology", sample: "Random", time: "2 Days" },
  { name: "Tissue (S 1) Multiple", price: 1600, type: "Lab Test", cat: "Histopathology", sample: "Random", time: "7 Days" },
  { name: "Opinion-SLIDE", price: 1000, type: "Lab Test", cat: "Histopathology", sample: "Random", time: "3 Days" },
  { name: "Opinion-BLOCK", price: 1000, type: "Lab Test", cat: "Histopathology", sample: "Random", time: "5 Days" },
  { name: "Malignant Cell Cytology", price: 1000, type: "Lab Test", cat: "Cytopathology", sample: "Random", time: "2 Days" },
  { name: "Tissue (L 3-4)", price: 2200, type: "Lab Test", cat: "Histopathology", sample: "Random", time: "10 Days" },
  { name: "Vaginal Smear (PAP Smear) Cytology", price: 1000, type: "Lab Test", cat: "Cytopathology", sample: "Random", time: "2 Days" },
  { name: "Smear Examination", price: 500, type: "Lab Test", cat: "Cytopathology", sample: "Random", time: "2 Days" },
  { name: "Hysterectomy for Histopathological Examination", price: 3000, type: "Lab Test", cat: "Histopathology", sample: "Random", time: "10 Days" },
  { name: "Tissue BONE", price: 1500, type: "Lab Test", cat: "Histopathology", sample: "Random", time: "12 Days" },
  { name: "Tissue (S 1)", price: 1000, type: "Lab Test", cat: "Histopathology", sample: "Random", time: "10 Days" },
  { name: "Tissue (M 2)", price: 1800, type: "Lab Test", cat: "Histopathology", sample: "Random", time: "10 Days" },
  { name: "FNAC", price: 0, type: "Lab Test", cat: "Cytopathology", sample: "Random", time: "2 Days" },
  { name: "Dengue Screen", price: 1200, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "Chikungunya RT PCR", price: 2500, type: "Lab Test", cat: "Molecular Diagnostics", sample: "Random", time: "Same Day" },
  { name: "Dengue RT PCR", price: 3500, type: "Lab Test", cat: "Molecular Diagnostics", sample: "Random", time: "Same Day" },
  { name: "Chikungunya IgG/IgM", price: 1500, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "Basic LFT+KFT", price: 1530, type: "Lab Test", cat: "Biochemistry", sample: "Random", time: "Same Day" },
  { name: "Basic LFT", price: 630, type: "Lab Test", cat: "Biochemistry", sample: "Random", time: "Same Day" },
  { name: "Filaria Antigen", price: 1000, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "Filaria Antibodies", price: 1250, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "RFT Advanced", price: 1450, type: "Lab Test", cat: "Biochemistry", sample: "Random", time: "Same Day" },
  { name: "Basic LFT + RFT Advanced", price: 1800, type: "Lab Test", cat: "Biochemistry", sample: "Random", time: "Same Day" },
  { name: "Advanced Liver + Kidney Profile", price: 2300, type: "Health Package", cat: "Diagnostic Profile", sample: "Random", time: "Same Day" },
  { name: "Cystatin C", price: 1350, type: "Lab Test", cat: "Biochemistry", sample: "Random", time: "Same Day" },
  { name: "Scrub Typhus", price: 900, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Same Day" },
  { name: "Aspergillus IgE", price: 1300, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Next Day" },
  { name: "Aspergillus IgG", price: 1300, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Next Day" },
  { name: "ABPA Panel", price: 3000, type: "Health Package", cat: "Diagnostic Profile", sample: "Random", time: "Next Day" },
  { name: "Twin Pregnancy Dual Marker", price: 3300, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Next Day" },
  { name: "Allergy Profile (Food)", price: 4500, type: "Health Package", cat: "Diagnostic Profile", sample: "Random", time: "48 hrs" },
  { name: "Allergy Profile (Air)", price: 4500, type: "Health Package", cat: "Diagnostic Profile", sample: "Random", time: "48 hrs" },
  { name: "Allergy Profile (Food+Air)", price: 8000, type: "Health Package", cat: "Diagnostic Profile", sample: "Random", time: "48 hrs" },
  { name: "Pediatric Allergy Profile", price: 8000, type: "Health Package", cat: "Diagnostic Profile", sample: "Random", time: "48 hrs" },
  { name: "Atopy Profile", price: 7500, type: "Health Package", cat: "Diagnostic Profile", sample: "Random", time: "48 hrs" },
  { name: "ANA Profile", price: 4500, type: "Health Package", cat: "Diagnostic Profile", sample: "Random", time: "48 hrs" },
  { name: "Sen 360 Health Profile", price: 4800, type: "Health Package", cat: "Diagnostic Profile", sample: "Fasting or Random", time: "Same Day" },
  { name: "Full Body – Basic", price: 1800, type: "Health Package", cat: "Diagnostic Profile", sample: "10-12h Fasting", time: "Same Day" },
  { name: "Comprehensive Full Body Profile", price: 4500, type: "Health Package", cat: "Diagnostic Profile", sample: "10-12h Fasting", time: "Same Day" },
  { name: "SDPL Quick Check", price: 900, type: "Health Package", cat: "Diagnostic Profile", sample: "10-12h Fasting", time: "Same Day" },
  { name: "SEN DiabiChek (Fasting)", price: 550, type: "Health Package", cat: "Diagnostic Profile", sample: "10-12h Fasting", time: "Same Day" },
  { name: "SEN DiabiChek (Random)", price: 550, type: "Health Package", cat: "Diagnostic Profile", sample: "Random", time: "Same Day" },
  { name: "Sugar Check", price: 450, type: "Health Package", cat: "Diagnostic Profile", sample: "10-12h Fasting", time: "Same Day" },
  { name: "Quarterly Diabetes Check", price: 1200, type: "Health Package", cat: "Diagnostic Profile", sample: "Random", time: "Same Day" },
  { name: "Annual Diabetes Profile", price: 2500, type: "Health Package", cat: "Diagnostic Profile", sample: "10-12h Fasting", time: "Same Day" },
  { name: "Anemia Profile", price: 3200, type: "Health Package", cat: "Diagnostic Profile", sample: "Random", time: "Same Day / 48h" },
  { name: "Nutrition Profile", price: 3200, type: "Health Package", cat: "Diagnostic Profile", sample: "Random", time: "Same Day" },
  { name: "PAC – Pre-Anaesthesia Check-up Package", price: 4200, type: "Health Package", cat: "Diagnostic Profile", sample: "Fasting / Random", time: "Same Day" },
  { name: "Autoimmune Hepatitis Profile", price: 5000, type: "Health Package", cat: "Diagnostic Profile", sample: "Random", time: "48 hrs" },
  { name: "TB Gold (IGRA)", price: 2800, type: "Lab Test", cat: "Immunology & Serology", sample: "Random", time: "Next Day" }
];

function initTestDirectory() {
  const searchInput = document.getElementById('test-search-field');
  const resultsGrid = document.getElementById('tests-display-grid');
  const categoryPills = document.querySelectorAll('.category-pill-filter');
  const counterSpan = document.getElementById('test-count-indicator');

  if (!resultsGrid) return;

  let currentCategory = 'all';
  let query = '';

  function getClinicalUse(t) {
    if (t.use) return t.use;
    const map = {
      hematology: 'Supports evaluation of blood counts, red cell indices, coagulation, and haemoglobin variants.',
      biochemistry: 'Assesses metabolic status, organ function, vitamins, and enzyme levels.',
      cardiac: 'Monitors lipid fractions and cardiac markers in consultation with your physician.',
      diabetes: 'Evaluates blood glucose regulation and long-term glycaemic control.',
      immunology: 'Tests hormone, allergy, autoimmune, or infectious serology markers.',
      routine: 'Supports urinary, body fluid, and microbiological culture evaluation.'
    };
    return map[t.cat] || 'Routine and specialised clinical laboratory investigation.';
  }

  function render() {
    const list = testDatabase.filter(item => {
      const matchCat = currentCategory === 'all' || item.cat === currentCategory;
      const matchQuery = item.name.toLowerCase().includes(query.toLowerCase()) ||
                         item.sample.toLowerCase().includes(query.toLowerCase()) ||
                         getClinicalUse(item).toLowerCase().includes(query.toLowerCase());
      return matchCat && matchQuery;
    });

    if (counterSpan) {
      counterSpan.textContent = `${list.length} Catalog Tests Displayed (1000+ Total Investigations Available)`;
    }

    if (list.length === 0) {
      resultsGrid.innerHTML = `
        <div class="col-span-full text-center py-12 bg-white rounded-2xl border border-gray-200">
          <i class="fas fa-search text-4xl text-[#157CBF] mb-3"></i>
          <h4 class="text-xl font-bold text-[#102C58] mb-1">No diagnostic test found for "${query}"</h4>
          <p class="text-gray-500 text-sm">Please contact our Budh Marg front desk at <strong>+91 74819 53528</strong> for availability and charges across 1000+ tests.</p>
        </div>
      `;
      return;
    }

    resultsGrid.innerHTML = list.map(t => `
      <div class="test-catalog-card">
        <div>
          <div class="flex items-center justify-between gap-2 mb-1">
            <span class="text-xs font-bold text-sky-600 uppercase tracking-wider">${t.cat}</span>
            <span class="text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">Within Approved Scope / Lab Directory</span>
          </div>
          <h4 class="text-lg font-bold text-[#102C58] mb-1.5">${highlight(t.name, query)}</h4>
          <p class="text-[11px] text-gray-600 leading-snug mb-3">${getClinicalUse(t)}</p>
          <div class="space-y-1 text-[11px] text-gray-600 mb-3 bg-[#F4F8FF] border border-[#DFF2FD] rounded-xl p-2.5">
            <div><i class="fas fa-vial text-[#157CBF] mr-1.5"></i><strong>Specimen &amp; Prep:</strong> ${t.sample}</div>
            <div><i class="far fa-clock text-sky-600 mr-1.5"></i><strong>Est. Reporting:</strong> ${t.time}</div>
            <div><i class="fas fa-calendar-day text-emerald-600 mr-1.5"></i><strong>Availability:</strong> Mon–Sat (7am–8pm) &bull; Sun (7am–5pm) &bull; Home collection on request</div>
          </div>
        </div>
        <div class="flex items-center justify-between pt-3 border-t border-dashed border-gray-200 mt-2">
          <div>
            <span class="block text-[10px] text-gray-500 uppercase font-semibold">Approved Charge</span>
            <span class="text-xl font-extrabold text-[#102C58]">₹${t.price.toLocaleString('en-IN')}</span>
          </div>
          <button class="btn-hospital-outline text-xs px-3 py-1.5" onclick="openBookingModal('${t.name.replace(/'/g, "\\'")}', ${t.price})">
            <i class="fas fa-plus mr-1"></i> Enquire / Book
          </button>
        </div>
      </div>
    `).join('');
  }

  function highlight(text, q) {
    if (!q) return text;
    const r = new RegExp(`(${q})`, 'gi');
    return text.replace(r, '<mark class="bg-[#DFF2FD] text-[#102C58] px-1 rounded">$1</mark>');
  }

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      query = e.target.value.trim();
      render();
    });
  }

  categoryPills.forEach(pill => {
    pill.addEventListener('click', () => {
      categoryPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      currentCategory = pill.getAttribute('data-cat');
      render();
    });
  });

  render();
}

/* ==========================================================================
   5. Interactive Booking System, Total Test Search & WhatsApp + Email Dispatch
   ========================================================================== */
function senEscapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function senNormalizeWaNumber(rawPhone) {
  const digits = String(rawPhone || '').replace(/\D/g, '');
  if (digits.length === 10) return '91' + digits;
  if (digits.length === 11 && digits.startsWith('0')) return '91' + digits.slice(1);
  if (digits.length === 12 && digits.startsWith('91')) return digits;
  return digits.length >= 10 && digits.length <= 15 ? digits : '';
}

function formatDisplayIndianPhone(waDigits, fallbackRaw) {
  if (waDigits.length === 12 && waDigits.startsWith('91')) {
    return '+91 ' + waDigits.slice(2);
  }
  return fallbackRaw;
}

function senGetFullBookingCatalog() {
  if (window.__senFullCatalogCache) return window.__senFullCatalogCache;
  const pkgs = (typeof packageDatabase !== 'undefined' ? packageDatabase : []).map(p => ({
    name: p.name,
    price: Number(p.price || 0),
    type: 'Health Package',
    cat: p.category || 'Health Package',
    sample: p.diet || 'Fasting / Random',
    time: p.time || 'Same Day',
    keywords: (p.keywords || []).join(' ')
  }));
  const coreTests = (typeof testDatabase !== 'undefined' ? testDatabase : []).map(t => ({
    name: t.name,
    price: Number(t.price || 0),
    type: 'Lab Test',
    cat: t.cat || 'Laboratory Test',
    sample: t.sample || 'Blood / Serum',
    time: t.time || 'Same Day',
    keywords: ''
  }));
  const extra = (typeof senExtraTestsCatalog !== 'undefined' ? senExtraTestsCatalog : []).map(x => ({
    name: x.name,
    price: Number(x.price || 0),
    type: x.type || 'Lab Test',
    cat: x.cat || 'Laboratory Test',
    sample: x.sample || 'Random',
    time: x.time || 'Same Day',
    keywords: ''
  }));
  window.__senFullCatalogCache = [...pkgs, ...coreTests, ...extra];
  return window.__senFullCatalogCache;
}

function isGenericBookingTitle(name) {
  return /^(home collection request|general investigation inquiry|custom diagnostic inquiry|central facility appointment|diagnostic booking inquiry)$/i.test(String(name || '').trim());
}

function attachSenTestPicker(options) {
  const { targetInput, priceDisplay, mountAnchor, allowTypingInput } = options;
  if (!targetInput || !mountAnchor || mountAnchor.dataset.senPickerInit === '1') return null;
  mountAnchor.dataset.senPickerInit = '1';

  const catalog = senGetFullBookingCatalog();
  let selectedItems = [];

  if (!allowTypingInput) {
    targetInput.type = 'hidden';
  }

  const pickerWrap = document.createElement('div');
  pickerWrap.className = 'sen-picker-box';
  pickerWrap.innerHTML = `
    <div class="sen-picker-chips" data-role="chips"></div>
    <div class="sen-picker-search-wrap">
      <i class="fas fa-search sen-picker-icon"></i>
      <input type="search" class="sen-picker-input" data-role="search"
        placeholder="Search ${catalog.length} Website Tests & Health Packages (e.g. CBC, Thyroid, Sen 360)..."
        autocomplete="off" aria-label="Search tests and health packages">
      <button type="button" class="sen-picker-browse-btn" data-role="browse" title="Browse All ${catalog.length} Tests & Packages">
        <span>All (${catalog.length})</span> <i class="fas fa-chevron-down"></i>
      </button>
    </div>
    <div class="sen-picker-dropdown hidden" data-role="dropdown" role="listbox"></div>
  `;

  if (allowTypingInput) {
    mountAnchor.insertAdjacentElement('afterend', pickerWrap);
  } else {
    mountAnchor.insertAdjacentElement('beforebegin', pickerWrap);
  }

  const chipsEl = pickerWrap.querySelector('[data-role="chips"]');
  const searchEl = pickerWrap.querySelector('[data-role="search"]');
  const browseBtn = pickerWrap.querySelector('[data-role="browse"]');
  const dropdownEl = pickerWrap.querySelector('[data-role="dropdown"]');

  function syncOutputs() {
    if (selectedItems.length > 0) {
      const namesJoined = selectedItems.map(it => it.name).join(' + ');
      const total = selectedItems.reduce((sum, it) => sum + (Number(it.price) || 0), 0);
      targetInput.value = namesJoined;
      if (priceDisplay) priceDisplay.textContent = total > 0 ? `₹${total.toLocaleString('en-IN')}` : 'On Request';
    } else {
      if (!allowTypingInput) {
        targetInput.value = window.__senCurrentBookingFallback || 'Home Collection Request';
        if (priceDisplay) priceDisplay.textContent = '₹0';
      }
    }
    renderChips();
  }

  function renderChips() {
    if (selectedItems.length === 0) {
      chipsEl.innerHTML = `<span class="sen-picker-hint"><i class="fas fa-info-circle text-[#157CBF]"></i> Search &amp; select one or more tests/packages from all ${catalog.length} tests below</span>`;
      return;
    }
    chipsEl.innerHTML = selectedItems.map((it, idx) => `
      <span class="sen-picker-chip">
        <span>${senEscapeHtml(it.name)}${it.price ? ` &bull; ₹${Number(it.price).toLocaleString('en-IN')}` : ''}</span>
        <button type="button" data-remove-idx="${idx}" aria-label="Remove ${senEscapeHtml(it.name)}">&times;</button>
      </span>
    `).join('');
    chipsEl.querySelectorAll('[data-remove-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-remove-idx'), 10);
        selectedItems.splice(idx, 1);
        syncOutputs();
        renderDropdown(searchEl.value);
      });
    });
  }

  function isSelected(itemName) {
    const low = itemName.toLowerCase();
    return selectedItems.some(it => it.name.toLowerCase() === low);
  }

  function toggleItem(item) {
    const idx = selectedItems.findIndex(it => it.name.toLowerCase() === item.name.toLowerCase());
    if (idx >= 0) {
      selectedItems.splice(idx, 1);
    } else {
      selectedItems.push({ name: item.name, price: Number(item.price || 0) });
    }
    syncOutputs();
    renderDropdown(searchEl.value);
  }

  const pickerSynonyms = {
    thyroid: ['tsh', 'free-t3', 'free-t4', 'thyro'],
    sugar: ['glucose', 'hba1c', 'diabetes', 'homa', 'ogtt', 'ppbs', 'fbs', 'rbs'],
    diabetes: ['glucose', 'hba1c', 'homa', 'insulin', 'c-peptide'],
    liver: ['lft', 'bilirubin', 'ast', 'alt', 'sgot', 'sgpt', 'alp', 'ggt'],
    kidney: ['kft', 'rft', 'creatinine', 'urea', 'bun', 'uric acid', 'electrolytes', 'cystatin'],
    heart: ['cardiac', 'lipid', 'troponin', 'probnp', 'cpk', 'ck-mb', 'homocystein', 'hs-crp'],
    cholesterol: ['lipid', 'triglyceride', 'hdl', 'ldl', 'lipoprotein', 'apo'],
    allergy: ['ige', 'allergy', 'atopy', 'aspergillus'],
    fever: ['cbc', 'dengue', 'typhoid', 'widal', 'malaria', 'chikungunya', 'scrub typhus'],
    vitamin: ['vitamin', 'ferritin', 'folate', 'b12', 'd3', 'calcium', 'zinc']
  };

  function renderDropdown(rawQ = '') {
    const q = String(rawQ || '').trim().toLowerCase();
    let matches = catalog;
    if (q) {
      const terms = [q];
      Object.keys(pickerSynonyms).forEach(k => {
        if (q.includes(k) || k.includes(q)) {
          pickerSynonyms[k].forEach(s => terms.push(s));
        }
      });
      matches = catalog
        .filter(it => {
          const hay = `${it.name} ${it.cat} ${it.type} ${it.sample} ${it.keywords}`.toLowerCase();
          return terms.some(t => hay.includes(t));
        })
        .sort((a, b) => {
          const aDirect = a.name.toLowerCase().includes(q) ? 0 : 1;
          const bDirect = b.name.toLowerCase().includes(q) ? 0 : 1;
          return aDirect - bDirect;
        });
    }

    const totalMatches = matches.length;
    const shown = matches.slice(0, 80);

    let html = `<div class="sen-picker-status"><span>Showing ${shown.length} of ${totalMatches} matching options</span><button type="button" class="sen-picker-done-btn" data-role="close-dd">Done</button></div>`;

    if (q && !catalog.some(it => it.name.toLowerCase() === q)) {
      html += `
        <button type="button" class="sen-picker-item sen-picker-custom" data-custom="${senEscapeHtml(rawQ.trim())}">
          <div>
            <strong><i class="fas fa-plus-circle text-[#157CBF]"></i> Add Custom Test: &ldquo;${senEscapeHtml(rawQ.trim())}&rdquo;</strong>
            <span>Lab Coordinator will confirm approved rate</span>
          </div>
          <span class="sen-picker-add-pill">+ Add</span>
        </button>
      `;
    }

    if (shown.length === 0) {
      html += `<div class="sen-picker-empty">No catalog test matched &ldquo;${senEscapeHtml(rawQ)}&rdquo;. Use the Custom Test button above or call +91 74819 53528.</div>`;
    } else {
      html += shown.map((it, idx) => {
        const added = isSelected(it.name);
        return `
          <button type="button" class="sen-picker-item ${added ? 'is-added' : ''}" data-cat-idx="${idx}">
            <div class="sen-picker-item-info">
              <div class="sen-picker-item-title">${senEscapeHtml(it.name)}</div>
              <div class="sen-picker-item-meta">
                <span class="sen-picker-badge ${it.type === 'Health Package' ? 'pkg' : ''}">${senEscapeHtml(it.type)}</span>
                <span>${senEscapeHtml(it.sample)}</span> &bull; <span>${senEscapeHtml(it.time)}</span>
              </div>
            </div>
            <div class="sen-picker-item-right">
              <span class="sen-picker-price">${it.price > 0 ? '₹' + it.price.toLocaleString('en-IN') : 'Enquire'}</span>
              <span class="sen-picker-add-pill ${added ? 'added' : ''}">${added ? '✓ Added' : '+ Add'}</span>
            </div>
          </button>
        `;
      }).join('');
    }

    dropdownEl.innerHTML = html;
    dropdownEl.classList.remove('hidden');

    const closeBtn = dropdownEl.querySelector('[data-role="close-dd"]');
    if (closeBtn) closeBtn.addEventListener('click', () => dropdownEl.classList.add('hidden'));

    const customBtn = dropdownEl.querySelector('[data-custom]');
    if (customBtn) {
      customBtn.addEventListener('click', () => {
        toggleItem({ name: customBtn.getAttribute('data-custom'), price: 0 });
        searchEl.value = '';
      });
    }

    dropdownEl.querySelectorAll('[data-cat-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-cat-idx'), 10);
        if (shown[idx]) toggleItem(shown[idx]);
      });
    });
  }

  searchEl.addEventListener('focus', () => renderDropdown(searchEl.value));
  searchEl.addEventListener('input', () => renderDropdown(searchEl.value));
  browseBtn.addEventListener('click', () => {
    if (dropdownEl.classList.contains('hidden')) {
      renderDropdown(searchEl.value);
    } else {
      dropdownEl.classList.add('hidden');
    }
  });

  document.addEventListener('click', (e) => {
    if (!pickerWrap.contains(e.target)) {
      dropdownEl.classList.add('hidden');
    }
  });

  return {
    setSelection(itemName, price) {
      window.__senCurrentBookingFallback = itemName || 'Home Collection Request';
      searchEl.value = '';
      dropdownEl.classList.add('hidden');
      if (itemName && !isGenericBookingTitle(itemName)) {
        const exact = catalog.find(x => x.name.toLowerCase() === itemName.toLowerCase());
        selectedItems = [{
          name: exact ? exact.name : itemName,
          price: Number(price || (exact ? exact.price : 0))
        }];
      } else {
        selectedItems = [];
      }
      syncOutputs();
    },
    getSelectedSummary() {
      return {
        items: selectedItems.slice(),
        text: targetInput.value,
        totalPrice: selectedItems.reduce((s, it) => s + (Number(it.price) || 0), 0)
      };
    }
  };
}

function showBookingConfirmationModal(details) {
  let confirmModal = document.getElementById('sen-booking-confirm-modal');
  if (!confirmModal) {
    confirmModal = document.createElement('div');
    confirmModal.id = 'sen-booking-confirm-modal';
    confirmModal.className = 'sen-confirm-backdrop';
    document.body.appendChild(confirmModal);
    confirmModal.addEventListener('click', (e) => {
      if (e.target === confirmModal) {
        confirmModal.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  }

  confirmModal.innerHTML = `
    <div class="sen-confirm-card" role="dialog" aria-modal="true" aria-labelledby="sen-confirm-title">
      <div class="sen-confirm-head">
        <div>
          <span class="sen-confirm-ref">REF ID: ${senEscapeHtml(details.bookingId)}</span>
          <h3 id="sen-confirm-title" class="sen-confirm-title">
            <i class="fas fa-circle-check text-[#157CBF]"></i> Booking Confirmation Ready (Email Only)
          </h3>
        </div>
        <button type="button" id="sen-confirm-close-x" class="modal-close-round" aria-label="Close confirmation">
          <i class="fas fa-times"></i>
        </button>
      </div>
      <div class="sen-confirm-body">
        <div class="sen-confirm-notice">
          <strong><i class="fas fa-envelope text-[#157CBF]"></i> Email Confirmation Dispatched (ask@senlabs.in &amp; Patient):</strong><br>
          <span>Patient details sirf Email ke zariye ask@senlabs.in${details.email ? ` aur Patient Email (<strong>${senEscapeHtml(details.email)}</strong>)` : ''} ko bheji jaati hain.</span>
        </div>

        <div class="sen-confirm-slip">
          <div><span>Patient Name</span><strong>${senEscapeHtml(details.name)}</strong></div>
          <div><span>Patient Mobile</span><strong>${senEscapeHtml(details.displayPhone)}</strong></div>
          ${details.email ? `<div><span>Patient Email</span><strong>${senEscapeHtml(details.email)}</strong></div>` : ''}
          <div><span>Test / Package</span><strong>${senEscapeHtml(details.testName)}${details.priceText ? ` (${senEscapeHtml(details.priceText)})` : ''}</strong></div>
          <div><span>Service Type</span><strong>${senEscapeHtml(details.typeLabel)}</strong></div>
          <div><span>Date &amp; Slot</span><strong>${senEscapeHtml(details.date)} &bull; ${senEscapeHtml(details.slot)}</strong></div>
          ${details.address ? `<div><span>Address</span><strong>${senEscapeHtml(details.address)}</strong></div>` : ''}
        </div>

        <div class="sen-confirm-actions">
          <div class="sen-confirm-section-label"><i class="fas fa-envelope text-[#157CBF]"></i> Email Confirmation (ask@senlabs.in${details.email ? ' & Patient' : ''})</div>
          <div class="sen-confirm-mail-grid">
            <a href="${details.labMailtoUrl}" class="sen-btn-mail-confirm" title="Open default Mail app">
              <i class="fas fa-envelope"></i> Mail App (Lab${details.email ? ' + CC' : ''})
            </a>
            <a href="${details.gmailLabUrl}" target="_blank" rel="noopener noreferrer" class="sen-btn-gmail-confirm" title="Open pre-filled Gmail compose">
              <i class="fa-solid fa-paper-plane"></i> Gmail Web (Lab${details.email ? ' + CC' : ''})
            </a>
          </div>
          ${details.email ? `
          <a href="${details.patientMailtoUrl}" class="sen-btn-mail-patient">
            <i class="fas fa-envelope-open-text"></i> Send Confirmation Receipt to Patient (${senEscapeHtml(details.email)})
          </a>` : ''}

          <div class="sen-confirm-subactions">
            <button type="button" id="sen-confirm-copy-btn" class="sen-confirm-btn-sec">
              <i class="fas fa-copy"></i> Copy Receipt
            </button>
            <button type="button" id="sen-confirm-done-btn" class="sen-confirm-btn-sec">
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  confirmModal.classList.add('active');
  document.body.style.overflow = 'hidden';

  const closeConfirm = () => {
    confirmModal.classList.remove('active');
    document.body.style.overflow = '';
  };
  const closeX = document.getElementById('sen-confirm-close-x');
  const doneBtn = document.getElementById('sen-confirm-done-btn');
  const copyBtn = document.getElementById('sen-confirm-copy-btn');
  if (closeX) closeX.addEventListener('click', closeConfirm);
  if (doneBtn) doneBtn.addEventListener('click', closeConfirm);
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(details.patientMsg).then(() => {
          showToast('Booking confirmation slip copied!', 'success');
        }).catch(() => {});
      } else {
        showToast('Use WhatsApp or Mail buttons above to share confirmation.', 'info');
      }
    });
  }
}

window.senDispatchBookingWhatsApp = window.senDispatchBookingEmail = function(rawData) {
  const name = String(rawData.name || '').trim();
  const rawPhone = String(rawData.phone || '').trim();
  const cleanPhone = senNormalizeWaNumber(rawPhone);
  const email = String(rawData.email || '').trim();

  if (!name || !cleanPhone) {
    showToast('Please enter patient name and a valid 10-digit mobile number.', 'error');
    return false;
  }
  if (!email || !email.includes('@') || !email.includes('.')) {
    showToast('Please enter a valid patient email address to send booking confirmation.', 'error');
    return false;
  }

  const displayPhone = formatDisplayIndianPhone(cleanPhone, rawPhone);
  const testName = String(rawData.testName || 'Home Sample Collection').trim();
  const priceText = String(rawData.priceText || '').trim();
  const date = String(rawData.date || '').trim() || new Date().toISOString().split('T')[0];
  const slot = String(rawData.slot || '07:00 AM - 09:00 AM').trim();
  const typeLabel = String(rawData.typeLabel || 'Home Sample Collection').trim();
  const address = String(rawData.address || '').trim();
  const bookingId = 'SEN-' + String(Math.floor(100000 + Math.random() * 900000));

  const labMsg =
    `SEN DIAGNOSTICS - HOME COLLECTION / BOOKING REQUEST\n` +
    `Ref ID: ${bookingId}\n` +
    `----------------------------------------\n` +
    `Patient Name: ${name}\n` +
    `Patient Mobile: ${displayPhone}\n` +
    `Patient Email: ${email}\n` +
    `Test / Package: ${testName}${priceText && priceText !== '₹0' ? ` (${priceText})` : ''}\n` +
    `Service Type: ${typeLabel}\n` +
    `Preferred Date: ${date}\n` +
    `Time Slot: ${slot}\n` +
    (address ? `Address: ${address}\n` : '') +
    `----------------------------------------\n` +
    `Please confirm booking & phlebotomist visit to Patient: ${displayPhone} / ${email}`;

  const patientMsg =
    `SEN DIAGNOSTICS PATNA - BOOKING CONFIRMATION\n` +
    `Booking Ref ID: ${bookingId}\n` +
    `Status: Request Logged & Dispatched via Email\n` +
    `----------------------------------------\n` +
    `Dear ${name},\n` +
    `Aapki booking request confirm & register ho gayi hai:\n` +
    `- Test / Package: ${testName}${priceText && priceText !== '₹0' ? ` (${priceText})` : ''}\n` +
    `- Service: ${typeLabel}\n` +
    `- Date & Slot: ${date} (${slot})\n` +
    (address ? `- Address: ${address}\n` : '') +
    `----------------------------------------\n` +
    `Central Lab Desk: +91 74819 53528 / 0612 222 5152\n` +
    `Email Desk: ask@senlabs.in\n` +
    `Sen Diagnostics, Buddh Marg, opp. ISKCON Temple Patna, Fraser Road Area, Patna, Bihar 800001`;

  const labMailBody = labMsg;
  const patientMailBody = patientMsg;
  const mailSubjectLab = `Sen Diagnostics Booking Confirmation - Ref ${bookingId} (${name})`;
  const mailSubjectPatient = `Your Sen Diagnostics Booking Confirmation - Ref ${bookingId}`;

  const labMailtoUrl = `mailto:ask@senlabs.in?cc=${encodeURIComponent(email)}&subject=${encodeURIComponent(mailSubjectLab)}&body=${encodeURIComponent(labMailBody)}`;
  const patientMailtoUrl = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(mailSubjectPatient)}&body=${encodeURIComponent(patientMailBody)}`;
  const gmailLabUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent('ask@senlabs.in')}&cc=${encodeURIComponent(email)}&su=${encodeURIComponent(mailSubjectLab)}&body=${encodeURIComponent(labMailBody)}`;

  if (/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)) {
    window.location.href = labMailtoUrl;
  } else {
    window.open(gmailLabUrl, '_blank', 'noopener,noreferrer');
  }
  showToast('Opening Email confirmation for ask@senlabs.in & Patient!', 'success');

  if (typeof window.closeBookingModal === 'function') {
    window.closeBookingModal();
  }

  showBookingConfirmationModal({
    bookingId,
    name,
    displayPhone,
    email,
    testName,
    priceText: priceText && priceText !== '₹0' ? priceText : '',
    typeLabel,
    date,
    slot,
    address,
    labMailtoUrl,
    patientMailtoUrl,
    gmailLabUrl,
    patientMsg
  });

  return true;
};

function ensureBookingModalExists() {
  if (document.getElementById('booking-modal')) return document.getElementById('booking-modal');
  const wrap = document.createElement('div');
  wrap.className = 'hospital-modal-backdrop';
  wrap.id = 'booking-modal';
  wrap.innerHTML = `
    <div class="hospital-modal-card max-w-lg">
      <div class="hospital-modal-head">
        <h3 class="text-xl font-bold text-[#102C58]">Book Diagnostic Investigation</h3>
        <button class="modal-close-round" id="close-booking-modal" aria-label="Close modal">
          <i class="fas fa-times"></i>
        </button>
      </div>
      <div class="p-6 sm:p-8">
        <form id="booking-form" class="space-y-4">
          <div>
            <label class="block text-xs font-bold text-gray-700 uppercase mb-1">Selected Test / Package</label>
            <input type="text" id="book-test-name" class="w-full px-4 py-2.5 border border-gray-300 rounded-xl bg-gray-50 text-[#102C58] font-semibold" readonly>
            <div class="flex justify-between items-center mt-1 text-xs">
              <span class="text-gray-500">Standard Tariff:</span>
              <span id="book-price-display" class="font-bold text-sky-700 text-base">₹4,800</span>
            </div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-bold text-gray-700 uppercase mb-1">Patient Name *</label>
              <input type="text" id="book-patient-name" class="w-full px-4 py-2 border border-gray-300 rounded-xl focus:border-sky-600 outline-none" placeholder="Full Name" required>
            </div>
            <div>
              <label class="block text-xs font-bold text-gray-700 uppercase mb-1">Mobile Number *</label>
              <input type="tel" id="book-patient-phone" class="w-full px-4 py-2 border border-gray-300 rounded-xl focus:border-sky-600 outline-none" placeholder="10-digit number" required>
            </div>
          </div>
          <div>
            <label class="block text-xs font-bold text-gray-700 uppercase mb-1">Patient Email * (For Confirmation)</label>
            <input type="email" id="book-patient-email" class="w-full px-4 py-2 border border-gray-300 rounded-xl focus:border-sky-600 outline-none text-sm" placeholder="patient@example.com (receives confirmation)" required>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-bold text-gray-700 uppercase mb-1">Preferred Date</label>
              <input type="date" id="book-date" class="w-full px-4 py-2 border border-gray-300 rounded-xl focus:border-sky-600 outline-none" required>
            </div>
            <div>
              <label class="block text-xs font-bold text-gray-700 uppercase mb-1">Time Slot</label>
              <select id="book-slot" class="w-full px-4 py-2 border border-gray-300 rounded-xl focus:border-sky-600 outline-none">
                <option value="07:00 AM - 09:00 AM (Fasting)">Morning 07:00 AM - 09:00 AM (Fasting)</option>
                <option value="09:00 AM - 11:30 AM">Morning 09:00 AM - 11:30 AM</option>
                <option value="12:00 PM - 03:00 PM">Afternoon 12:00 PM - 03:00 PM</option>
                <option value="04:00 PM - 07:00 PM">Evening 04:00 PM - 07:00 PM</option>
              </select>
            </div>
          </div>
          <div>
            <label class="block text-xs font-bold text-gray-700 uppercase mb-1.5">Collection Type</label>
            <div class="flex gap-4 text-sm">
              <label class="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="collection-type" value="home" checked class="text-sky-600"> Home Sample Collection
              </label>
              <label class="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="collection-type" value="lab" class="text-sky-600"> Budh Marg Central Lab Visit
              </label>
            </div>
          </div>
          <div>
            <label class="block text-xs font-bold text-gray-700 uppercase mb-1">Address in Patna</label>
            <textarea id="book-address" rows="2" class="w-full px-4 py-2 border border-gray-300 rounded-xl focus:border-sky-600 outline-none text-sm" placeholder="Street, landmark, colony, Patna"></textarea>
          </div>
          <button type="submit" class="sen-btn-mail-submit w-full justify-center py-3 text-base">
            <i class="fas fa-envelope mr-1.5"></i> Confirm &amp; Send via Email (ask@senlabs.in &amp; Patient)
          </button>
        </form>
      </div>
    </div>
  `;
  document.body.appendChild(wrap);
  return wrap;
}

function enhanceBookingFormFeatures(form) {
  if (!form || form.dataset.senEnhanced === '1') return null;
  form.dataset.senEnhanced = '1';

  const testInput = document.getElementById('book-test-name');
  const priceEl = document.getElementById('book-price-display');
  let picker = null;
  if (testInput) {
    const flexRow = testInput.parentElement && testInput.parentElement.classList.contains('flex') ? testInput.parentElement : null;
    if (flexRow && !flexRow.querySelector('.sen-tariff-prefix')) {
      const prefix = document.createElement('span');
      prefix.className = 'sen-tariff-prefix text-xs font-semibold text-gray-600';
      prefix.textContent = 'Estimated Tariff Total:';
      flexRow.prepend(prefix);
    }
    picker = attachSenTestPicker({
      targetInput: testInput,
      priceDisplay: priceEl,
      mountAnchor: flexRow || testInput,
      allowTypingInput: false
    });
  }

  // Inject Patient Email input neatly if not already in the modal
  if (!form.querySelector('#book-patient-email')) {
    const phoneInput = form.querySelector('#book-patient-phone');
    const namePhoneGrid = phoneInput ? phoneInput.closest('.grid') : null;
    if (namePhoneGrid) {
      const emailWrap = document.createElement('div');
      emailWrap.innerHTML = `
        <label class="block text-xs font-bold text-gray-700 uppercase mb-1">Patient Email * (For Confirmation)</label>
        <input type="email" id="book-patient-email" required class="w-full px-4 py-2 border border-gray-300 rounded-xl focus:border-sky-600 outline-none text-sm" placeholder="patient@example.com (receives email confirmation)">
      `;
      namePhoneGrid.insertAdjacentElement('afterend', emailWrap);
    }
  }

  // Ensure the primary submit button always uses Email branding (no WhatsApp button for bookings)
  const submitBtn = form.querySelector('button[type="submit"]');
  if (submitBtn) {
    submitBtn.classList.remove('btn-whatsapp-green');
    submitBtn.classList.add('sen-btn-mail-submit');
    submitBtn.innerHTML = `<i class="fas fa-envelope mr-1.5"></i> Confirm &amp; Send via Email (ask@senlabs.in &amp; Patient)`;
  }

  return picker;
}

function initBookingSystem() {
  const modal = ensureBookingModalExists();
  const closeBtn = document.getElementById('close-booking-modal');
  const form = document.getElementById('booking-form');

  const modalPicker = enhanceBookingFormFeatures(form);

  // Also upgrade contact-us.html inline test field with the 283-test searchable picker
  const contactTestInput = document.getElementById('contact-test-name');
  if (contactTestInput) {
    attachSenTestPicker({
      targetInput: contactTestInput,
      priceDisplay: null,
      mountAnchor: contactTestInput,
      allowTypingInput: true
    });
  }

  if (!modal) return;

  window.openBookingModal = function(itemName = 'Sen 360 Health Profile (with Urine)', price = 4800) {
    const itemInput = document.getElementById('book-test-name');
    const priceDisplay = document.getElementById('book-price-display');

    if (modalPicker) {
      modalPicker.setSelection(itemName, price);
    } else {
      if (itemInput) itemInput.value = itemName;
      if (priceDisplay) priceDisplay.textContent = Number(price || 0) > 0 ? `₹${Number(price).toLocaleString('en-IN')}` : 'On Request';
    }

    const requestName = String(itemName).trim().toLowerCase();
    if (requestName === 'home collection request' || requestName === 'home sample collection') {
      const homeCollectionRadio = modal.querySelector('input[name="collection-type"][value="home"]');
      if (homeCollectionRadio && !homeCollectionRadio.checked) {
        homeCollectionRadio.checked = true;
        homeCollectionRadio.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }

    const dateInput = document.getElementById('book-date');
    if (dateInput) {
      const today = new Date().toISOString().split('T')[0];
      dateInput.min = today;
      dateInput.value = today;
    }

    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  };

  window.closeBookingModal = function() {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  };

  if (closeBtn) closeBtn.addEventListener('click', window.closeBookingModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) window.closeBookingModal();
  });

  function submitModalForm() {
    const nameEl = document.getElementById('book-patient-name');
    const phoneEl = document.getElementById('book-patient-phone');
    const emailEl = document.getElementById('book-patient-email');
    const testEl = document.getElementById('book-test-name');
    const priceEl = document.getElementById('book-price-display');
    const dateEl = document.getElementById('book-date');
    const slotEl = document.getElementById('book-slot');
    const typeRadio = document.querySelector('input[name="collection-type"]:checked');
    const addrEl = document.getElementById('book-address');

    const typeVal = typeRadio ? typeRadio.value : 'home';
    const typeLabel = typeVal === 'home' ? 'Home Sample Collection' : 'Lab Visit (Budh Marg, Patna)';

    const ok = window.senDispatchBookingEmail({
      name: nameEl ? nameEl.value : '',
      phone: phoneEl ? phoneEl.value : '',
      email: emailEl ? emailEl.value : '',
      testName: testEl ? testEl.value : 'Home Collection Request',
      priceText: priceEl ? priceEl.textContent : '',
      date: dateEl ? dateEl.value : '',
      slot: slotEl ? slotEl.value : '',
      typeLabel,
      address: addrEl ? addrEl.value : '',
      dispatchMode: 'email'
    });

    if (!ok) {
      if (emailEl && (!emailEl.value.trim() || !emailEl.value.includes('@'))) {
        emailEl.focus();
      } else if (phoneEl) {
        phoneEl.focus();
      }
    }
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      submitModalForm();
    });
  }
}

/* ==========================================================================
   6. 2026 List of Holidays Modal
   ========================================================================== */
function initHolidayModal() {
  const modal = document.getElementById('holiday-modal');
  const openBtns = document.querySelectorAll('.open-holiday-modal');
  const closeBtn = document.getElementById('close-holiday-modal');

  if (!modal) return;

  openBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
    });
  });

  function close() {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }

  if (closeBtn) closeBtn.addEventListener('click', close);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });
}

/* ==========================================================================
   7. Accordion Controller
   ========================================================================== */
function initAccordion() {
  const headers = document.querySelectorAll('.accordion-header-toggle');
  headers.forEach(h => {
    h.addEventListener('click', () => {
      const parent = h.closest('.accordion-item-wrap');
      const body = parent.querySelector('.accordion-body-content');
      const icon = h.querySelector('.accordion-icon');

      const isHidden = body.classList.contains('hidden');
      document.querySelectorAll('.accordion-body-content').forEach(b => b.classList.add('hidden'));
      document.querySelectorAll('.accordion-icon').forEach(i => i.style.transform = 'rotate(0deg)');

      if (isHidden) {
        body.classList.remove('hidden');
        if (icon) icon.style.transform = 'rotate(180deg)';
      }
    });
  });
}

/* ==========================================================================
   8. Mobile Navigation Drawer
   ========================================================================== */
function initMobileNav() {
  const toggleBtn = document.getElementById('mobile-nav-toggle') || document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu-drawer') || document.getElementById('mobile-menu');

  if (!toggleBtn || !mobileMenu) return;

  function toggleMenu(e) {
    if (e) e.stopPropagation();
    mobileMenu.classList.toggle('hidden');
  }

  toggleBtn.addEventListener('click', toggleMenu);

  // Close drawer when clicking any link inside
  mobileMenu.querySelectorAll('a, button').forEach(item => {
    item.addEventListener('click', () => {
      mobileMenu.classList.add('hidden');
    });
  });

  // Close drawer when clicking outside
  document.addEventListener('click', (e) => {
    if (!mobileMenu.contains(e.target) && !toggleBtn.contains(e.target)) {
      mobileMenu.classList.add('hidden');
    }
  });
}

/* Toast Message Utility */
function showToast(message, type = 'success') {
  let toast = document.getElementById('hospital-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'hospital-toast';
    toast.className = 'hospital-toast-box';
    document.body.appendChild(toast);
  }

  const icon = type === 'success' ? 'fa-check-circle' : 'fa-info-circle';
  const color = type === 'success' ? '#10B981' : '#157CBF';

  toast.innerHTML = `
    <i class="fas ${icon}" style="color: ${color}; font-size: 1.25rem;"></i>
    <span>${message}</span>
  `;

  toast.classList.add('show');

  setTimeout(() => {
    toast.classList.remove('show');
  }, 4000);
}

window.showToast = showToast;

/* ==========================================================================
   9. Interactive 3D Timeline Tree Engine ("tree ko acha se kro edit niche aaye tho next option dikhe or uspr click kre tho float ho")
   ========================================================================== */
function initTimelineTree() {
  const treeContainer = document.querySelector('.timeline-tree-container');
  if (!treeContainer) return;

  const branchItems = treeContainer.querySelectorAll('.tree-branch-item');
  const yearPills = document.querySelectorAll('.tree-year-pill');
  const nextBtn = document.getElementById('tree-next-milestone-btn');
  let currentActiveIndex = -1;

  // 1. Scroll-triggered progressive reveal ("niche aaye tho next option dikhe")
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('tree-node-visible');
        }
      });
    }, {
      threshold: 0.15,
      rootMargin: '0px 0px -40px 0px'
    });

    branchItems.forEach(item => observer.observe(item));
  } else {
    branchItems.forEach(item => item.classList.add('tree-node-visible'));
  }

  // 2. Click to Float effect ("uspr click kre tho float ho")
  branchItems.forEach((item, index) => {
    const card = item.querySelector('.tree-milestone-card');
    const marker = item.querySelector('.tree-node-marker');

    function toggleFloat(e) {
      if (e.target.closest('a') && !e.target.closest('.btn-trigger-tree-float')) return;
      e.stopPropagation();

      const isFloating = card.classList.contains('tree-card-floating');

      // Reset all floating cards first
      branchItems.forEach(b => {
        const c = b.querySelector('.tree-milestone-card');
        if (c) c.classList.remove('tree-card-floating');
        b.classList.remove('tree-active');
      });

      // Toggle current
      if (!isFloating) {
        card.classList.add('tree-card-floating');
        item.classList.add('tree-active');
        item.classList.add('tree-node-visible');
        currentActiveIndex = index;

        // Update corresponding year pill
        const year = item.getAttribute('data-year');
        if (year) {
          yearPills.forEach(p => {
            if (p.getAttribute('data-year') === year) {
              yearPills.forEach(yp => yp.classList.remove('active'));
              p.classList.add('active');
            }
          });
        }
      } else {
        currentActiveIndex = -1;
      }
    }

    if (card) {
      card.addEventListener('click', toggleFloat);
    }
    if (marker) {
      marker.addEventListener('click', toggleFloat);
    }
  });

  // 3. Year Pills Navigation ("Jump to Year & Float")
  yearPills.forEach(pill => {
    pill.addEventListener('click', () => {
      const targetYear = pill.getAttribute('data-year');
      yearPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');

      const targetItem = treeContainer.querySelector(`.tree-branch-item[data-year="${targetYear}"]`);
      if (targetItem) {
        // Reset others
        branchItems.forEach(b => {
          const c = b.querySelector('.tree-milestone-card');
          if (c) c.classList.remove('tree-card-floating');
          b.classList.remove('tree-active');
        });

        // Make visible and float
        targetItem.classList.add('tree-node-visible');
        targetItem.classList.add('tree-active');
        const c = targetItem.querySelector('.tree-milestone-card');
        if (c) c.classList.add('tree-card-floating');

        targetItem.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  });

  // 4. "Next Milestone" Controller Button
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      currentActiveIndex = (currentActiveIndex + 1) % branchItems.length;
      const targetItem = branchItems[currentActiveIndex];
      if (targetItem) {
        branchItems.forEach(b => {
          const c = b.querySelector('.tree-milestone-card');
          if (c) c.classList.remove('tree-card-floating');
          b.classList.remove('tree-active');
        });

        targetItem.classList.add('tree-node-visible');
        targetItem.classList.add('tree-active');
        const c = targetItem.querySelector('.tree-milestone-card');
        if (c) c.classList.add('tree-card-floating');

        const year = targetItem.getAttribute('data-year');
        if (year) {
          yearPills.forEach(p => {
            if (p.getAttribute('data-year') === year) {
              yearPills.forEach(yp => yp.classList.remove('active'));
              p.classList.add('active');
            }
          });
        }

        targetItem.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  }
}

/* ==========================================================================
   Hero Dynamic Typewriter Effect (Specialties & Heritage Showcase)
   ========================================================================== */
function initHeroTypewriter() {
  const el = document.getElementById('hero-typewriter');
  if (!el) return;

  const prefixEl = document.getElementById('hero-headline-prefix');
  const slides = [
    { prefix: 'Trusted by Generations', highlight: 'since 1965' },
    { prefix: 'Advancing Laboratory', highlight: 'Diagnostic Accuracy' },
    { prefix: 'Three Generations of', highlight: 'Pathology Excellence' },
    { prefix: 'Precision Automation &', highlight: '1000+ Clinical Tests' },
    { prefix: 'NABL Accredited Lab', highlight: 'Same-Day Digital Reports' }
  ];

  let slideIdx = 0;
  let charIndex = slides[0].highlight.length;
  let isDeleting = true;

  function setPrefix(text) {
    if (!prefixEl || prefixEl.textContent === text) return;
    prefixEl.style.opacity = '0';
    setTimeout(() => {
      prefixEl.textContent = text;
      prefixEl.style.opacity = '1';
    }, 180);
  }

  function step() {
    const current = slides[slideIdx];

    if (!isDeleting) {
      charIndex++;
      el.textContent = current.highlight.substring(0, charIndex);
      if (charIndex >= current.highlight.length) {
        isDeleting = true;
        setTimeout(step, 2400);
        return;
      }
      setTimeout(step, 68);
    } else {
      charIndex--;
      el.textContent = current.highlight.substring(0, charIndex);
      if (charIndex <= 0) {
        isDeleting = false;
        slideIdx = (slideIdx + 1) % slides.length;
        setPrefix(slides[slideIdx].prefix);
        setTimeout(step, 260);
        return;
      }
      setTimeout(step, 34);
    }
  }

  if (prefixEl) prefixEl.textContent = slides[0].prefix;
  el.textContent = slides[0].highlight;
  setTimeout(step, 2200);
}

/* ==========================================================================
   10. Laboratory Information Assistant (Knowledge Base & Test Lookup)
   ========================================================================== */
const packageDatabase = [
  {
    name: 'Sen 360',
    price: 4800,
    category: 'Wellness',
    params: '80+ Parameters',
    diet: '10-12h Fasting',
    time: 'Same Day',
    keywords: ['sen 360', '360', 'full body', 'complete body', 'poora body', 'whole body', 'executive', 'master'],
    summary: 'Complete Hemogram (CBC 25 params + Peripheral Smear), Diabetes (FBG, HbA1c, eAG), LFT (11 tests), KFT (7 tests + Electrolytes), Lipid Profile (8 tests), TSH 3rd Gen, 25-OH Vitamin D, Vitamin B12, hs-CRP, and Comprehensive Urine Analysis + ACR (80+ comprehensive panel biomarkers).'
  },
  {
    name: 'Full Body – Basic',
    price: 1800,
    category: 'Wellness',
    params: '55+ Parameters',
    diet: '10-12h Fasting',
    time: 'Same Day',
    keywords: ['full body basic', 'complete health', 'health checkup', 'full checkup', 'preventive'],
    summary: 'Complete Blood Count (CBC), Glucose (Fasting), HbA1c, Liver Enzymes (ALT/SGPT), Kidney Function (Urea, Creatinine, Uric Acid, Total Protein), Lipid Profile, and Urine R/E (55+ parameters).'
  },
  {
    name: 'Comprehensive Full Body Profile',
    price: 4500,
    category: 'Wellness',
    params: '60+ Parameters',
    diet: '10-12h Fasting',
    time: 'Same Day',
    keywords: ['comprehensive full body', 'full body profile', '60+'],
    summary: 'CBC (25 tests), Blood Sugar Profile (4 tests: Glucose Fasting, HbA1c), KFT (7 tests), LFT (11 tests), Lipid Profile (8 tests), C Reactive Protein, TSH, Vitamin D, and Vitamin B12 (60+ parameters).'
  },
  {
    name: 'SDPL Quick Check',
    price: 900,
    category: 'Wellness',
    params: '20+ Parameters',
    diet: '10-12h Fasting',
    time: 'Same Day',
    keywords: ['sdpl quick check', 'quick check', 'quick checkup'],
    summary: 'Hemoglobin, Glucose (Fasting), HbA1c, Kidney Function (Creatinine), Liver Enzyme (ALT/SGPT), Cholesterol, and Urine R/E (20+ parameters).'
  },
  {
    name: 'Advanced Cardiac Panel',
    price: 5500,
    category: 'Cardiac Health',
    params: '15+ Parameters',
    diet: '12h Fasting',
    time: 'Same Day',
    keywords: ['advanced cardiac', 'cardiac', 'heart', 'dil', 'nt-probnp', 'homocysteine', 'heart failure', 'chest'],
    summary: 'NT-proBNP Quantitative, Apolipoprotein A1, Apolipoprotein B, Apo B/A1 Ratio, Lipoprotein (a), Cardiac hs-CRP, Serum Homocysteine, and Comprehensive Lipid Panel (8 tests).'
  },
  {
    name: 'Basic Cardiac Screen',
    price: 2500,
    category: 'Cardiac Health',
    params: '13+ Parameters',
    diet: '12h Fasting',
    time: 'Same Day',
    keywords: ['basic cardiac', 'heart check', 'cardiac screen'],
    summary: 'Apolipoprotein A1, Apolipoprotein B, Apo B/A1 Ratio, Lipoprotein (a), High-Sensitivity hs-CRP, and Standard Lipid Profile (8 tests).'
  },
  {
    name: 'Extended Lipid Profile',
    price: 2000,
    category: 'Cardiac Health',
    params: '12+ Parameters',
    diet: '12h Fasting',
    time: 'Same Day',
    keywords: ['extended lipid', 'cholesterol', 'triglyceride', 'apo', 'lpa'],
    summary: 'Complete Lipid Fractions (Total Cholesterol, Triglycerides, Direct HDL, Direct LDL, VLDL, Non-HDL, Ratios) plus Lipoprotein (a), Apo A1, Apo B, and Apo B:A1 Ratio.'
  },
  {
    name: 'PAC – Pre-Anaesthesia Check-up Package',
    price: 4200,
    category: 'Pre-Surgical',
    params: '70+ Parameters',
    diet: 'Fasting/Random',
    time: 'Same Day',
    keywords: ['pac', 'pre anesthetic', 'pre-anaesthesia', 'surgery', 'operation', 'pre-op', 'anesthesia'],
    summary: 'HIV 1 & 2 (4th Gen), HBsAg, Anti-HCV, PT & INR, Bleeding/Clotting Time, ABO & Rh Blood Grouping, LFT & KFT (18 tests), CBC (25 params), Blood Glucose & HbA1c, TSH, and Urine Routine (70+ parameters).'
  },
  {
    name: 'Annual Diabetes Profile',
    price: 2500,
    category: 'Diabetes Care',
    params: '55+ Parameters',
    diet: '10-12h Fasting',
    time: 'Same Day',
    keywords: ['annual diabetes', 'diabetes profile', 'diabetes package', 'sugar package', 'diabetic'],
    summary: 'FBG, HbA1c (HPLC), eAG, Diabetic Nephropathy Screen (Urine Microalbumin, Spot Creatinine, Urine ACR), KFT + Liver Enzymes (14 tests), Lipid Profile (8 tests), and CBC (25 params) — 55+ parameters.'
  },
  {
    name: 'Quarterly Diabetes Check',
    price: 1200,
    category: 'Diabetes Care',
    params: '6+ Parameters',
    diet: 'Random',
    time: 'Same Day',
    keywords: ['quarterly diabetes', '3 month diabetes', 'sugar checkup'],
    summary: 'Hemoglobin (Hb), Random Blood Sugar, HbA1c, eAG, Serum Creatinine, Urine Microalbumin Quantitative, and Urine ACR (6+ parameters).'
  },
  {
    name: 'SEN DiabiChek (Fasting)',
    price: 0,
    category: 'Diabetes Care',
    params: '15+ Parameters',
    diet: '10-12h Fasting',
    time: 'Same Day',
    keywords: ['diabichek fasting', 'sen diabichek', 'diabetes fasting'],
    summary: 'Focused fasting diabetes profile covering 15+ parameters including Fasting Blood Glucose, HbA1c (HPLC), eAG, and associated lipid/renal/urine markers.'
  },
  {
    name: 'SEN DiabiChek (Random)',
    price: 0,
    category: 'Diabetes Care',
    params: '15+ Parameters',
    diet: 'Random',
    time: 'Same Day',
    keywords: ['diabichek random', 'sen diabichek random', 'diabetes random'],
    summary: 'Convenient non-fasting diabetes profile covering 15+ parameters including Random Blood Sugar, HbA1c (HPLC), eAG, and associated renal/urine markers.'
  },
  {
    name: 'Sugar Check',
    price: 450,
    category: 'Diabetes Care',
    params: '5+ Parameters',
    diet: '10-12h Fasting',
    time: 'Same Day',
    keywords: ['sugar check', 'blood sugar', 'glucose check'],
    summary: 'Glucose (Fasting), HbA1c, and Creatinine (5+ parameters).'
  },
  {
    name: 'Basic PCOD Panel',
    price: 3500,
    category: "Women's Health",
    params: '10+ Parameters',
    diet: 'Fasting',
    time: 'Same Day',
    keywords: ['pcod', 'pcos', 'basic pcod', 'hormone', 'women', 'period', 'ovarian', 'female', 'fsh', 'lh', 'prolactin', 'testosterone', 'dhea'],
    summary: 'FSH, LH, LH:FSH Ratio, Serum Prolactin, Total Testosterone, DHEA-S, Fasting Blood Glucose, Fasting Serum Insulin (HOMA-IR), and TSH 3rd Gen Ultrasensitive (10+ parameters).'
  },
  {
    name: 'Anemia Profile',
    price: 3200,
    category: 'Hematology',
    params: '40+ Parameters',
    diet: 'Random',
    time: 'Same Day / 48h',
    keywords: ['anemia', 'kamzori', 'iron', 'tibc', 'ferritin', 'folate', 'hb low', 'khoon ki kami'],
    summary: 'CBC (25 params), Peripheral Blood Smear, Reticulocyte Count & RPI, Automated ESR, Complete Iron Kinetics (Total Iron, UIBC, TIBC, Transferrin Saturation %, Ferritin), Vitamin B12, Serum Folate, and Beta Thalassemia HPLC (40+ parameters).'
  },
  {
    name: 'Nutrition Profile',
    price: 3200,
    category: 'Wellness',
    params: '40+ Parameters',
    diet: 'Random',
    time: 'Same Day',
    keywords: ['nutrition', 'vitamin', 'calcium', 'zinc', 'deficiency', 'weakness', 'hair fall', 'thakan', 'fatigue'],
    summary: '25-OH Vitamin D Total, Vitamin B12, Serum Folate, Serum Calcium, Serum Zinc, Iron Kinetics (Iron, TIBC, Ferritin, Transferrin Saturation %), Total Protein/Albumin/Globulin/A:G Ratio, and CBC (25 params) — 40+ parameters.'
  },
  {
    name: 'Food Allergy',
    price: 4500,
    category: 'Allergy & Autoimmune',
    params: '20+ Parameters',
    diet: 'Random',
    time: '48 Hours',
    keywords: ['food allergy', 'allergy food', 'food triggers'],
    summary: 'Specific IgE allergen panel screening 20+ common dietary triggers including dairy, egg, nuts, grains, and seafood.'
  },
  {
    name: 'Air Allergy',
    price: 4500,
    category: 'Allergy & Autoimmune',
    params: '18+ Parameters',
    diet: 'Random',
    time: '48 Hours',
    keywords: ['air allergy', 'inhalant allergy', 'dust allergy', 'pollen'],
    summary: 'Inhalant allergen IgE screen covering 18+ airborne triggers including dust mites, pollens, molds, and animal dander.'
  },
  {
    name: 'Food + Air Allergy',
    price: 8000,
    category: 'Allergy & Autoimmune',
    params: '38+ Parameters',
    diet: 'Random',
    time: '48 Hours',
    keywords: ['food + air', 'food and air allergy', 'combined allergy'],
    summary: 'Combined comprehensive allergy panel screening 38+ dietary and inhalant triggers for complete sensitization mapping.'
  },
  {
    name: 'Atopy Profile',
    price: 7500,
    category: 'Allergy & Autoimmune',
    params: '27+ Parameters',
    diet: 'Random',
    time: '48 Hours',
    keywords: ['atopy', 'eczema', 'atopic dermatitis'],
    summary: 'Targeted 27+ parameter atopy screen evaluating eczema, allergic dermatitis, and respiratory hypersensitivity triggers.'
  },
  {
    name: 'ANA Profile',
    price: 4500,
    category: 'Allergy & Autoimmune',
    params: '15+ Parameters',
    diet: 'Random',
    time: '48 Hours',
    keywords: ['ana profile', 'antinuclear', 'autoimmune', 'sle'],
    summary: 'Comprehensive 15+ autoantibody immunoblot panel (dsDNA, Sm, SS-A, SS-B, Scl-70, Jo-1, etc.) for connective tissue and systemic autoimmune disorders.'
  },
  {
    name: 'AUTOIMMUNE HEPATITIS/LIVER PROFILE',
    price: 5000,
    category: 'Allergy & Autoimmune',
    params: '4+ Parameters',
    diet: 'Random',
    time: '48 Hours',
    keywords: ['autoimmune hepatitis', 'autoimmune liver', 'ama-m2', 'lkm-1'],
    summary: 'Specialized 4+ autoantibody panel (AMA-M2, LKM-1, LC-1, SLA/LP) for diagnosing autoimmune hepatitis and autoimmune liver disorders.'
  },
  {
    name: 'Thalassemia Profile',
    price: 1500,
    category: 'Hematology',
    params: '35+ Parameters',
    diet: 'Random',
    time: '48 Hours',
    keywords: ['thalassemia', 'hba2', 'hbf', 'sickle', 'hplc'],
    summary: 'Beta Thalassemia HPLC Analysis (HbA2, HbF, HbA0, HbS/HbD/HbE variants), CBC with Mentzer Index & RDW, Peripheral Blood Smear, Serum Total Iron, TIBC & Transferrin Saturation %.'
  }
];

const senLabKnowledge = {
  phone: '+91 74819 53528',
  landline: '0612 222 5152 / 6868',
  whatsapp: '+91 74819 55502',
  email: 'ask@senlabs.in',
  address: 'Sen Diagnostics, Buddh Marg, opp. ISKCON Temple Patna, Fraser Road Area, Patna, Bihar 800001',
  timings: 'Mon–Sat: 7:00 AM – 9:00 PM (last sample 8:00 PM) | Sunday: 7:00 AM – 6:00 PM (last sample 5:00 PM)',
  homePhlebotomy: 'Daily 7:00 AM – 3:00 PM across Patna (BD Vacutainer closed system, bedside barcoding, 2°C–8°C cold chain)',
  accreditations: 'NABL-accredited central laboratory (ISO 15189:2022, Certificate No. MC-6584 for approved scope), ISO 9001:2015 certified QMS, ISHTM-AIIMS EQAP participant (haematology), Bio-Rad EQAS participant (clinical chemistry and immunoassay). External quality assessment helps monitor performance; participation is not accreditation. CIN: U00092BR1990PTC004168.',
  disciplines: [
    '01. Clinical biochemistry — blood glucose, lipid profiles, LFT, KFT, electrolytes & enzymes',
    '02. Haematology — CBC, peripheral blood smear, haemoglobin variant analysis by HPLC, PT/INR',
    '03. Immunology and serology — hormones, thyroid, vitamins, cardiac & infectious markers (CLIA, ELISA, FIA, LIA)',
    '04. Microbiology — automated culture & antimicrobial susceptibility, Gram, fungal & AFB staining',
    '05. Clinical pathology — routine urine & stool, urine ACR, semen analysis & body fluids',
    '06. Histopathology — surgical biopsies and tissue specimens',
    '07. Cytopathology — FNAC, cervical cytology & body fluid specimens',
    '08. Molecular diagnostics — nucleic acid-based investigations using RT-PCR methods'
  ],
  holidays2027: [
    '26 Jan 2027 (Tue) — Republic Day',
    '22 Mar 2027 (Mon) — Holi',
    '23 Mar 2027 (Tue) — Holi',
    '24 Mar 2027 (Wed) — Annual Maintenance',
    '15 Aug 2027 (Sun) — Independence Day',
    '6 Oct 2027 (Wed) — Durga Puja',
    '7 Oct 2027 (Thu) — Durga Puja',
    '8 Oct 2027 (Fri) — Durga Puja',
    '9 Oct 2027 (Sat) — Dussehra / Durga Puja',
    '29 Oct 2027 (Fri) — Diwali',
    '4 Nov 2027 (Thu) — Chhath Puja',
    '5 Nov 2027 (Fri) — Chhath Puja'
  ]
};

function initSenAIDoctorBot() {
  if (document.getElementById('sen-ai-launcher')) return;

  const botAvatar = 'images/doc-bot.jpg';
  const fallbackAvatar = 'images/sen-logo.jpg';

  const launcher = document.createElement('div');
  launcher.id = 'sen-ai-launcher';
  launcher.className = 'sen-ai-launcher';
  launcher.innerHTML = `
    <div class="sen-ai-tooltip" id="sen-ai-tooltip">
      <i class="fas fa-user-doctor ai-sparkle"></i>
      <span>Laboratory Information Assistant</span>
    </div>
    <button type="button" class="sen-ai-avatar-btn" id="sen-ai-toggle-btn" aria-label="Open Laboratory Information Assistant" title="Laboratory Information Assistant">
      <img src="${botAvatar}" alt="Doctor AI Assistant" onerror="this.onerror=null;this.src='${fallbackAvatar}';">
      <span class="sen-ai-online-dot"></span>
    </button>
  `;

  const chatWin = document.createElement('section');
  chatWin.id = 'sen-ai-window';
  chatWin.className = 'sen-ai-window';
  chatWin.setAttribute('aria-label', 'Laboratory Information Assistant');
  chatWin.innerHTML = `
    <div class="sen-ai-header">
      <div class="sen-ai-header-left">
        <img src="${botAvatar}" alt="Doctor AI Assistant" class="sen-ai-header-avatar" onerror="this.onerror=null;this.src='${fallbackAvatar}';">
        <div class="min-w-0">
          <div class="sen-ai-header-title">
            <span>Laboratory Information Assistant</span>
            <span class="sen-ai-badge">Info Desk</span>
          </div>
          <div class="sen-ai-header-sub">Verified Tests, Timings, Prep &amp; General Guidance</div>
        </div>
      </div>
      <div class="sen-ai-header-actions">
        <button type="button" class="sen-ai-icon-btn" id="sen-ai-reset-btn" title="New Session"><i class="fas fa-rotate-right"></i></button>
        <button type="button" class="sen-ai-icon-btn" id="sen-ai-close-btn" title="Close Assistant"><i class="fas fa-times"></i></button>
      </div>
    </div>
    <div class="sen-ai-messages" id="sen-ai-messages"></div>
    <div class="sen-ai-chips-bar" id="sen-ai-chips-bar">
      <button type="button" class="sen-ai-quick-chip" data-q="All Tests &amp; Prices">🧪 Tests &amp; Charges</button>
      <button type="button" class="sen-ai-quick-chip" data-q="All Health Packages">📦 Health Package</button>
      <button type="button" class="sen-ai-quick-chip" data-q="Home Collection">🏠 Home Collection</button>
      <button type="button" class="sen-ai-quick-chip" data-q="Timings &amp; Address">📍 Timings &amp; Address</button>
      <button type="button" class="sen-ai-quick-chip" data-q="Contact Numbers">📞 Contact Details</button>
      <button type="button" class="sen-ai-quick-chip" data-q="Fasting &amp; Preparation">🍽️ Test Preparation</button>
      <button type="button" class="sen-ai-quick-chip" data-q="2027 Holidays">📅 2027 Holidays</button>
      <button type="button" class="sen-ai-quick-chip" data-q="Lab Facilities &amp; Departments">🔬 8 Lab Disciplines</button>
      <button type="button" class="sen-ai-quick-chip" data-q="Legacy &amp; Dr. Dilip Sen">🏛️ About (Since 1965)</button>
    </div>
    <form class="sen-ai-input-form" id="sen-ai-form">
      <input type="text" id="sen-ai-input" class="sen-ai-input" placeholder="Ask about test prep, charges, timings, Service Points..." autocomplete="off">
      <button type="submit" class="sen-ai-send-btn" aria-label="Send message"><i class="fas fa-paper-plane"></i></button>
    </form>
  `;

  document.body.appendChild(launcher);
  document.body.appendChild(chatWin);

  const toggleBtn = document.getElementById('sen-ai-toggle-btn');
  const tooltip = document.getElementById('sen-ai-tooltip');
  const closeBtn = document.getElementById('sen-ai-close-btn');
  const resetBtn = document.getElementById('sen-ai-reset-btn');
  const messagesBox = document.getElementById('sen-ai-messages');
  const form = document.getElementById('sen-ai-form');
  const input = document.getElementById('sen-ai-input');
  const chipsBar = document.getElementById('sen-ai-chips-bar');

  function escHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function appendBotMessage(htmlContent) {
    const row = document.createElement('div');
    row.className = 'sen-ai-msg-row bot';
    row.innerHTML = `
      <img src="${botAvatar}" alt="Laboratory Information Assistant" class="sen-ai-msg-mini-avatar" onerror="this.onerror=null;this.src='${fallbackAvatar}';">
      <div class="sen-ai-bubble">${htmlContent}</div>
    `;
    messagesBox.appendChild(row);
    messagesBox.scrollTop = messagesBox.scrollHeight;
  }

  function appendUserMessage(text) {
    const row = document.createElement('div');
    row.className = 'sen-ai-msg-row user';
    row.innerHTML = `<div class="sen-ai-bubble">${escHtml(text)}</div>`;
    messagesBox.appendChild(row);
    messagesBox.scrollTop = messagesBox.scrollHeight;
  }

  function showWelcome() {
    messagesBox.innerHTML = '';
    appendBotMessage(`
      <div><strong>Welcome to Sen Diagnostics</strong> &bull; <strong>Laboratory Information Assistant</strong><br>
      Administrative and general laboratory guide for Patna (NABL ISO 15189:2022 MC-6584 for approved scope; Since 1965).</div>
      <div style="margin-top:6px;">Ask for verified test directory details, preparation instructions, opening hours, home collection availability, or report access. For medical interpretation or diagnosis, please consult your treating physician.</div>
      <div class="sen-ai-item-actions" style="margin-top:8px;">
        <button type="button" class="sen-ai-action-chip primary" onclick="openBookingModal('Sen 360 Health Profile (with Urine)', 4800)"><i class="fas fa-calendar-check"></i> Enquire: Sen 360 (₹4,800)</button>
        <a href="tel:+917481953528" class="sen-ai-action-chip"><i class="fas fa-phone-alt"></i> Call Front Desk</a>
      </div>
    `);
  }

  function buildTestCards(tests, limit = 8) {
    const shown = tests.slice(0, limit);
    let html = '<div class="sen-ai-card-list">';
    shown.forEach(t => {
      const safeName = t.name.replace(/'/g, "\\'");
      html += `
        <div class="sen-ai-item-card">
          <div class="sen-ai-item-top">
            <span>${escHtml(t.name)}</span>
            <span class="sen-ai-item-price">₹${t.price.toLocaleString('en-IN')}</span>
          </div>
          <div class="sen-ai-item-meta">
            <i class="fas fa-vial"></i> ${escHtml(t.sample)} &bull; <i class="far fa-clock"></i> ${escHtml(t.time)}
          </div>
          <div class="sen-ai-item-actions">
            <button type="button" class="sen-ai-action-chip primary" onclick="openBookingModal('${safeName}', ${t.price})"><i class="fas fa-calendar-plus"></i> Book ₹${t.price.toLocaleString('en-IN')}</button>
          </div>
        </div>
      `;
    });
    html += '</div>';
    if (tests.length > limit) {
      html += `<div style="margin-top:6px;font-size:0.72rem;color:#475569;">Aur ${tests.length - limit} tests bhi hain — <a href="test-list.html" style="color:#0284C7;font-weight:700;text-decoration:underline;">Full Test Directory kholen</a>.</div>`;
    }
    return html;
  }

  function buildPackageCards(pkgs) {
    let html = '<div class="sen-ai-card-list">';
    pkgs.forEach(p => {
      const safeName = p.name.replace(/'/g, "\\'");
      html += `
        <div class="sen-ai-item-card">
          <div class="sen-ai-item-top">
            <span>${escHtml(p.name)}</span>
            <span class="sen-ai-item-price">₹${p.price.toLocaleString('en-IN')}</span>
          </div>
          <div class="sen-ai-item-meta">
            <strong>${escHtml(p.params)}</strong> &bull; ${escHtml(p.diet)} &bull; ${escHtml(p.time)}<br>
            ${escHtml(p.summary)}
          </div>
          <div class="sen-ai-item-actions">
            <button type="button" class="sen-ai-action-chip primary" onclick="openBookingModal('${safeName}', ${p.price})"><i class="fas fa-calendar-check"></i> Book Package</button>
          </div>
        </div>
      `;
    });
    html += '</div>';
    return html;
  }

  function getBotReply(rawQuery) {
    const q = rawQuery.toLowerCase().trim();

    // 1. Greetings
    if (/^(hi|hello|hey|namaste|hlo|hlw|good morning|good evening|good afternoon)\b/.test(q) && q.split(/\s+/).length <= 3) {
      return `<strong>Hello!</strong> This is the <strong>Sen Diagnostics Laboratory Information Assistant</strong>.<br>You can ask for verified test charges, specimen preparation, lab timings, or Service Point details.`;
    }

    // 2. All Tests Request
    if (/(all test|sabhi test|test list|test directory|tests & rates|30\+ test|rate list|price list|tariff)/.test(q)) {
      return `<strong>Sen Diagnostics — 30+ Individual Tests (${testDatabase.length} Catalog Tests):</strong>` +
        buildTestCards(testDatabase, 12) +
        `<div class="sen-ai-item-actions" style="margin-top:6px;"><a href="test-list.html" class="sen-ai-action-chip"><i class="fas fa-search"></i> View &amp; Search All 30 Tests</a></div>`;
    }

    // 3. All Packages Request
    if (/(all package|all health package|sabhi package|12 package|12 health|packages list)/.test(q)) {
      return `<strong>Sen Diagnostics — All Health Packages:</strong>` +
        buildPackageCards(packageDatabase) +
        `<div class="sen-ai-item-actions" style="margin-top:6px;"><a href="packages.html" class="sen-ai-action-chip"><i class="fas fa-notes-medical"></i> View Health Packages</a></div>`;
    }

    // 4. Contact Numbers
    if (/(contact|phone|number|call|whatsapp|email|helpline|landline|mobile)/.test(q)) {
      return `
        <strong>📞 Sen Diagnostics Official Contact Numbers:</strong>
        <div class="sen-ai-card-list">
          <div class="sen-ai-item-card">
            <div class="sen-ai-item-meta" style="color:#0F172A;">
              <strong>Direct Mobile Desk:</strong> <a href="tel:+917481953528" style="color:#0284C7;font-weight:700;">${senLabKnowledge.phone}</a><br>
              <strong>Landline:</strong> <a href="tel:06122225152" style="color:#157CBF;font-weight:700;">0612 222 5152</a> / <a href="tel:06122226868" style="color:#157CBF;font-weight:700;">6868</a><br>
              <strong>WhatsApp / Helpdesk No.:</strong> <span style="color:#059669;font-weight:700;">${senLabKnowledge.whatsapp}</span><br>
              <strong>Email:</strong> ${senLabKnowledge.email}
            </div>
            <div class="sen-ai-item-actions">
              <a href="tel:+917481953528" class="sen-ai-action-chip primary"><i class="fas fa-phone-alt"></i> Call Mobile</a>
              <a href="https://wa.me/917481955502?text=Hello%20Sen%20Diagnostics%2C%20I%20would%20like%20assistance%20with%20diagnostic%20tests%20or%20home%20collection." target="_blank" rel="noopener noreferrer" class="sen-ai-action-chip whatsapp"><i class="fab fa-whatsapp"></i> WhatsApp +91 74819 55502</a>
              <a href="contact-us.html" class="sen-ai-action-chip"><i class="fas fa-map-marker-alt"></i> Contact Page</a>
            </div>
          </div>
        </div>
      `;
    }

    // 5. Timings & Address / Location
    if (/(timing|time|open|close|kab khul|address|location|kaha|kahan|budh marg|buddh marg|patna|map)/.test(q)) {
      return `
        <strong>📍 Address &amp; Operating Hours:</strong>
        <div class="sen-ai-card-list">
          <div class="sen-ai-item-card">
            <div class="sen-ai-item-meta" style="color:#0F172A;">
              <strong>Central Lab:</strong> ${senLabKnowledge.address}<br>
              <strong>Lab Timings:</strong> ${senLabKnowledge.timings}<br>
              <strong>Home Collection:</strong> ${senLabKnowledge.homePhlebotomy}
            </div>
            <div class="sen-ai-item-actions">
              <a href="https://www.google.com/maps?q=25.606790452775765,85.13403927920602" target="_blank" rel="noopener noreferrer" class="sen-ai-action-chip primary"><i class="fas fa-map-marked-alt"></i> Google Maps</a>
              <button type="button" class="sen-ai-action-chip" onclick="openBookingModal('Budh Marg Lab Visit', 0)"><i class="fas fa-calendar-check"></i> Book Lab Visit</button>
            </div>
          </div>
        </div>
      `;
    }

    // 6. Home Collection / Prescription / Booking
    if (/(home collection|ghar|doorstep|phlebotomy|prescription|parcha|book|appointment|slot)/.test(q) && !/(sen 360|cbc|kft|lft|lipid|hba1c|thyroid|vitamin|pcod|anemia|thalassemia)/.test(q)) {
      return `
        <strong>🏠 Patna Home Collection &amp; Prescription Help:</strong><br>
        ${senLabKnowledge.homePhlebotomy}.<br>
        <div style="margin-top:4px;font-size:0.75rem;color:#475569;">Aap doctor ke prescription ke tests ka naam yahin chat me likh sakte hain (jaise <em>CBC, LFT, KFT, Thyroid</em>) — main turant rate aur prep bata dunga!</div>
        <div class="sen-ai-item-actions" style="margin-top:6px;">
          <button type="button" class="sen-ai-action-chip primary" onclick="openBookingModal('Home Sample Collection', 0)"><i class="fas fa-envelope"></i> Book Home Visit (Email)</button>
          <a href="service-centres.html" class="sen-ai-action-chip"><i class="fas fa-map-marker-alt"></i> Service Points</a>
        </div>
      `;
    }

    // 7. Fasting, Preparation & Reports
    if (/(fasting|khali pet|prep|preparation|report|pdf|kaise milega|medicine|tablet|urine sample)/.test(q)) {
      return `
        <strong>🍽️ Pre-Test Preparation &amp; Digital Reports:</strong>
        <ul style="margin:6px 0 0 14px;padding:0;font-size:0.75rem;line-height:1.45;">
          <li><strong>Fasting Tests (FBS, Lipid, HOMA-IR, Sen 360):</strong> 10–12 ghante ka overnight fast rakhein (sirf saaf paani pi sakte hain; tea/coffee/milk avoid karein; max 14 hrs).</li>
          <li><strong>Medication Timing:</strong> Thyroid ki goli subah blood sample dene ke <em>baad</em> lein.</li>
          <li><strong>Urine/Culture:</strong> Subah ka pehla midstream urine sterile container me (antibiotics shuru karne se pehle).</li>
          <li><strong>Reports:</strong> QR-coded digitally verified PDF directly <strong>WhatsApp</strong> &amp; SMS par milti hai (Same Day for most tests).</li>
        </ul>
      `;
    }

    // 8. 2027 Holidays
    if (/(holiday|chutti|calendar|2027|band)/.test(q)) {
      return `<strong>📅 Official 2027 Holiday Schedule (Budh Marg Central Lab):</strong><br><div style="margin-top:5px;font-size:0.74rem;line-height:1.45;">${senLabKnowledge.holidays2027.map(h => '&bull; ' + escHtml(h)).join('<br>')}</div><div style="margin-top:5px;font-size:0.68rem;color:#64748B;"><em>Prepared By Date: 01-01-2027 | Approved By: I. Sen</em></div>`;
    }

    // 9. Lab Facilities & 8 Clinical Disciplines
    if (/(facility|facilities|department|discipline|machine|analyzer|nabl|eqap|aiims|barcoding|cold chain|biochemistry|hematology|microbiology|histopathology|cytopathology|molecular|rt-pcr|rtpcr)/.test(q)) {
      return `
        <strong>🔬 Central Facility (10,000+ sq ft) &amp; 8 Clinical Disciplines:</strong>
        <div style="margin-top:5px;font-size:0.73rem;line-height:1.45;">${senLabKnowledge.disciplines.map(d => escHtml(d)).join('<br>')}</div>
        <div style="margin-top:6px;font-size:0.72rem;color:#0C2340;"><strong>Safety &amp; Quality:</strong> 100% Bedside Barcoding (2001), 2°C–8°C Cold Chain, Westgard QC + AIIMS New Delhi &amp; CMC Vellore EQAP, ${senLabKnowledge.accreditations}.</div>
        <div class="sen-ai-item-actions" style="margin-top:6px;"><a href="center-facility.html" class="sen-ai-action-chip"><i class="fas fa-hospital"></i> Explore Center Facility</a></div>
      `;
    }

    // 10. Legacy, Founder, Team, History
    if (/(legacy|history|founder|dilip|sandeep|team|1965|1969|blood bank|about|journey)/.test(q)) {
      return `
        <strong>🏛️ 60+ Years Legacy (Since 1965):</strong><br>
        <div style="font-size:0.75rem;margin-top:4px;line-height:1.45;">
          &bull; <strong>1965:</strong> Dr. Dilip Sen (MBBS 1952, Prince of Wales Medical College) ne Patna me 8x8 room se <em>Senslab</em> shuru kiya.<br>
          &bull; <strong>1969:</strong> Bihar ka pehla privately licensed Blood Bank.<br>
          &bull; <strong>1974 / 1980 / 1984:</strong> Eastern India ka pehla Coulter Counter, BARC Radioisotope Lab, aur Dr. Sandeep Sen ka IBM PC LIMS.<br>
          &bull; <strong>1994 / 2001 / 2020:</strong> Eastern India ki pehli non-govt PCR lab, India me pehli tube barcoding, aur Bihar ki pehli private ICMR COVID-19 RT-PCR lab.<br>
          &bull; <strong>Today:</strong> 3 generations, 15+ Patna centers, NABL MC-6584 &amp; AIIMS EQAP certified.
        </div>
        <div class="sen-ai-item-actions" style="margin-top:6px;">
          <a href="our-team.html" class="sen-ai-action-chip"><i class="fas fa-users"></i> Our Team &amp; Journey</a>
          <a href="about.html" class="sen-ai-action-chip"><i class="fas fa-book-open"></i> 60-Year Timeline</a>
        </div>
      `;
    }

    // 11. Smart Keyword & Fuzzy Search across Packages + Tests + Symptom Mapping
    const synonyms = {
      sugar: ['glucose', 'hba1c', 'diabetes', 'homa'],
      diabetes: ['hba1c', 'glucose', 'diabetes', 'homa'],
      madhumeh: ['hba1c', 'glucose', 'diabetes'],
      heart: ['cardiac', 'lipid', 'troponin', 'nt-probnp', 'hs-crp', 'homocysteine'],
      dil: ['cardiac', 'lipid', 'troponin', 'nt-probnp'],
      cholesterol: ['lipid', 'cholesterol'],
      liver: ['lft', 'liver', 'bilirubin', 'sgpt', 'sgot'],
      jaundice: ['lft', 'liver'],
      piliya: ['lft', 'liver'],
      kidney: ['kft', 'creatinine', 'bun', 'uric', 'electrolytes', 'acr', 'urine'],
      gurda: ['kft', 'creatinine', 'urine'],
      blood: ['cbc', 'hemoglobin', 'anemia', 'thalassemia', 'd-dimer', 'ferritin'],
      khoon: ['cbc', 'anemia', 'ferritin', 'thalassemia'],
      fever: ['cbc', 'culture', 'crp', 'urine'],
      bukhar: ['cbc', 'culture', 'crp', 'urine'],
      joint: ['uric', 'rheumatoid', 'aso', 'vitamin d'],
      ghutna: ['uric', 'rheumatoid', 'vitamin d'],
      allergy: ['ige', 'cbc'],
      infection: ['cbc', 'culture', 'viral', 'urine', 'crp'],
      fatigue: ['cbc', 'thyroid', 'vitamin d', 'vitamin b12', 'ferritin', 'nutrition', 'anemia'],
      weakness: ['cbc', 'thyroid', 'vitamin d', 'vitamin b12', 'ferritin', 'nutrition', 'anemia'],
      kamzori: ['cbc', 'thyroid', 'vitamin d', 'vitamin b12', 'ferritin', 'nutrition', 'anemia'],
      'hair fall': ['thyroid', 'vitamin d', 'vitamin b12', 'ferritin', 'nutrition', 'pcod'],
      thyroid: ['thyroid', 'tsh'],
      women: ['pcod', 'pcos', 'anemia', 'thyroid'],
      period: ['pcod', 'pcos', 'thyroid'],
      hiv: ['viral', 'pac'],
      hepatitis: ['viral', 'lft', 'pac'],
      hcv: ['viral', 'pac'],
      hbsag: ['viral', 'pac'],
      urine: ['urine', 'acr', 'culture'],
      peshab: ['urine', 'acr', 'culture'],
      pancreas: ['lipase', 'amylase'],
      pet: ['lft', 'lipase', 'amylase', 'urine']
    };

    const stopWords = new Set(['ka', 'ki', 'ke', 'kya', 'hai', 'hain', 'ho', 'me', 'mein', 'se', 'ko', 'price', 'rate', 'cost', 'kitna', 'kitne', 'batao', 'bataiye', 'test', 'tests', 'check', 'checkup', 'package', 'chahiye', 'karna', 'karwana', 'krwana', 'about', 'for', 'the', 'is', 'in', 'of', 'and', 'please', 'pls', 'give', 'show']);
    const tokens = q.replace(/[^a-z0-9\s-]/g, ' ').split(/\s+/).filter(w => w.length >= 2 && !stopWords.has(w));
    const expanded = new Set(tokens);
    tokens.forEach(tok => {
      if (synonyms[tok]) synonyms[tok].forEach(s => expanded.add(s));
    });
    Object.keys(synonyms).forEach(k => {
      if (q.includes(k)) synonyms[k].forEach(s => expanded.add(s));
    });

    const searchTerms = Array.from(expanded);

    const matchedPackages = packageDatabase.filter(p => {
      const hay = `${p.name} ${p.category} ${p.summary} ${p.keywords.join(' ')}`.toLowerCase();
      return searchTerms.some(term => hay.includes(term));
    });

    const matchedTests = testDatabase.filter(t => {
      const hay = `${t.name} ${t.cat} ${t.sample}`.toLowerCase();
      return searchTerms.some(term => hay.includes(term));
    });

    if (matchedPackages.length > 0 || matchedTests.length > 0) {
      let reply = '';
      if (matchedPackages.length > 0) {
        reply += `<strong>📦 Matching Health Packages (${matchedPackages.length}):</strong>` + buildPackageCards(matchedPackages.slice(0, 4));
      }
      if (matchedTests.length > 0) {
        reply += `<div style="margin-top:${matchedPackages.length ? '8px' : '0'};"><strong>🧪 Matching Individual Tests (${matchedTests.length}):</strong></div>` + buildTestCards(matchedTests, 6);
      }
      reply += `<div style="margin-top:6px;font-size:0.68rem;color:#64748B;">*Note: This information is general. Clinical interpretation and medical decisions should be discussed with your treating physician.</div>`;
      return reply;
    }

    // Fallback reply
    return `
      Mujhe "${escHtml(rawQuery)}" ke liye exact match nahi mila, par main aapki in cheezon me madad kar sakta hoon:<br>
      <div style="margin-top:5px;font-size:0.75rem;">
        &bull; Kisi bhi test ka naam likhein (jaise <em>CBC, KFT, LFT, Lipid, HbA1c, Thyroid, Vitamin D, Ferritin, Urine</em>)<br>
        &bull; Packages poochein (<em>Sen 360, Cardiac, Diabetes, PCOD, Anemia, PAC, Thalassemia</em>)<br>
        &bull; Ya hamare Budh Marg desk par call/WhatsApp karein: <strong>${senLabKnowledge.phone}</strong> / <strong>${senLabKnowledge.whatsapp}</strong>.
      </div>
      <div class="sen-ai-item-actions" style="margin-top:7px;">
        <button type="button" class="sen-ai-action-chip primary" onclick="openBookingModal('Custom Diagnostic Inquiry', 0)"><i class="fas fa-calendar-check"></i> Request Custom Quote</button>
        <a href="tel:+917481953528" class="sen-ai-action-chip"><i class="fas fa-phone-alt"></i> Call Lab Desk</a>
        <a href="https://wa.me/917481955502?text=Hello%20Sen%20Diagnostics%2C%20I%20need%20help%20with%20test%20information." target="_blank" rel="noopener noreferrer" class="sen-ai-action-chip whatsapp"><i class="fab fa-whatsapp"></i> Chat on WhatsApp</a>
      </div>
    `;
  }

  function handleQuery(text) {
    const clean = text.trim();
    if (!clean) return;
    appendUserMessage(clean);
    setTimeout(() => {
      appendBotMessage(getBotReply(clean));
    }, 220);
  }

  function toggleChat(forceState) {
    const shouldOpen = typeof forceState === 'boolean' ? forceState : !chatWin.classList.contains('open');
    chatWin.classList.toggle('open', shouldOpen);
    launcher.classList.toggle('is-hidden', shouldOpen);
    if (tooltip) tooltip.style.display = shouldOpen ? 'none' : '';
    if (shouldOpen) {
      setTimeout(() => {
        messagesBox.scrollTop = messagesBox.scrollHeight;
        if (window.innerWidth >= 1024) input.focus();
      }, 180);
    }
  }

  window.openSenAIChat = function(promptQuery = '', directBotHtml = '', userLabel = '') {
    toggleChat(true);
    if (directBotHtml) {
      if (userLabel) appendUserMessage(userLabel);
      appendBotMessage(directBotHtml);
    } else if (promptQuery) {
      handleQuery(promptQuery);
    }
  };

  input.addEventListener('focus', () => {
    setTimeout(() => {
      messagesBox.scrollTop = messagesBox.scrollHeight;
    }, 280);
  });

  // Resize chat cleanly above iPhone / Android virtual keyboard using visualViewport
  if (window.visualViewport) {
    const syncViewportHeight = () => {
      if (window.innerWidth >= 1024 || !chatWin.classList.contains('open')) return;
      const vh = window.visualViewport.height;
      chatWin.style.maxHeight = `${Math.max(260, vh - 24)}px`;
      messagesBox.scrollTop = messagesBox.scrollHeight;
    };
    window.visualViewport.addEventListener('resize', syncViewportHeight);
  }

  toggleBtn.addEventListener('click', () => toggleChat());
  if (tooltip) tooltip.addEventListener('click', () => toggleChat(true));
  closeBtn.addEventListener('click', () => toggleChat(false));
  resetBtn.addEventListener('click', showWelcome);

  chipsBar.querySelectorAll('.sen-ai-quick-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      handleQuery(chip.getAttribute('data-q') || chip.textContent);
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = input.value;
    input.value = '';
    handleQuery(val);
  });

  showWelcome();
}

/* ==========================================================================
   11. iOS Safari & Android Hero Video Autoplay Helper
   ========================================================================== */
function initHeroVideo() {
  const video = document.getElementById('hero-doctor-video');
  if (!video) return;

  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;
  video.setAttribute('playsinline', '');
  video.setAttribute('webkit-playsinline', '');

  const tryPlay = () => {
    const p = video.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {});
    }
  };

  tryPlay();
  video.addEventListener('loadedmetadata', tryPlay, { once: true });
  document.addEventListener('touchstart', () => {
    if (video.paused) tryPlay();
  }, { once: true, passive: true });
}

/* ==========================================================================
   12. Patna Network Interactive Map & Google Maps Profile Controller
   ========================================================================== */
const SEN_GOOGLE_MAP_CENTRES = [
  { sl: 1, key: 'Budh Marg', name: 'Sen Diagnostics – Budh Marg', category: 'Main Laboratory', url: 'https://www.google.com/maps/search/?api=1&query=Sen+Diagnostics+Budh+Marg+Patna' },
  { sl: 2, key: 'Patliputra', name: 'Sen Diagnostics – Pataliputra', category: 'Collection Centre', url: 'https://share.google/ymDcVgrMTR7cgngH5' },
  { sl: 3, key: 'Patna City', name: 'Sen Diagnostics – Patna City', category: 'Collection Centre', url: 'https://share.google/fnTYFJI4w0leI6uC5' },
  { sl: 4, key: 'Mithapur', name: 'Sen Diagnostics – Mithapur', category: 'Collection Centre', url: 'https://maps.app.goo.gl/EcENHGQNzQrW1su19' },
  { sl: 5, key: 'Khagaul', name: 'Sen Diagnostics – Khagaul', category: 'Collection Centre', url: 'https://share.google/2upA6ImTGAf4tAibD' },
  { sl: 6, key: 'Phulwari Sharif', name: 'Sen Diagnostics – Phulwarisharif', category: 'Collection Centre', url: 'https://share.google/miNPrjAq7KMphjn4A' },
  { sl: 7, key: 'Anisabad', name: 'Sen Diagnostics – Anisabad', category: 'Collection Centre', url: 'https://share.google/eTBXPe2q07BzRq4qX' },
  { sl: 8, key: 'Ramnagari More', name: 'Sen Diagnostics – Ramnagri', category: 'Collection Centre', url: 'https://maps.app.goo.gl/281tbnvCuKW4dp3Y6' },
  { sl: 9, key: 'Kankarbagh', name: 'Sen Diagnostics – Kankarbagh', category: 'Collection Centre', url: 'https://maps.app.goo.gl/z5iNrKkyv8R77je8A' },
  { sl: 10, key: 'Boring Canal Road', name: 'Sen Diagnostics – Boring Canal Road', category: 'Collection Centre', url: 'https://share.google/EjzJFdJlvhRckuYUo' },
  { sl: 11, key: 'Raja Bazar', name: 'Sen Diagnostics – Raja Bazar', category: 'Collection Centre', url: 'https://share.google/EmpmdCG5rGvne0Hhx' },
  { sl: 12, key: 'Rajendra Nagar', name: 'Sen Diagnostics – Rajendra Nagar', category: 'Collection Centre', url: 'https://maps.app.goo.gl/Q5uXKur39njuohBs7' },
  { sl: 13, key: 'Gola Road', name: 'Sen Diagnostics – Gola Road', category: 'Collection Centre', url: 'https://share.google/oQUpAwZRoLKHGPKmV' }
];

function initPatnaMapNetwork() {
  const card = document.getElementById('patna-collection-map-card');
  if (!card) return;

  const status = document.getElementById('patna-map-status');
  const pinLabel = document.getElementById('patna-open-pin-label');
  const pinLink = document.getElementById('patna-open-pin-link');
  const mainUrl = SEN_GOOGLE_MAP_CENTRES[0].url;
  const triggers = card.querySelectorAll('[data-city]');

  function setPinCta(anchorEl, url, text) {
    if (!anchorEl) return;
    anchorEl.href = url;
    const span = anchorEl.querySelector('span');
    if (span) span.textContent = text;
  }

  function selectCity(name) {
    triggers.forEach(el => {
      el.classList.toggle('is-active', el.getAttribute('data-city') === name);
    });

    const match = SEN_GOOGLE_MAP_CENTRES.find(c => c.key === name);
    if (status) {
      if (name === 'Budh Marg') {
        status.textContent = 'Sen Diagnostics, Buddh Marg, opp. ISKCON Temple (Main Laboratory)';
      } else if (match) {
        status.textContent = `${name} • Tap pin or button below to open Google Maps`;
      } else {
        status.textContent = `${name} • Service Coverage Area (Call +91 74819 53528)`;
      }
    }

    if (pinLink && pinLabel) {
      if (match) {
        pinLabel.textContent = match.name;
        setPinCta(pinLink, match.url, match.key === 'Budh Marg' ? 'Open Main Lab Maps' : `Open ${match.key} Maps`);
      } else {
        pinLabel.textContent = `${name} • Service Coverage Area (Main Lab: Budh Marg, Patna)`;
        setPinCta(pinLink, mainUrl, 'Open Main Lab Maps');
      }
    }
  }

  triggers.forEach(el => {
    el.addEventListener('mouseenter', () => selectCity(el.getAttribute('data-city')));
    el.addEventListener('click', () => selectCity(el.getAttribute('data-city')));
  });
}
