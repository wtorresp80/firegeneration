import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export default function Privacidad({ abierta, cerrar }) {
  const ref = useRef(null);
  useEffect(() => {
    if (abierta) ref.current.showModal();
    else if (ref.current.open) ref.current.close();
  }, [abierta]);

  return (
    <dialog ref={ref} className="privacidad" aria-labelledby="titulo-privacidad" onClose={cerrar} onClick={(e) => e.target === ref.current && cerrar()}>
      <div className="relative p-8 md:p-10">
        <button type="button" onClick={cerrar} aria-label="Cerrar política" className="absolute top-3 right-3 p-2 text-[#FFB300] cursor-pointer">
          <X size={28} />
        </button>
            <h2 id="titulo-privacidad" className="font-cinzel-dec text-2xl md:text-3xl font-bold bg-clip-text text-transparent mb-6" style={{ backgroundImage: 'linear-gradient(135deg, #FFB300, #FF6B00)' }}>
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
          <button type="button" onClick={cerrar} className="boton">Cerrar y volver</button>
        </div>
      </div>
    </dialog>
  );
}
