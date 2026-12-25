import { useEffect, useRef } from 'react';

/** Llama a `fn` al desplazarse o cambiar el tamaño, máximo una vez por cuadro. */
export default function useScroll(fn) {
  const guardada = useRef(fn);
  useEffect(() => { guardada.current = fn; });
  useEffect(() => {
    let id = 0;
    const pedir = () => { if (!id) id = requestAnimationFrame(() => { id = 0; guardada.current(); }); };
    guardada.current();
    addEventListener('scroll', pedir, { passive: true });
    addEventListener('resize', pedir);
    return () => {
      cancelAnimationFrame(id);
      removeEventListener('scroll', pedir);
      removeEventListener('resize', pedir);
    };
  }, []);
}
