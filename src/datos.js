// ============================================================
//  DATOS DE FIREGENERATION: edita aquí y se actualiza la página
// ============================================================

export const reunion = {
  hora: '5:00 pm',
  horaInicio: 17, // en formato 24 h, para la cuenta regresiva
  direccion: 'Cra. 99a #135 - 06, Bogotá',
  mapa: 'https://maps.google.com/?q=Cra.+99a+%23135-06,+Bogotá',

  // Mientras haya receso se muestra este aviso. Al confirmar el regreso, cambia todo el bloque por
  //   receso: null,
  // y la página vuelve a mostrar "Todos los sábados" con la cuenta regresiva.
  receso: {
    titulo: 'Estamos en receso',
    regreso: 'Sábado 6 de febrero',
    nota: 'Fecha por confirmar',
  },
};

export const contacto = {
  whatsapp: 'https://wa.me/573044097579',
  instagram: 'https://www.instagram.com/firegenerationiws?igsh=MWo1Y3VhOW1mamJmMg==',
  correo: 'fireiws@wesleyansuba.org',
  iglesia: 'https://wesleyansuba.org',
};

export const valores = [
  { t: 'Fuego', d: 'Vivimos con pasión por Dios. La tibieza no nos define: somos jóvenes encendidos por el Espíritu.' },
  { t: 'Comunidad', d: 'Nadie camina solo. Somos familia que se sostiene, que celebra y que crece unida.' },
  { t: 'Palabra', d: 'La Biblia es nuestra guía. La estudiamos, la vivimos y la compartimos con el mundo.' },
  { t: 'Misión', d: 'Fuimos llamados a ser sal y luz. Transformamos nuestros barrios, ciudades y naciones.', c: 'Mateo 5:13-14' },
];

export const momentos = [
  { t: 'Alabanza', d: 'Adoramos juntos con todo el corazón.' },
  { t: 'Reflexión', d: 'Una palabra para encender la fe.' },
  { t: 'Dinámica', d: 'Un tiempo para conocernos y compartir.' },
  { t: 'Enseñanza', d: 'Profundizamos en la Biblia y la aplicamos a la vida.' },
];

// 1 Timoteo 4:12
export const ejemplo = ['Palabra', 'Conducta', 'Amor', 'Espíritu', 'Fe', 'Pureza'];
