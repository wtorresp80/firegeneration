import { useEffect, useRef, useState } from 'react';
import { ExternalLink, MapPin, Menu, X } from 'lucide-react';
import Fuego, { QUIETO } from './Fuego.jsx';
import Privacidad from './Privacidad.jsx';
import useScroll from './useScroll.js';
import { contacto, ejemplo, momentos, reunion, valores } from './datos.js';
import './estilos.css';

const enlaces = [
  { name: 'Nosotros', href: '#nosotros' },
  { name: 'Sábados', href: '#sabados' },
  { name: 'Contacto', href: '#contacto' },
];
const externo = { target: '_blank', rel: 'noopener noreferrer' };
const limitar = (n) => Math.max(0, Math.min(1, n));

/* La línea del encabezado es una mecha que se consume a medida que bajas. */
function Encabezado({ abrirMenu }) {
  const mecha = useRef(null);
  useScroll(() => {
    const total = document.documentElement.scrollHeight - innerHeight;
    mecha.current.style.setProperty('--p', limitar(scrollY / total));
  });
  return (
    <header className="encabezado">
      <a href="#inicio" className="marca">FireGeneration</a>
      <nav aria-label="Principal">
        {enlaces.map((e) => <a key={e.name} href={e.href}>{e.name}</a>)}
        <a href={contacto.iglesia} {...externo} className="iglesia">Iglesia <ExternalLink size={14} /></a>
      </nav>
      <button type="button" className="hamburguesa" onClick={abrirMenu} aria-label="Abrir menú"><Menu size={28} /></button>
      <span ref={mecha} className="mecha-tope" aria-hidden="true" />
    </header>
  );
}

function MenuMovil({ abierto, cerrar }) {
  return (
    <div className={`menu ${abierto ? 'abierto' : ''}`} inert={!abierto}>
      <button type="button" onClick={cerrar} aria-label="Cerrar menú"><X size={30} /></button>
      {abierto && !QUIETO && <Fuego escala={0.6} />}
      <nav aria-label="Menú">
        {enlaces.map((e, i) => <a key={e.name} href={e.href} onClick={cerrar} style={{ '--i': i }}>{e.name}</a>)}
        <a href={contacto.iglesia} {...externo} className="iglesia" style={{ '--i': 3 }}>wesleyansuba.org <ExternalLink size={16} /></a>
      </nav>
    </div>
  );
}

const letras = (texto, desde) => [...texto].map((c, i) => <i key={i} style={{ '--i': i + desde }}>{c}</i>);

/* Portada: mantener presionado aviva el fuego. */
function Portada({ activo, alternar }) {
  const nivel = useRef(0);
  const presionado = useRef(false);
  const barra = useRef(null);
  const [encendido, setEncendido] = useState(false);

  useEffect(() => {
    let id = 0;
    let antes = performance.now();
    const cuadro = (t) => {
      const dt = Math.min(0.05, (t - antes) / 1000);
      antes = t;
      const previo = nivel.current;
      nivel.current = limitar(previo + (presionado.current ? dt / 1.5 : -dt / 5));
      if (nivel.current !== previo) barra.current.style.setProperty('--n', nivel.current);
      if (nivel.current >= 1 && previo < 1) {
        setEncendido(true);
        navigator.vibrate?.(40);
      }
      id = requestAnimationFrame(cuadro);
    };
    id = requestAnimationFrame(cuadro);
    const soltar = () => { presionado.current = false; };
    const eventos = ['pointerup', 'pointercancel', 'blur'];
    eventos.forEach((e) => addEventListener(e, soltar));
    return () => { cancelAnimationFrame(id); eventos.forEach((e) => removeEventListener(e, soltar)); };
  }, []);

  const presionar = (e) => { if (!e.target.closest('a, .pausa')) presionado.current = true; };
  const tecla = (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); presionado.current = e.type === 'keydown'; }
  };

  return (
    <section id="inicio" className={`portada ${encendido ? 'encendida' : ''}`} onPointerDown={presionar} onContextMenu={(e) => { if (!e.target.closest('a')) e.preventDefault(); }}>
      <Fuego nivel={nivel} activo={activo} tactil />
      <div className="portada-texto">
        <h1 aria-label="FireGeneration"><span aria-hidden="true">{letras('Fire', 0)}</span><span aria-hidden="true">{letras('Generation', 4)}</span></h1>
        <p className="lema">Una generación encendida por el Espíritu</p>
        <div className="versiculos" aria-live="polite">
          {encendido ? (
            <blockquote key="b" className="nuevo">“…que avives el fuego del don de Dios que está en ti”<cite>2 Timoteo 1:6 (RVR1960)</cite></blockquote>
          ) : (
            <blockquote key="a">“Ninguno tenga en poco tu juventud, sino sé ejemplo de los creyentes en palabra, conducta, amor, espíritu, fe y pureza.”<cite>1 Timoteo 4:12 (RVR1960)</cite></blockquote>
          )}
        </div>
        <div className="acciones">
          <button type="button" ref={barra} className="avivar" onKeyDown={tecla} onKeyUp={tecla}><span>{encendido ? '¡Encendido!' : 'Mantén presionado y aviva el fuego'}</span></button>
          <a href="#sabados" className="enlace">{reunion.receso ? '¿Cuándo nos vemos?' : 'Te esperamos el sábado'}</a>
        </div>
      </div>
      <button type="button" className="pausa" onClick={alternar}>{activo ? 'Pausar fuego' : 'Activar fuego'}</button>
    </section>
  );
}

/* Franja con los seis ejemplos de 1 Timoteo 4:12; se desliza con la página. */
function Franja() {
  const cinta = useRef(null);
  useScroll(() => {
    if (QUIETO) return;
    const y = cinta.current.parentElement.getBoundingClientRect().top;
    cinta.current.style.transform = `translateX(${-Math.max(0, innerHeight - y) * 0.7}px)`;
  });
  return (
    <div className="franja">
      <p className="sr-only">Sé ejemplo en palabra, conducta, amor, espíritu, fe y pureza.</p>
      <div ref={cinta} aria-hidden="true">{[0, 1, 2].map((n) => ejemplo.map((p) => <span key={n + p}>{p}</span>))}</div>
    </div>
  );
}

/* El texto se enciende palabra por palabra al bajar. */
function Encendido({ children }) {
  const ref = useRef(null);
  const palabras = children.split(' ');
  useScroll(() => {
    const r = ref.current.getBoundingClientRect();
    const p = QUIETO ? 1 : limitar((innerHeight * 0.82 - r.top) / (r.height + innerHeight * 0.22));
    const hasta = p * palabras.length;
    [...ref.current.children].forEach((s, i) => s.classList.toggle('on', i < hasta));
  });
  return <p ref={ref} className="encendido">{palabras.map((p, i) => <span key={i}>{p} </span>)}</p>;
}

function Nosotros({ activo }) {
  const [abierto, setAbierto] = useState(0);
  return (
    <section id="nosotros">
      <div className="ancho">
        <h2>Una generación con propósito</h2>
        <Encendido>FireGeneration es el grupo de jóvenes de la Iglesia Wesleyana Suba “Lugar de Provisión y Crecimiento”. Somos jóvenes que creemos en un Dios que todavía hace milagros, que todavía llama, y que todavía transforma vidas.</Encendido>
        <Encendido>Nos reunimos para adorar, crecer en la Palabra y ser una comunidad auténtica donde cada joven se siente amado y valorado. Creemos que la juventud no es una etapa de espera, sino una temporada de fuego y propósito.</Encendido>
      </div>
      <div className="antorchas">
        {valores.map((v, i) => (
          <article key={v.t} className={i === abierto ? 'on' : ''} onClick={() => setAbierto(i)}>
            {i === abierto && <Fuego escala={0.5} activo={activo} />}
            <h3><button type="button" aria-expanded={i === abierto} aria-controls={`valor-${i}`}>{v.t}</button></h3>
            <div id={`valor-${i}`} className="detalle" inert={i !== abierto}><p>{v.d}{v.c && <cite>{v.c}</cite>}</p></div>
          </article>
        ))}
      </div>
    </section>
  );
}

/* Próximo sábado, en hora de Bogotá (UTC-5 todo el año). */
function faltan() {
  const ahora = new Date(Date.now() - 5 * 36e5);
  const meta = new Date(ahora);
  meta.setUTCHours(reunion.horaInicio, 0, 0, 0);
  meta.setUTCDate(meta.getUTCDate() + ((6 - ahora.getUTCDay() + 7) % 7));
  if (meta <= ahora) meta.setUTCDate(meta.getUTCDate() + 7);
  const s = Math.floor((meta - ahora) / 1000);
  return [[Math.floor(s / 86400), 'd'], [Math.floor(s / 3600) % 24, 'h'], [Math.floor(s / 60) % 60, 'min'], [s % 60, 'seg']];
}

function Cuenta() {
  const [partes, setPartes] = useState(faltan);
  useEffect(() => {
    const id = setInterval(() => setPartes(faltan()), 1000);
    return () => clearInterval(id);
  }, []);
  return <div className="cuenta" role="timer" aria-label="Falta para el próximo sábado">{partes.map(([n, t]) => <span key={t}><b>{n}</b>{t}</span>)}</div>;
}

/* La mecha recorre los cuatro momentos de la reunión y los va encendiendo. */
function Sabados() {
  const lista = useRef(null);
  useScroll(() => {
    const r = lista.current.getBoundingClientRect();
    const linea = innerHeight * 0.62;
    lista.current.style.setProperty('--p', QUIETO ? 1 : limitar((linea - r.top) / r.height));
    [...lista.current.querySelectorAll('li')].forEach((li) => li.classList.toggle('on', QUIETO || li.getBoundingClientRect().top + 24 < linea));
  });
  const { receso } = reunion;
  return (
    <section id="sabados">
      <div className="ancho dos">
        <div className="cita">
          <h2>{receso ? receso.titulo : 'Te esperamos el sábado'}</h2>
          {receso ? (
            <><p className="previo">Nos volvemos a ver</p><p className="cuando">{receso.regreso}</p><p className="hora">{reunion.hora}</p><p className="nota">{receso.nota}</p></>
          ) : (
            <><p className="previo">Todos los</p><p className="cuando">Sábados</p><p className="hora">{reunion.hora}</p><Cuenta /></>
          )}
          <a href={reunion.mapa} {...externo} className="lugar"><MapPin size={18} /> {reunion.direccion}</a>
        </div>
        <div>
          <p className="intro">Cada sábado nos encontramos para adorar a Dios, abrir Su Palabra y compartir como familia. Si es tu primera vez, llega tranquilo: no necesitas conocer a nadie.</p>
          <ol ref={lista} className="mecha">
            {momentos.map((m) => <li key={m.t}><h3>{m.t}</h3><p>{m.d}</p></li>)}
            <span className="chispa" aria-hidden="true" />
          </ol>
          <p className="aparte">¿Buscas los horarios de los cultos y demás reuniones de la iglesia? Encuéntralos en <a href={contacto.iglesia} {...externo}>wesleyansuba.org</a>.</p>
        </div>
      </div>
    </section>
  );
}

/* Cierre: el fuego crece a medida que te acercas al final. */
function Contacto({ activo, verPolitica }) {
  const seccion = useRef(null);
  const nivel = useRef(0);
  useScroll(() => {
    const r = seccion.current.getBoundingClientRect();
    nivel.current = limitar((innerHeight - r.top) / r.height) * 0.95;
  });
  return (
    <section id="contacto" ref={seccion}>
      <Fuego nivel={nivel} activo={activo} tactil />
      <div className="ancho">
        <h2>¿Listo para encenderte?</h2>
        <p>Si eres joven y quieres ser parte de una comunidad que te desafíe a crecer, te esperamos. {reunion.receso ? 'Escríbenos y te contamos cuándo volvemos a reunirnos.' : `Escríbenos o visítanos el próximo sábado a las ${reunion.hora}.`}</p>
        <div className="acciones">
          <a href={contacto.whatsapp} {...externo} className="boton">Escríbenos por WhatsApp</a>
          <a href={contacto.instagram} {...externo} className="boton claro">Instagram</a>
        </div>
        <p className="datos"><a href={`mailto:${contacto.correo}`}>{contacto.correo}</a></p>
        <p className="legal">Si nos escribes, usaremos tus datos solo para responderte e informarte sobre FireGeneration. <button type="button" onClick={verPolitica}>Política de privacidad</button></p>
      </div>
    </section>
  );
}

export default function App() {
  const [menu, setMenu] = useState(false);
  const [politica, setPolitica] = useState(false);
  const [activo, setActivo] = useState(!QUIETO);

  useEffect(() => {
    document.body.style.overflow = menu || politica ? 'hidden' : '';
  }, [menu, politica]);

  return (
    <>
      <Encabezado abrirMenu={() => setMenu(true)} />
      <MenuMovil abierto={menu} cerrar={() => setMenu(false)} />
      <main>
        <Portada activo={activo} alternar={() => setActivo((a) => !a)} />
        <Franja />
        <Nosotros activo={activo} />
        <Sabados />
        <Contacto activo={activo} verPolitica={() => setPolitica(true)} />
      </main>
      <footer className="pie">
        <p className="marca">FireGeneration</p>
        <p><a href={contacto.iglesia} {...externo}>Iglesia Wesleyana Suba, Lugar de Provisión y Crecimiento</a></p>
        <p>© 2026 FireGeneration. Todos los derechos reservados. <button type="button" onClick={() => setPolitica(true)}>Política de privacidad</button></p>
      </footer>
      <Privacidad abierta={politica} cerrar={() => setPolitica(false)} />
    </>
  );
}
