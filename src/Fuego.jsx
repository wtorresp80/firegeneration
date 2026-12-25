import { useEffect, useRef } from 'react';

const QUIETO = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * El fuego de FireGeneration (sprites en canvas).
 *  - nivel:   ref de 0 a 1; qué tan avivado está. Se lee en cada cuadro.
 *  - escala:  tamaño de las llamas (1 = portada).
 *  - activo:  false lo detiene.
 *  - tactil:  el fuego sigue el dedo o el mouse dentro de su sección.
 * Se detiene solo cuando no está a la vista, para cuidar la batería.
 */
export default function Fuego({ nivel, escala = 1, activo = true, tactil = false }) {
  const canvasRef = useRef(null);
  const activoRef = useRef(activo);
  const seguirRef = useRef(() => {});

  useEffect(() => {
    activoRef.current = activo;
    seguirRef.current();
  }, [activo]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const zona = canvas.parentElement;
    const ctx = canvas.getContext('2d');
    let animationFrameId = 0;
    let visible = false;
    let ultimo = 0;
    let _w = 0;
    let _h = 0;

    // --- OPTIMIZACIÓN "VIDEOJUEGOS": PRE-RENDER DE SPRITES ---
    const createSprite = (type) => {
      const cvs = document.createElement('canvas');
      const size = 64; 
      cvs.width = size;
      cvs.height = size;
      const c = cvs.getContext('2d');
      const r = size / 2;
      const g = c.createRadialGradient(r, r, 0, r, r, r);

      if (type === 'core') {
        g.addColorStop(0, 'rgba(255,255,215,1)');
        g.addColorStop(0.15, 'rgba(255,245,110,0.9)');
        g.addColorStop(0.38, 'rgba(255,155,15,0.7)');
        g.addColorStop(0.65, 'rgba(205,45,0,0.5)');
        g.addColorStop(1, 'rgba(100,5,0,0)');
      } else if (type === 'base') {
        g.addColorStop(0, 'rgba(255,175,25,0.8)');
        g.addColorStop(0.28, 'rgba(255,95,0,0.7)');
        g.addColorStop(0.58, 'rgba(185,28,0,0.5)');
        g.addColorStop(1, 'rgba(75,5,0,0)');
      } else if (type === 'dark') {
        g.addColorStop(0, 'rgba(220,70,0,0.7)');
        g.addColorStop(0.42, 'rgba(150,18,0,0.5)');
        g.addColorStop(1, 'rgba(40,0,0,0)');
      } else { // ember (chispa)
        g.addColorStop(0, 'rgba(255,210,55,0.8)');
        g.addColorStop(0.45, 'rgba(255,115,0,0.3)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
      }

      c.fillStyle = g;
      c.beginPath();
      c.arc(r, r, r, 0, Math.PI * 2);
      c.fill();
      return cvs;
    };

    const coreSprite = createSprite('core');
    const baseSprite = createSprite('base');
    const darkSprite = createSprite('dark');
    const emberSprite = createSprite('ember');
    // --- FIN OPTIMIZACIÓN ---

    let flames = [];
    let embers = [];
    let t = 0;
    let eTimer = 0;

    const sn = (x) => Math.sin(x * 1.73) * 0.5 + Math.sin(x * 3.07 + 1.2) * 0.3 + Math.sin(x * 0.91 + 2.4) * 0.2;

    const mkFlame = (x, baseY, intensity, isMobile, vigor = 1) => {
      const sz = ((isMobile ? 10 : 16) + Math.random() * intensity * (isMobile ? 38 : 56)) * escala * (0.75 + vigor * 0.25);
      return {
        x: x + (Math.random() - 0.5) * intensity * (isMobile ? 45 : 65) * escala,
        y: baseY + Math.random() * 6,
        vx: (Math.random() - 0.5) * 0.7,
        vy: -(1.2 + Math.random() * intensity * (isMobile ? 5.0 : 6.5)) * escala * vigor,
        size: sz,
        life: 1,
        decay: 0.004 + Math.random() * 0.009,
        phase: Math.random() * Math.PI * 2,
        wAmp: (4 + Math.random() * 14) * escala,
        wFreq: 1.4 + Math.random() * 2.8,
        core: Math.random() < 0.28,
      };
    };

    const mkEmber = (x, y, fuerza = 1) => {
      const spd = (0.6 + Math.random() * 3.2) * fuerza;
      const ang = -Math.PI / 2 + (Math.random() - 0.5) * 1.5 * fuerza;
      return {
        x, y,
        vx: Math.cos(ang) * spd + (Math.random() - 0.5) * 1.0,
        vy: Math.sin(ang) * spd - 0.35,
        life: 1, decay: 0.002 + Math.random() * 0.006,
        size: 0.7 + Math.random() * 2.0, bright: Math.random() < 0.55,
        tx: (Math.random() - 0.5) * 0.05,
        colorRg: Math.floor(120 + Math.random() * 100),
      };
    };

    const N = 28;
    const sources = [];
    for (let i = 0; i < N; i++) {
      const f = i / (N - 1);
      const profile = 0.58 + 0.42 * Math.pow(Math.sin(f * Math.PI), 0.6);
      sources.push({
        frac: f,
        base: profile * (0.82 + Math.random() * 0.18),
        phase: Math.random() * Math.PI * 2,
        fr: 0.7 + Math.random() * 1.5,
        sr: 0.5 + Math.random() * 0.5
      });
    }

    const drawFlame = (p) => {
      const wobX = Math.sin(p.phase + t * p.wFreq) * p.wAmp * (1 - p.life);
      const cx = p.x + wobX;
      const cy = p.y;
      const r = p.size * p.life * 1.2;
      if (r < 0.5) return;

      ctx.globalAlpha = p.life;
      let sprite = darkSprite;
      if (p.core) sprite = coreSprite;
      else if (p.life > 0.55) sprite = baseSprite;

      ctx.drawImage(sprite, cx - r, cy - r, r * 2, r * 2);
    };

    const drawEmber = (e) => {
      const a = e.life;
      ctx.globalAlpha = a;

      if (e.bright) {
        const hr = e.size * 5;
        ctx.drawImage(emberSprite, e.x - hr, e.y - hr, hr * 2, hr * 2);
      }
      
      ctx.beginPath(); 
      ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,${e.colorRg},15,${a.toFixed(2)})`;
      ctx.fill();
    };

    // Dedo o mouse: deja fuego por donde pasa
    const dedo = { x: 0, y: 0, dentro: false, abajo: false };
    let antes = 0;

    const paso = () => {
      t += 0.016; eTimer += 0.016;
      const W = _w, H = _h;
      const avivado = nivel ? nivel.current : 0;
      const vigor = 1 + avivado * 0.75;

      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, W, H);

      const isMobile = W < 680;
      const maxFlames = (isMobile ? 500 : 1100) * (1 + avivado * 0.3);
      const maxEmbers = isMobile ? 260 : 520;
      const alcance = Math.min(H, window.innerHeight * 0.8);

      // Una ráfaga de chispas justo cuando el fuego llega al máximo
      if (avivado >= 1 && antes < 1) for (let i = 0; i < 130; i++) embers.push(mkEmber(Math.random() * W, H - Math.random() * alcance * 0.6, 2.2));
      antes = avivado;

      for (const src of sources) {
        const flicker = 0.62 + 0.38 * sn(t * src.fr + src.phase);
        const intensity = src.base * flicker;
        const x = src.frac * W;

        if (Math.random() < src.sr * intensity * 1.5) {
          flames.push(mkFlame(x, H, intensity, isMobile, vigor));
          if (Math.random() < 0.45 + avivado * 0.4) flames.push(mkFlame(x + (Math.random() - 0.5) * 50, H, intensity * 0.60, isMobile, vigor));
          if (!isMobile && Math.random() < 0.20) flames.push(mkFlame(x + (Math.random() - 0.5) * 80, H, intensity * 0.36, isMobile, vigor));
        }
        if (eTimer > 0.07 && Math.random() < intensity * 0.18 * vigor) {
          embers.push(mkEmber(x + (Math.random() - 0.5) * 35, H - intensity * alcance * 0.80 + Math.random() * 40));
        }
      }
      if (Math.random() < 0.35 * escala) embers.push(mkEmber(Math.random() * W, H - alcance * (0.05 + Math.random() * 0.45)));
      if (eTimer > 0.07) eTimer = 0;

      if (dedo.dentro) {
        const n = dedo.abajo ? 3 : 1;
        for (let i = 0; i < n; i++) flames.push({ ...mkFlame(dedo.x, dedo.y, dedo.abajo ? 0.6 : 0.3, isMobile), decay: 0.018 + Math.random() * 0.02 });
        if (Math.random() < 0.5) embers.push(mkEmber(dedo.x, dedo.y));
      }

      ctx.globalCompositeOperation = 'screen';

      for (let fi = flames.length - 1; fi >= 0; fi--) {
        const p = flames[fi];
        p.life -= p.decay;
        if (p.life <= 0) { flames.splice(fi, 1); continue; }
        p.y += p.vy; p.vy *= 0.993;
        p.x += p.vx + sn(t * 2.1 + p.phase) * 0.4;
        drawFlame(p);
      }

      for (let ei = embers.length - 1; ei >= 0; ei--) {
        const e = embers[ei];
        e.life -= e.decay;
        if (e.life <= 0 || e.y < -40) { embers.splice(ei, 1); continue; }
        e.x += e.vx + Math.sin(t * 1.6 + ei * 0.37) * 0.22;
        e.y += e.vy; e.vy -= 0.018;
        e.vx += e.tx; e.vx *= 0.993;
        drawEmber(e);
      }

      ctx.globalCompositeOperation = 'source-over';

      if (flames.length > maxFlames) flames.splice(0, flames.length - maxFlames);
      if (embers.length > maxEmbers) embers.splice(0, embers.length - maxEmbers);
    };

    const seguir = () => {
      if (activoRef.current && visible && !animationFrameId) animationFrameId = requestAnimationFrame(tick);
    };
    // Máximo 60 pasos por segundo: en pantallas de 120 Hz el fuego conserva su ritmo
    const tick = (ahora) => {
      animationFrameId = 0;
      if (ahora - ultimo > 14) { ultimo = ahora; paso(); }
      seguir();
    };
    seguirRef.current = seguir;

    const ro = new ResizeObserver(() => {
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      if (w === _w && h === _h) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      _w = w;
      _h = h;
      // Con movimiento reducido o en pausa se muestra el fuego, pero quieto
      if (!activoRef.current && w) for (let i = 0; i < 160; i++) paso();
    });
    ro.observe(canvas);
    const io = new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; seguir(); });
    io.observe(canvas);

    const mover = (e) => {
      const r = canvas.getBoundingClientRect();
      dedo.x = e.clientX - r.left;
      dedo.y = e.clientY - r.top;
      dedo.dentro = true;
    };
    const tocar = (e) => {
      if (e.target.closest('a, button')) return;
      mover(e);
      dedo.abajo = true;
      for (let i = 0; i < 26; i++) embers.push(mkEmber(dedo.x, dedo.y, 1.8));
    };
    const soltar = (e) => { dedo.abajo = false; if (e.pointerType !== 'mouse') dedo.dentro = false; };
    const salir = () => { dedo.abajo = false; dedo.dentro = false; };
    if (tactil) {
      zona.addEventListener('pointermove', mover);
      zona.addEventListener('pointerdown', tocar);
      zona.addEventListener('pointerup', soltar);
      zona.addEventListener('pointercancel', salir);
      zona.addEventListener('pointerleave', salir);
    }

    return () => {
      cancelAnimationFrame(animationFrameId);
      ro.disconnect();
      io.disconnect();
      zona.removeEventListener('pointermove', mover);
      zona.removeEventListener('pointerdown', tocar);
      zona.removeEventListener('pointerup', soltar);
      zona.removeEventListener('pointercancel', salir);
      zona.removeEventListener('pointerleave', salir);
    };
  }, [nivel, escala, tactil]);

  return <canvas ref={canvasRef} className="fuego" aria-hidden="true" />;
}

export { QUIETO };
