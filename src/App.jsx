import React, { useState, useEffect, useRef } from 'react';
import { Menu, X, ExternalLink, MapPin } from 'lucide-react';

// --- COMPONENTE DEL FUEGO (CANVAS OPTIMIZADO PARA MÓVILES - "SPRITES") ---
const FireCanvas = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let _w = 0;
    let _h = 0;

    const resize = () => {
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);
      _w = w;
      _h = h;
    };
    
    resize();
    window.addEventListener('resize', resize);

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

    const mkFlame = (x, baseY, intensity, isMobile) => {
      const sz = (isMobile ? 10 : 16) + Math.random() * intensity * (isMobile ? 38 : 56);
      return {
        x: x + (Math.random() - 0.5) * intensity * (isMobile ? 45 : 65),
        y: baseY + Math.random() * 6,
        vx: (Math.random() - 0.5) * 0.7,
        vy: -(1.2 + Math.random() * intensity * (isMobile ? 5.0 : 6.5)),
        size: sz,
        life: 1,
        decay: 0.004 + Math.random() * 0.009,
        phase: Math.random() * Math.PI * 2,
        wAmp: 4 + Math.random() * 14,
        wFreq: 1.4 + Math.random() * 2.8,
        core: Math.random() < 0.28
      };
    };

    const mkEmber = (x, y) => {
      const spd = 0.6 + Math.random() * 3.2;
      const ang = -Math.PI / 2 + (Math.random() - 0.5) * 1.5;
      return {
        x: x, y: y,
        vx: Math.cos(ang) * spd + (Math.random() - 0.5) * 1.0,
        vy: Math.sin(ang) * spd - 0.35,
        life: 1, decay: 0.002 + Math.random() * 0.006,
        size: 0.7 + Math.random() * 2.0, bright: Math.random() < 0.55,
        tx: (Math.random() - 0.5) * 0.05,
        colorRg: Math.floor(120 + Math.random() * 100) 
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

    const tick = () => {
      animationFrameId = requestAnimationFrame(tick);
      t += 0.016; eTimer += 0.016;
      const W = _w, H = _h;
      
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, W, H);

      const isMobile = W < 680;
      const maxFlames = isMobile ? 500 : 1100;
      const maxEmbers = isMobile ? 200 : 450;

      for (let s = 0; s < sources.length; s++) {
        const src = sources[s];
        const flicker = 0.62 + 0.38 * sn(t * src.fr + src.phase);
        const intensity = src.base * flicker;
        const x = src.frac * W;

        if (Math.random() < src.sr * intensity * 1.5) {
          flames.push(mkFlame(x, H, intensity, isMobile));
          if (Math.random() < 0.45) flames.push(mkFlame(x + (Math.random()-0.5)*50, H, intensity * 0.60, isMobile));
          if (!isMobile && Math.random() < 0.20) flames.push(mkFlame(x + (Math.random()-0.5)*80, H, intensity * 0.36, isMobile));
        }
        if (eTimer > 0.07 && Math.random() < intensity * 0.18) {
          const tipY = H - intensity * H * 0.80 + Math.random() * 40;
          embers.push(mkEmber(x + (Math.random()-0.5)*35, tipY));
        }
      }

      if (Math.random() < 0.35) embers.push(mkEmber(Math.random() * W, H * 0.5 + Math.random() * H * 0.45));
      if (eTimer > 0.07) eTimer = 0;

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
      if (embers.length > maxEmbers)  embers.splice(0, embers.length - maxEmbers);
    };

    tick();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute bottom-0 left-0 w-full h-[80vh] z-[1] pointer-events-none block" />;
};


// --- APLICACIÓN PRINCIPAL ---
export default function App() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);

  // Cerrar menú y evitar scroll cuando está abierto
  useEffect(() => {
    if (isMobileMenuOpen || showPrivacyModal) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }, [isMobileMenuOpen, showPrivacyModal]);

  const navLinks = [
    { name: 'Nosotros', href: '#nosotros' },
    { name: 'Sábados', href: '#sabados' },
    { name: 'Contacto', href: '#contacto' },
  ];

  return (
    <div className="min-h-screen bg-[#0A0805] text-[#F5EFE0] font-sans overflow-x-hidden selection:bg-[#FF6B00]/30 scroll-smooth">
      
      {/* Importación de fuentes y animaciones personalizadas */}
      <style dangerouslySetInnerHTML={{__html: `
        .font-cinzel-dec { font-family: 'Cinzel Decorative', serif; }
        .font-raleway { font-family: 'Raleway', sans-serif; }
        .font-playfair { font-family: 'Playfair Display', serif; }
        
        @keyframes glow-pulse {
          0%   { filter: brightness(1)    drop-shadow(0 0 16px rgba(255,107,0,0.4)); }
          100% { filter: brightness(1.15) drop-shadow(0 0 38px rgba(255,179,0,0.65)); }
        }
        .animate-glow-pulse {
          animation: glow-pulse 3s ease-in-out infinite alternate;
        }
      `}} />

      {/* --- NAVBAR --- */}
      <nav className="fixed top-0 left-0 right-0 z-[200] flex items-center justify-between px-6 md:px-8 py-4 bg-[#0A0805]/95 border-b border-[#FFB300]/10">
        <div className="font-cinzel-dec text-base tracking-[0.04em] bg-gradient-to-br from-[#FFB300] to-[#FF6B00] text-transparent bg-clip-text shrink-0">
          FireGeneration
        </div>

        {/* Desktop Links */}
        <ul className="hidden md:flex gap-7 list-none m-0 p-0">
          {navLinks.map((link) => (
            <li key={link.name}>
              <a href={link.href} className="text-[#B09070] text-[0.8rem] tracking-[0.12em] uppercase font-semibold hover:text-[#FFB300] transition-colors decoration-transparent">
                {link.name}
              </a>
            </li>
          ))}
        </ul>

        {/* Mobile Hamburger Button */}
        <button 
          className="md:hidden flex flex-col justify-center gap-[5px] bg-transparent border-none cursor-pointer p-1 z-[201] text-[#FFB300]"
          onClick={() => setIsMobileMenuOpen(true)}
          aria-label="Menú"
        >
          <Menu size={28} />
        </button>
      </nav>

      {/* --- MOBILE DRAWER (PANTALLA COMPLETA SÓLIDA) --- */}
      {/* Añadimos style={{ backgroundColor: '#0A0805' }} para asegurar que sea sólido 100% */}
      <div 
        className={`md:hidden fixed inset-0 z-[300] bg-black flex flex-col transition-all duration-300 ${isMobileMenuOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'}`}
        style={{ backgroundColor: '#0A0805' }}
      >
        {/* Cabecera del menú móvil */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#FFB300]/10">
          <div className="font-cinzel-dec text-base tracking-[0.04em] bg-gradient-to-br from-[#FFB300] to-[#FF6B00] text-transparent bg-clip-text">
            FireGeneration
          </div>
          <button 
            className="text-[#FFB300] p-1 cursor-pointer"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <X size={30} />
          </button>
        </div>
        
        {/* Enlaces centrales */}
        <div className="flex flex-col items-center justify-center flex-1 gap-8">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              onClick={() => setIsMobileMenuOpen(false)}
              className="font-cinzel-dec text-[1.4rem] text-[#B09070] tracking-[0.08em] hover:text-[#FFB300] transition-colors decoration-transparent"
            >
              {link.name}
            </a>
          ))}
          {/* Enlace a la iglesia (Móvil) */}
          <a href="https://wesleyansuba.org" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-[0.85rem] font-bold tracking-[0.15em] text-[#4DB8E8] mt-4 hover:text-[#FFB300] transition-colors">
            wesleyansuba.org <ExternalLink size={16} />
          </a>
        </div>

        {/* Pie de página del menú móvil (Políticas) */}
        <div className="pb-8 pt-4 flex flex-col items-center gap-4 text-[#F5EFE0]/40 text-[0.7rem] uppercase tracking-widest border-t border-white/5 mx-6">
          <button onClick={() => setShowPrivacyModal(true)} className="hover:text-[#FFB300] transition-colors uppercase tracking-widest bg-transparent border-none">Política de privacidad</button>
        </div>
      </div>

      {/* --- HERO SECTION --- */}
      <section className="relative min-h-screen flex flex-col items-center justify-center text-center px-6 pt-28 pb-20 overflow-hidden font-raleway">
        {/* Hero Background */}
        <div className="absolute inset-0 z-0 bg-[#0A0805]" style={{ background: 'radial-gradient(ellipse 90% 50% at 50% 90%, rgba(180,30,0,0.3) 0%, transparent 70%), #0A0805' }}></div>
        
        <FireCanvas />
        
        {/* Se amplió el max-w a 900px para que el texto grande nunca choque con los bordes del contenedor */}
        <div className="relative z-[5] w-full max-w-[900px] mx-auto">
          <p className="text-[0.65rem] tracking-[0.25em] uppercase text-[#FFB300] font-semibold mb-[1.2rem] flex items-center justify-center gap-[0.8rem]">
            <span className="block w-[28px] h-[1px] bg-[#FFB300] opacity-60"></span>
            Iglesia Wesleyana Suba
            <span className="block w-[28px] h-[1px] bg-[#FFB300] opacity-60"></span>
          </p>
          
          {/* Se ajustó el clamp y el px-[0.4em] para darle todo el espacio necesario a la tipografía sin cortes */}
          <h1 className="font-cinzel-dec text-[clamp(2.2rem,11vw,6.5rem)] font-black leading-[1] tracking-[-0.02em] bg-clip-text text-transparent mb-[0.6rem] animate-glow-pulse px-[0.4em] py-2 overflow-visible" style={{ backgroundImage: 'linear-gradient(160deg, #FFE066 0%, #FFB300 30%, #FF6B00 60%, #CC2200 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Fire<br />Generation
          </h1>
          
          <p className="font-playfair italic text-[clamp(0.95rem,3.5vw,1.4rem)] text-[#F5EFE0]/75 mb-8 max-w-[600px] mx-auto">
            Una generación encendida por el Espíritu
          </p>
          
          <p className="text-[clamp(0.8rem,2.5vw,0.9rem)] text-[#B09070] max-w-[400px] mx-auto mb-10 leading-[1.7] italic px-2">
            "Ninguno tenga en poco tu juventud, sino sé ejemplo de los creyentes en palabra, conducta, amor, espíritu, fe y pureza."
            <cite className="block mt-2 text-[#FFB300] not-italic text-[0.78rem] font-semibold">
              — 1 Timoteo 4:12 (RVR1960)
            </cite>
          </p>
          
          <a href="#sabados" className="inline-block px-8 py-[0.85rem] text-white font-bold text-[0.8rem] tracking-[0.12em] uppercase rounded-sm shadow-[0_4px_20px_rgba(204,34,0,0.5)] transition-transform hover:scale-95 active:scale-95" style={{ background: 'linear-gradient(135deg, #FF6B00, #CC2200)' }}>
            Te esperamos el sábado
          </a>
        </div>

        {/* Church Strip Bottom */}
        <div className="absolute bottom-0 left-0 right-0 z-[6] py-[0.55rem] px-4 flex items-center justify-center gap-2 flex-wrap bg-[#0A0805]/80 border-t border-[#FFB300]/10">
          <span className="text-[0.62rem] tracking-[0.15em] uppercase text-[#4DB8E8] font-semibold whitespace-nowrap">
            Lugar de <strong className="text-[#4DB8E8] font-bold">Provisión</strong> y Crecimiento
          </span>
          <span className="hidden sm:inline text-white/20">|</span>
          <span className="text-[0.62rem] tracking-[0.15em] uppercase text-[#4DB8E8] font-semibold whitespace-nowrap">
            Iglesia Wesleyana Suba
          </span>
        </div>
      </section>

      {/* --- NOSOTROS --- */}
      <section id="nosotros" className="relative px-6 py-20 max-w-[1000px] mx-auto">
        <p className="text-[0.65rem] tracking-[0.3em] uppercase text-[#FF6B00] font-bold mb-3">Quiénes somos</p>
        <h2 className="font-cinzel-dec text-[clamp(1.5rem,5vw,2.6rem)] font-bold mb-5 leading-[1.2] bg-clip-text text-transparent" style={{ backgroundImage: 'linear-gradient(135deg, #FFB300, #FF6B00)' }}>
          Una generación<br />con propósito
        </h2>
        <div className="w-[50px] h-[2px] mb-5" style={{ background: 'linear-gradient(90deg, #FF6B00, #FFB300)' }}></div>
        
        <p className="text-[#F5EFE0]/75 leading-[1.9] text-[0.96rem] mb-4">
          <strong className="text-[#FFB300]">FireGeneration</strong> es el grupo de jóvenes de la Iglesia Wesleyana Suba "Lugar de Provisión y Crecimiento". Somos jóvenes que creemos en un Dios que todavía hace milagros, que todavía llama, y que todavía transforma vidas.
        </p>
        <p className="text-[#F5EFE0]/75 leading-[1.9] text-[0.96rem]">
          Nos reunimos para adorar, crecer en la Palabra y ser una comunidad auténtica donde cada joven se siente amado y valorado. Creemos que la juventud no es una etapa de espera, sino una temporada de fuego y propósito.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mt-10">
          <div className="bg-white/5 border border-[#FF6B00]/10 rounded-sm p-[1.5rem_1.2rem] transition-all duration-300 hover:border-[#FFB300]/40 hover:-translate-y-1">
            <span className="text-[1.8rem] mb-[0.8rem] block">🔥</span>
            <p className="font-cinzel-dec text-[0.82rem] font-bold mb-[0.6rem] bg-clip-text text-transparent" style={{ backgroundImage: 'linear-gradient(135deg, #FFB300, #FF6B00)' }}>Fuego</p>
            <p className="text-[0.83rem] text-[#F5EFE0]/60 leading-[1.65]">Vivimos con pasión por Dios. La tibieza no nos define — somos jóvenes encendidos por el Espíritu.</p>
          </div>
          <div className="bg-white/5 border border-[#FF6B00]/10 rounded-sm p-[1.5rem_1.2rem] transition-all duration-300 hover:border-[#FFB300]/40 hover:-translate-y-1">
            <span className="text-[1.8rem] mb-[0.8rem] block">🤝</span>
            <p className="font-cinzel-dec text-[0.82rem] font-bold mb-[0.6rem] bg-clip-text text-transparent" style={{ backgroundImage: 'linear-gradient(135deg, #FFB300, #FF6B00)' }}>Comunidad</p>
            <p className="text-[0.83rem] text-[#F5EFE0]/60 leading-[1.65]">Nadie camina solo. Somos familia que se sostiene, que celebra y que crece unida.</p>
          </div>
          <div className="bg-white/5 border border-[#FF6B00]/10 rounded-sm p-[1.5rem_1.2rem] transition-all duration-300 hover:border-[#FFB300]/40 hover:-translate-y-1">
            <span className="text-[1.8rem] mb-[0.8rem] block">📖</span>
            <p className="font-cinzel-dec text-[0.82rem] font-bold mb-[0.6rem] bg-clip-text text-transparent" style={{ backgroundImage: 'linear-gradient(135deg, #FFB300, #FF6B00)' }}>Palabra</p>
            <p className="text-[0.83rem] text-[#F5EFE0]/60 leading-[1.65]">La Biblia es nuestra guía. La estudiamos, la vivimos y la compartimos con el mundo.</p>
          </div>
          <div className="bg-white/5 border border-[#FF6B00]/10 rounded-sm p-[1.5rem_1.2rem] transition-all duration-300 hover:border-[#FFB300]/40 hover:-translate-y-1">
            <span className="text-[1.8rem] mb-[0.8rem] block">🌍</span>
            <p className="font-cinzel-dec text-[0.82rem] font-bold mb-[0.6rem] bg-clip-text text-transparent" style={{ backgroundImage: 'linear-gradient(135deg, #FFB300, #FF6B00)' }}>Misión</p>
            <p className="text-[0.83rem] text-[#F5EFE0]/60 leading-[1.65]">Fuimos llamados a ser sal y luz. Transformamos nuestros barrios, ciudades y naciones.</p>
            <p className="text-[0.7rem] text-[#FF6B00] font-semibold tracking-[0.08em] mt-2">Mateo 5:13-14</p>
          </div>
        </div>
      </section>

      {/* --- SÁBADOS: REUNIÓN DE JÓVENES --- */}
      <section id="sabados" className="relative px-6 py-20 border-y border-[#FF6B00]/15" style={{ background: 'linear-gradient(135deg, #150F07, #1A0D00)' }}>
        <div className="max-w-[960px] mx-auto">
          <p className="text-[0.65rem] tracking-[0.3em] uppercase text-[#FF6B00] font-bold mb-3">Reunión de jóvenes</p>
          <h2 className="font-cinzel-dec text-[clamp(1.5rem,5vw,2.6rem)] font-bold mb-5 leading-[1.2] bg-clip-text text-transparent" style={{ backgroundImage: 'linear-gradient(135deg, #FFB300, #FF6B00)' }}>
            Te esperamos<br />el sábado
          </h2>
          <div className="w-[50px] h-[2px] mb-10" style={{ background: 'linear-gradient(90deg, #FF6B00, #FFB300)' }}></div>

          <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] gap-8 md:gap-12 items-start">
            {/* Tarjeta de horario */}
            <div className="text-center bg-[#FF6B00]/10 border border-[#FF6B00]/30 rounded-sm p-8 shadow-[0_0_40px_rgba(255,107,0,0.12)]">
              <span className="block text-[0.7rem] tracking-[0.3em] uppercase text-[#FFB300] font-bold mb-2">Todos los</span>
              <span className="block font-cinzel-dec text-[2.4rem] leading-[1.1] font-black bg-clip-text text-transparent" style={{ backgroundImage: 'linear-gradient(160deg, #FFE066, #FFB300 40%, #FF6B00)' }}>Sábados</span>
              <span className="block font-cinzel-dec text-[1.8rem] text-[#FF6B00] mt-1 mb-5">5:00 pm</span>
              <a href="https://maps.google.com/?q=Cra.+99a+%23135-06,+Bogotá" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#B09070] text-[0.8rem] leading-[1.6] underline underline-offset-[3px] hover:text-[#FFB300] transition-colors">
                <MapPin size={14} className="shrink-0" /> Cra. 99a #135 - 06, Bogotá
              </a>
            </div>

            {/* Qué pasa en la reunión */}
            <div>
              <p className="text-[#F5EFE0]/75 leading-[1.85] text-[0.95rem] mb-6">
                Cada sábado nos encontramos para adorar a Dios, abrir Su Palabra y compartir como familia. Si es tu primera vez, llega tranquilo: no necesitas conocer a nadie.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { n: '01', t: 'Alabanza', d: 'Adoramos juntos con todo el corazón.' },
                  { n: '02', t: 'Reflexión', d: 'Una palabra para encender la fe.' },
                  { n: '03', t: 'Dinámica', d: 'Un tiempo para conocernos y compartir.' },
                  { n: '04', t: 'Enseñanza', d: 'Profundizamos en la Biblia y la aplicamos a la vida.' },
                ].map((m) => (
                  <div key={m.n} className="flex gap-4 items-start bg-white/5 border border-[#FF6B00]/10 rounded-sm p-4">
                    <span className="font-cinzel-dec text-[1.2rem] text-[#FF6B00] leading-none mt-[2px]">{m.n}</span>
                    <div>
                      <p className="font-cinzel-dec text-[0.88rem] font-bold mb-1 text-[#FFB300]">{m.t}</p>
                      <p className="text-[0.82rem] text-[#F5EFE0]/60 leading-[1.55]">{m.d}</p>
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-[#B09070] text-[0.8rem] mt-6">
                ¿Buscas los horarios de los cultos y demás reuniones de la iglesia? Encuéntralos en{' '}
                <a href="https://wesleyansuba.org" target="_blank" rel="noopener noreferrer" className="text-[#4DB8E8] font-semibold hover:text-[#FFB300] transition-colors">wesleyansuba.org</a>.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* --- CONTACTO --- */}
      <section id="contacto" className="relative px-6 py-20">
        <div className="max-w-[680px] mx-auto text-center">
          <p className="text-[0.65rem] tracking-[0.3em] uppercase text-[#FF6B00] font-bold mb-3">Únete</p>
          <h2 className="font-cinzel-dec text-[clamp(1.5rem,5vw,2.6rem)] font-bold mb-5 leading-[1.2] bg-clip-text text-transparent" style={{ backgroundImage: 'linear-gradient(135deg, #FFB300, #FF6B00)' }}>
            ¿Listo para<br />encenderte?
          </h2>
          <div className="w-[50px] h-[2px] mx-auto my-[1.25rem]" style={{ background: 'linear-gradient(90deg, #FF6B00, #FFB300)' }}></div>
          
          <p className="text-[#F5EFE0]/65 leading-[1.85] text-[0.93rem] max-w-[480px] mx-auto mb-6">
            Si eres joven y quieres ser parte de una comunidad que te desafíe a crecer, te esperamos. Escríbenos o visítanos el próximo sábado a las 5:00 pm.
          </p>
          
          <p className="text-[#B09070] text-[0.83rem] mb-2">
            📍 <a href="https://maps.google.com/?q=Cra.+99a+%23135-06,+Bogotá" target="_blank" rel="noopener noreferrer" className="text-[#B09070] underline underline-offset-[3px] hover:text-[#FFB300] transition-colors">Cra. 99a #135 - 06, Bogotá — Iglesia Wesleyana Suba</a>
          </p>
          <p className="text-[#B09070] text-[0.83rem] mb-8">
            ✉️ <a href="mailto:fireiws@wesleyansuba.org" className="text-[#B09070] underline underline-offset-[3px] hover:text-[#FFB300] transition-colors">fireiws@wesleyansuba.org</a>
          </p>
          
          <div className="flex flex-col sm:flex-row justify-center items-center gap-3 mt-8">
            <a 
              href="https://wa.me/573044097579" 
              target="_blank" 
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-[1.4rem] py-[0.75rem] text-white text-[0.75rem] tracking-[0.12em] uppercase font-bold rounded-sm transition-all hover:scale-95"
              style={{ background: 'linear-gradient(135deg, #FF6B00, #CC2200)' }}
            >
              Escríbenos por WhatsApp
            </a>
            <a 
              href="https://www.instagram.com/firegenerationiws?igsh=MWo1Y3VhOW1mamJmMg==" 
              target="_blank" 
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-[1.4rem] py-[0.75rem] border border-[#FFB300]/35 text-[#FFB300] text-[0.75rem] tracking-[0.12em] uppercase font-bold rounded-sm transition-all hover:bg-[#FFB300]/10 hover:border-[#FFB300]"
            >
              Instagram
            </a>
          </div>
          <p className="text-[#F5EFE0]/40 text-[0.72rem] leading-[1.6] mt-6 max-w-[460px] mx-auto">
            Si nos escribes, usaremos tus datos solo para responderte e informarte sobre FireGeneration.{' '}
            <button onClick={() => setShowPrivacyModal(true)} className="underline underline-offset-2 hover:text-[#FFB300] transition-colors bg-transparent border-none cursor-pointer p-0">Política de privacidad</button>
          </p>
        </div>
      </section>

      {/* --- FOOTER --- */}
      <footer className="bg-[#050403] border-t border-[#FF6B00]/10 py-10 px-6 flex flex-col items-center text-center">
        <p className="font-cinzel-dec text-[1.1rem] bg-clip-text text-transparent mb-2" style={{ backgroundImage: 'linear-gradient(135deg, #FFB300, #FF6B00)' }}>
          FireGeneration
        </p>
        <p className="text-[0.7rem] text-[#4DB8E8] tracking-[0.18em] uppercase mb-2">
          Lugar de Provisión y Crecimiento · Iglesia Wesleyana Suba
        </p>
        
        <a href="https://wesleyansuba.org" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-[#4DB8E8] hover:text-[#FFB300] transition-colors text-[0.75rem] font-bold tracking-[0.1em] mb-4">
          wesleyansuba.org <ExternalLink size={14} />
        </a>
        
        <p className="text-[#4DB8E8]/50 text-[0.65rem] tracking-[0.15em] mb-5">
          BOGOTÁ, COLOMBIA
        </p>
        
        <div className="flex flex-col md:flex-row items-center justify-center gap-3 md:gap-6 text-[#F5EFE0]/30 text-[0.7rem] mt-2 w-full">
          <p>© 2026 FireGeneration — Todos los derechos reservados.</p>
          <div className="hidden md:flex text-[#F5EFE0]/20">|</div>
          <div className="flex items-center gap-4">
            <button onClick={() => setShowPrivacyModal(true)} className="hover:text-[#FFB300] transition-colors underline underline-offset-2 bg-transparent border-none cursor-pointer">Política de privacidad</button>
          </div>
        </div>
      </footer>

      {/* --- MODAL DE POLÍTICA DE PRIVACIDAD --- */}
      {showPrivacyModal && (
        <div className="fixed inset-0 z-[500] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0A0805] border border-[#FF6B00]/20 rounded-sm max-w-3xl w-full max-h-[85vh] overflow-y-auto relative shadow-2xl p-8 md:p-10">
            <button 
              onClick={() => setShowPrivacyModal(false)} 
              className="absolute top-4 right-4 text-[#FFB300] hover:text-white transition-colors bg-transparent border-none cursor-pointer"
            >
              <X size={28} />
            </button>
            
            <h2 className="font-cinzel-dec text-2xl md:text-3xl font-bold bg-clip-text text-transparent mb-6" style={{ backgroundImage: 'linear-gradient(135deg, #FFB300, #FF6B00)' }}>
              Política de Tratamiento de Datos Personales
            </h2>
            
            <div className="text-[#F5EFE0]/75 text-[0.9rem] leading-[1.8] space-y-5 font-raleway">
              <p className="text-[#F5EFE0]/50 text-[0.8rem]">Vigente desde el 8 de diciembre de 2026. Ley 1581 de 2012 y Decreto 1074 de 2015 (República de Colombia).</p>
              <p>
                <strong>1. Responsable</strong><br />
                Iglesia Wesleyana Distrito Central, NIT 900.302.800-7, a través de la Iglesia Wesleyana Suba "Lugar de Provisión y Crecimiento" y su ministerio de jóvenes FireGeneration. Domicilio: Bogotá, Colombia. Dirección: Cra. 99a #135 - 06, Bogotá. Correo: fireiws@wesleyansuba.org. Teléfono y WhatsApp: +57 304 409 7579.
              </p>
              <p>
                <strong>2. Qué datos tratamos y para qué</strong><br />
                Esta página no tiene formularios, no usa cookies ni herramientas de análisis o publicidad, y no conecta tu navegador con servicios de terceros: las fuentes tipográficas se sirven desde nuestro propio sitio. Si nos escribes por WhatsApp, Instagram o correo, tratamos los datos que tú nos compartas (por ejemplo, tu nombre, número de teléfono, usuario o correo y el contenido de tu mensaje) únicamente para responderte e informarte sobre las actividades del grupo de jóvenes. No vendemos ni compartimos tus datos con terceros.
              </p>
              <p>
                <strong>3. Alojamiento y enlaces externos</strong><br />
                La página está alojada en Vercel Inc., con servidores fuera de Colombia. Como cualquier servidor web, registra datos técnicos de cada visita (como la dirección IP y el tipo de navegador) por razones de seguridad y funcionamiento; nosotros no usamos esos registros para identificarte. Los botones de WhatsApp, Instagram y Google Maps son enlaces: al abrirlos sales de esta página y se aplican las políticas de privacidad de esos servicios.
              </p>
              <p>
                <strong>4. Datos sensibles y menores de edad</strong><br />
                Escribirnos puede revelar tu interés o tus creencias religiosas, que la ley considera datos sensibles. No estás obligado a compartir datos sensibles y solo los usaremos para responderte. Si eres menor de 18 años, te pedimos que nos contactes con conocimiento de tu padre, madre o acudiente. No publicamos fotografías ni datos de menores de edad sin la autorización de su representante legal.
              </p>
              <p>
                <strong>5. Tus derechos</strong><br />
                Puedes conocer, actualizar y rectificar tus datos; pedir prueba de tu autorización; saber qué uso les hemos dado; revocar la autorización y pedir que los eliminemos; acceder a ellos de forma gratuita; y presentar quejas ante la Superintendencia de Industria y Comercio (SIC).
              </p>
              <p>
                <strong>6. Cómo ejercerlos</strong><br />
                El equipo de liderazgo de FireGeneration atiende las consultas y reclamos. Escríbenos a <a href="mailto:fireiws@wesleyansuba.org" className="text-[#4DB8E8] hover:underline">fireiws@wesleyansuba.org</a> indicando tu nombre, un dato de contacto y lo que solicitas. Las consultas se responden en máximo 10 días hábiles y los reclamos en máximo 15 días hábiles, prorrogables en los términos de la ley.
              </p>
              <p>
                <strong>7. Conservación, visitantes de otros países y cambios</strong><br />
                Conservamos tus datos mientras mantengamos contacto contigo o hasta que pidas su eliminación. Esta política aplica también a quienes visitan la página desde fuera de Colombia, incluida la Unión Europea, y pueden ejercer sus derechos por el mismo correo. Si cambiamos esta política, publicaremos aquí la nueva versión con su fecha.
              </p>
            </div>
            
            <div className="mt-10 text-center">
              <button 
                onClick={() => setShowPrivacyModal(false)} 
                className="px-10 py-3 text-white text-[0.8rem] tracking-widest uppercase font-bold rounded-sm shadow-lg hover:scale-95 transition-transform inline-block border-none cursor-pointer" 
                style={{ background: 'linear-gradient(135deg, #FF6B00, #CC2200)' }}
              >
                Cerrar y Volver
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
