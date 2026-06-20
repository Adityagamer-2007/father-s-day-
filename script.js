/* ============================================
   Happy Father's Day — Cinematic Tribute
   Vanilla JS: heart particles + floating sparks
   ============================================ */

(() => {
  'use strict';

  /* ---------- Loader ---------- */
  window.addEventListener('load', () => {
    setTimeout(() => {
      const loader = document.getElementById('loader');
      if (loader) loader.classList.add('hide');
    }, 900);
  });

  /* ---------- Modal ---------- */
  const modal = document.getElementById('modal');
  const openBtn = document.getElementById('openLetter');
  const openModal = () => { modal.classList.add('open'); modal.setAttribute('aria-hidden','false'); };
  const closeModal = () => { modal.classList.remove('open'); modal.setAttribute('aria-hidden','true'); };
  openBtn.addEventListener('click', openModal);
  modal.addEventListener('click', e => { if (e.target.dataset.close !== undefined) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

  /* =========================================================
     HEART CANVAS — glowing golden particles forming a heart
     ========================================================= */
  const heartCanvas = document.getElementById('heartCanvas');
  const hctx = heartCanvas.getContext('2d');

  function heartPoint(t, scale) {
    // Parametric heart
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t));
    return { x: x * scale, y: y * scale };
  }

  let heartParticles = [];
  let sparks = [];

  function resizeHeart() {
    const size = heartCanvas.clientWidth;
    const dpr = window.devicePixelRatio || 1;
    heartCanvas.width = size * dpr;
    heartCanvas.height = size * dpr;
    hctx.setTransform(dpr,0,0,dpr,0,0);
    initHeartParticles(size);
  }

  function initHeartParticles(size) {
    heartParticles = [];
    const count = window.innerWidth < 600 ? 180 : 280;
    const scale = size / 40;
    for (let i = 0; i < count; i++) {
      const t = (i / count) * Math.PI * 2;
      const p = heartPoint(t, scale);
      heartParticles.push({
        baseX: p.x, baseY: p.y,
        x: p.x + (Math.random()-.5)*20,
        y: p.y + (Math.random()-.5)*20,
        vx:0, vy:0,
        size: Math.random() * 1.6 + 0.6,
        offset: Math.random() * Math.PI * 2,
        speed: 0.02 + Math.random()*0.02,
        hue: 45 + Math.random()*15
      });
    }
  }

  function drawHeart(time) {
    const w = heartCanvas.clientWidth;
    const h = heartCanvas.clientHeight;
    hctx.clearRect(0,0,w,h);

    const cx = w/2, cy = h/2 + h*0.04;
    const pulse = 1 + Math.sin(time*0.004) * 0.04;

    hctx.save();
    hctx.translate(cx, cy);
    hctx.scale(pulse, pulse);

    // soft glow background
    const grad = hctx.createRadialGradient(0,0,0,0,0,w*0.35);
    grad.addColorStop(0,'rgba(255,215,0,0.15)');
    grad.addColorStop(1,'rgba(255,215,0,0)');
    hctx.fillStyle = grad;
    hctx.fillRect(-w,-h,w*2,h*2);

    for (const p of heartParticles) {
      // gentle oscillation around base position
      const ox = Math.sin(time*p.speed + p.offset) * 2;
      const oy = Math.cos(time*p.speed + p.offset) * 2;
      const x = p.baseX + ox;
      const y = p.baseY + oy;

      const flicker = 0.6 + Math.sin(time*0.01 + p.offset)*0.4;

      hctx.beginPath();
      hctx.fillStyle = `hsla(${p.hue},100%,65%,${0.85*flicker})`;
      hctx.shadowColor = `hsla(${p.hue},100%,60%,1)`;
      hctx.shadowBlur = 12;
      hctx.arc(x, y, p.size, 0, Math.PI*2);
      hctx.fill();

      // occasional spark trail
      if (Math.random() < 0.003) {
        sparks.push({
          x: cx + x*pulse, y: cy + y*pulse,
          vx:(Math.random()-.5)*0.6, vy:(Math.random()-.8)*0.8,
          life:1, size:Math.random()*1.5+0.5, hue:p.hue
        });
      }
    }
    hctx.restore();
  }

  /* =========================================================
     PARTICLE CANVAS — floating golden particles (full screen)
     ========================================================= */
  const pCanvas = document.getElementById('particles');
  const pctx = pCanvas.getContext('2d');
  let floaters = [];

  function resizeParticles() {
    const dpr = window.devicePixelRatio || 1;
    pCanvas.width = window.innerWidth * dpr;
    pCanvas.height = window.innerHeight * dpr;
    pCanvas.style.width = window.innerWidth+'px';
    pCanvas.style.height = window.innerHeight+'px';
    pctx.setTransform(dpr,0,0,dpr,0,0);
    initFloaters();
  }

  function initFloaters() {
    floaters = [];
    const count = window.innerWidth < 600 ? 50 : 90;
    for (let i=0;i<count;i++){
      floaters.push(makeFloater(true));
    }
  }

  function makeFloater(initial) {
    return {
      x: Math.random()*window.innerWidth,
      y: initial ? Math.random()*window.innerHeight : window.innerHeight + 10,
      r: Math.random()*1.6 + 0.4,
      vy: -(Math.random()*0.4 + 0.1),
      vx: (Math.random()-.5)*0.3,
      life: Math.random(),
      ttl: Math.random()*0.005 + 0.001,
      hue: 45 + Math.random()*15
    };
  }

  function drawFloaters() {
    pctx.clearRect(0,0,window.innerWidth, window.innerHeight);

    // sparks (from heart)
    for (let i = sparks.length-1; i>=0; i--) {
      const s = sparks[i];
      s.x += s.vx; s.y += s.vy; s.vy += 0.005; s.life -= 0.015;
      if (s.life<=0){ sparks.splice(i,1); continue; }
      pctx.beginPath();
      pctx.fillStyle = `hsla(${s.hue},100%,70%,${s.life})`;
      pctx.shadowColor = `hsla(${s.hue},100%,60%,1)`;
      pctx.shadowBlur = 10;
      pctx.arc(s.x,s.y,s.size,0,Math.PI*2);
      pctx.fill();
    }

    // floating particles
    for (const f of floaters) {
      f.x += f.vx;
      f.y += f.vy;
      f.life += f.ttl;
      const alpha = Math.sin(f.life*Math.PI) * 0.8;
      pctx.beginPath();
      pctx.fillStyle = `hsla(${f.hue},100%,65%,${Math.max(0,alpha)})`;
      pctx.shadowColor = `hsla(${f.hue},100%,60%,1)`;
      pctx.shadowBlur = 8;
      pctx.arc(f.x,f.y,f.r,0,Math.PI*2);
      pctx.fill();

      if (f.y < -10 || f.life > 1) Object.assign(f, makeFloater(false));
    }
  }

  /* ---------- Loop ---------- */
  function loop(t) {
    drawHeart(t);
    drawFloaters();
    requestAnimationFrame(loop);
  }

  /* ---------- Init ---------- */
  function init() {
    resizeHeart();
    resizeParticles();
    requestAnimationFrame(loop);
  }

  window.addEventListener('resize', () => {
    resizeHeart();
    resizeParticles();
  });

  init();
})();
