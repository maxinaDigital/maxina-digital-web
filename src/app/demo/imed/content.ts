/**
 * Contenido del demo de Imed.
 *
 * Todo lo que está entre [corchetes] es un PLACEHOLDER y se resalta en la
 * página para que no se confunda con información real. Reemplázalo con los
 * datos validados por Imed antes de cualquier publicación.
 *
 * Reglas de contenido (salud / COFEPRIS): sin precios ni promociones, sin
 * frases absolutas o comparativas, tono informativo.
 */

/** Número en formato internacional sin "+" ni espacios, p. ej. 524491234567. */
export const WHATSAPP_NUMBER = '520000000000'; // [Número de WhatsApp]
export const WHATSAPP_MESSAGE = 'Hola, me gustaría agendar un estudio en Imed.';
export const whatsappUrl = (message: string = WHATSAPP_MESSAGE) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

const MAP_QUERY =
  'Hospital San Marcos, Av. Valle del Morcinique 309, Canteras de Santa Imelda, 20218 Aguascalientes, Ags.';

export const CONTACT = {
  locationNote: 'Dentro del Hospital San Marcos',
  address:
    'Av. Valle del Morcinique 309, Canteras de Santa Imelda, Pirules, C.P. 20218, Aguascalientes, Ags.',
  phone: '449 850 2930',
  phoneHref: 'tel:+524498502930',
  whatsappLabel: '[WhatsApp]',
  email: '[correo@imed.mx]',
  // Según la ficha de Google Maps. Confirmar si es el horario de Imed o el del hospital.
  hours: [{ days: 'Todos los días', time: 'Abierto las 24 horas' }],
  mapEmbedUrl: `https://www.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&output=embed`,
  mapLinkUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(MAP_QUERY)}`,
};

export const LEGAL = {
  privacyUrl: '#', // [Enlace al aviso de privacidad]
  sanitaryResponsible: '[Nombre del responsable sanitario]',
  sanitaryResponsibleId: '[Cédula profesional]',
  sanitaryLicense: '[Número de licencia sanitaria]',
  advertisingPermit: '[Número de permiso de publicidad COFEPRIS]',
};

export const SOCIAL: { name: string; href: string }[] = [
  { name: 'Facebook', href: '#' }, // [Enlace a Facebook]
  { name: 'Instagram', href: '#' }, // [Enlace a Instagram]
];

export type ServiceIcon =
  | 'xray'
  | 'ultrasound'
  | 'mammo'
  | 'ct'
  | 'mri'
  | 'dexa'
  | 'report';

export const SERVICES: { icon: ServiceIcon; name: string; desc: string }[] = [
  {
    icon: 'xray',
    name: 'Rayos X digital',
    desc: 'Radiografía digital de tórax, huesos, articulaciones y abdomen, con imágenes disponibles para su interpretación.',
  },
  {
    icon: 'ultrasound',
    name: 'Ultrasonido',
    desc: 'Estudios generales (abdominal, pélvico, tiroides, partes blandas), obstétricos y Doppler para valorar el flujo sanguíneo.',
  },
  {
    icon: 'mammo',
    name: 'Mastografía',
    desc: 'Estudio de imagen de la mama para detección y seguimiento, realizado por personal capacitado.',
  },
  {
    icon: 'ct',
    name: 'Tomografía computarizada',
    desc: 'Imágenes en cortes del cuerpo, simples o con medio de contraste, según la indicación de su médico.',
  },
  {
    icon: 'mri',
    name: 'Resonancia magnética',
    desc: 'Estudio sin radiación ionizante que utiliza un campo magnético para obtener imágenes detalladas de tejidos blandos.',
  },
  {
    icon: 'dexa',
    name: 'Densitometría ósea',
    desc: 'Medición de la densidad mineral ósea, útil en la valoración y seguimiento de la salud de los huesos.',
  },
  {
    icon: 'report',
    name: 'Interpretación por médico radiólogo',
    desc: 'Cada estudio se acompaña de un reporte elaborado por un médico especialista en radiología e imagen.',
  },
];

/** Indicaciones genéricas — PENDIENTES DE VALIDACIÓN MÉDICA por la Dra. */
export const PREPARATION_GENERAL = [
  'Traiga su orden médica y una identificación oficial.',
  'Si cuenta con estudios previos relacionados, tráigalos para comparación.',
  'Llegue 15 minutos antes de su cita.',
  'Informe al personal si está o podría estar embarazada.',
];

export const PREPARATION: { study: string; items: string[] }[] = [
  {
    study: 'Rayos X digital',
    items: [
      'Por lo general no requiere preparación especial.',
      'Use ropa cómoda y evite objetos metálicos (joyería, cinturones, broches).',
      'Algunos estudios de abdomen pueden requerir preparación; consúltelo al agendar.',
    ],
  },
  {
    study: 'Ultrasonido',
    items: [
      'Abdominal: ayuno de [6 a 8] horas.',
      'Pélvico: acudir con la vejiga llena; tomar [1 litro] de agua [1 hora] antes y no orinar.',
      'Obstétrico: la preparación depende de las semanas de embarazo; consúltelo al agendar.',
      'Doppler y otras regiones: por lo general no requieren preparación.',
    ],
  },
  {
    study: 'Mastografía',
    items: [
      'El día del estudio no aplique desodorante, talco, cremas ni perfume en axilas y pecho.',
      'Se sugiere agendar fuera de los días previos a la menstruación, cuando las mamas suelen estar más sensibles.',
      'Traiga mastografías o ultrasonidos de mama anteriores, si los tiene.',
    ],
  },
  {
    study: 'Tomografía computarizada',
    items: [
      'Simple: por lo general no requiere ayuno.',
      'Con contraste: ayuno de [4 a 6] horas y estudio reciente de creatinina.',
      'Informe si tiene alergias, diabetes, enfermedad renal o si toma metformina.',
      'Retire objetos metálicos de la zona a estudiar.',
    ],
  },
  {
    study: 'Resonancia magnética',
    items: [
      'Informe si tiene marcapasos, implantes, prótesis, clips quirúrgicos o fragmentos metálicos.',
      'Retire joyería, relojes, tarjetas y cualquier objeto metálico.',
      'Con contraste: ayuno de [4 a 6] horas.',
      'Si padece claustrofobia, coméntelo al agendar.',
    ],
  },
  {
    study: 'Densitometría ósea',
    items: [
      'No tome suplementos de calcio [24 horas] antes del estudio.',
      'Si se realizó un estudio con bario o medio de contraste en los últimos [7 días], indíquelo al agendar.',
      'Use ropa sin partes metálicas.',
    ],
  },
];

export const ABOUT = {
  paragraphs: [
    'Imed es un centro de diagnóstico por imagen ubicado dentro del Hospital San Marcos, en Aguascalientes.Realizamos estudios de imagen con equipo digital y cada resultado es interpretado por un médico radiólogo.',
    'Nuestro equipo está formado por médicos especialistas y personal técnico que acompaña al paciente durante todo el proceso, desde la cita hasta la entrega de resultados. [Texto de presentación a validar por la Dra.]',
  ],
  highlights: [
    { label: 'Atención', value: 'Con cita previa' },
    { label: 'Reportes', value: 'Por médico radiólogo' },
    { label: 'Experiencia', value: '[00] años' },
  ],
  gallery: [
    '[Foto: fachada]',
    '[Foto: recepción]',
    '[Foto: sala de ultrasonido]',
    '[Foto: equipo de rayos X]',
    '[Foto: sala de tomografía]',
    '[Foto: área de espera]',
  ],
};

export const TEAM: {
  name: string;
  role: string;
  license: string;
  specialtyLicense: string;
}[] = [
  {
    name: '[Nombre de la Dra.]',
    role: 'Directora médica · Médica radióloga',
    license: '[00000000]',
    specialtyLicense: '[00000000]',
  },
  {
    name: '[Nombre del médico]',
    role: '[Especialidad]',
    license: '[00000000]',
    specialtyLicense: '[00000000]',
  },
  {
    name: '[Nombre del médico]',
    role: '[Especialidad]',
    license: '[00000000]',
    specialtyLicense: '[00000000]',
  },
];

export const RESULTS_TODAY = [
  'Entrega de estudio y reporte impreso en recepción [en el tiempo indicado al realizar su estudio].',
  'Envío del reporte por correo electrónico [validar disponibilidad].',
  'Su médico tratante puede solicitarnos las imágenes [validar procedimiento].',
];
