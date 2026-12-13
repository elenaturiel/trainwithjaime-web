// Planes de precios. Los botones enlazan a /contacto?plan=<id>.
// Los elementos de `features` pueden ser texto o { title, note } (título + frase explicativa debajo).

// ✏️ Editables: plan MVP (precio fundador) y sesión extra.
export const MVP_PRICE = '59,90€'
export const MVP_PRICE_OLD = '64,90€'
export const MVP_SPOTS = 3 // plazas que quedan del precio fundador
export const MVP_BADGE = `Precio fundador · quedan ${MVP_SPOTS} plazas`
export const EXTRA_SESSION_PRICE = '25 €'
// Regla de los descuentos (carné universitario −10%, squad −15% / −25%): se enseña en todas las páginas que los mencionan.
export const DISCOUNT_RULE = 'Los descuentos no son acumulables: se aplica solo uno, el de carné universitario o el de squad.'
// '24,90€' → 24.9
export const num = (s) => parseFloat(String(s).replace(',', '.'))

export const PRICING = [
  {
    id: 'rookie',
    name: 'Rookie',
    tagline: 'Empieza a entrenar con cabeza.',
    price: '24,90€',
    amount: num('24,90€'),
    period: '/mes',
    summary: 'Entrenamiento personalizado y revisión por WhatsApp cada 15 días.',
    cta: 'Empezar con Rookie',
    features: [
      'Plan de entrenamiento personalizado (gym o running, tú eliges)',
      'Actualización cada 4 semanas',
      'Revisión por WhatsApp cada 15 días',
      'Análisis de técnica en vídeo limitado',
      'Comunidad WhatsApp: tips semanales + reto mensual',
    ],
  },
  {
    id: 'allin',
    name: 'All In',
    tagline: 'Entrenamiento + nutrición. Todo dentro.',
    price: '44,90€',
    amount: num('44,90€'),
    period: '/mes',
    featured: true,
    badge: 'El más elegido',
    summary: 'Entrenamiento + nutrición, revisión semanal y videollamada mensual.',
    cta: 'Voy All In',
    features: [
      'Todo lo de Rookie',
      'Plan nutricional para presupuesto de estudiante',
      'Recetas Mercadona, tuppers, comer fuera sin salirte',
      'Revisión semanal por WhatsApp',
      '1 videollamada al mes con Jaime',
      'Análisis de técnica en vídeo ilimitado',
    ],
  },
  {
    id: 'mvp',
    name: 'MVP',
    tagline: 'Jaime contigo en tus entrenos clave. Tú juegas, él te lleva.',
    price: MVP_PRICE,
    amount: num(MVP_PRICE),
    oldPrice: MVP_PRICE_OLD,
    oldAmount: num(MVP_PRICE_OLD),
    period: '/mes',
    badge: MVP_BADGE,
    summary: 'Todo lo de All In + 2 entrenos al mes en directo con Jaime.',
    cta: 'Voy MVP',
    features: [
      {
        title: 'Todo lo de All In',
        note: 'Incluye la videollamada mensual con Jaime para hablar de tu plan y de todo lo que necesites.',
      },
      {
        title: '2 entrenos al mes en directo con Jaime (~1 h cada uno)',
        note: 'Un añadido de este plan: entrenas y Jaime te acompaña por videollamada durante toda la sesión.',
      },
      'En casa o en el gym: tú eliges dónde entrenas',
      'Corrección de técnica, cargas y ritmo en directo',
      'Jaime revisa tu semana antes de cada sesión, para que el tiempo sea solo de entreno',
      {
        title: 'Resumen de cada sesión en la plataforma',
        note: 'Al acabar, tus 3 objetivos hasta la siguiente sesión quedan guardados.',
      },
      {
        title: 'Test inicial y retest cada 4 semanas',
        note: 'Repetimos las pruebas del principio para que veas cuánto has mejorado.',
      },
      'Respuesta prioritaria por WhatsApp',
      'Plazas limitadas',
    ],
    extra: `¿Quieres más? Sesión extra de 1 h con Jaime: ${EXTRA_SESSION_PRICE}.`,
  },
]

// Plan HYROX: precio a consultar con Jaime (es personalizado), por eso va aparte de los planes con precio (y fuera de la tabla comparativa).
// Lleva al formulario de contacto con el plan elegido y el origen "página HYROX".
export const HYROX_PLAN = {
  id: 'hyrox',
  name: 'HYROX',
  tagline: 'Prepara cualquier HYROX en un gimnasio normal, sin material específico.',
  summary: 'Plan HYROX a medida: se consulta con Jaime para hacerlo lo mejor posible.',
  priceLabel: 'A consultar',
  note: 'No es un plan cerrado: Jaime lo hace a tu medida. Lo consultas con él para que quede lo mejor posible para ti (nivel, fecha, cómo quieres competir) y así te dice el precio. La primera asesoría es gratis.',
  cta: 'Consultar mi plan con Jaime',
  features: ['Método HYROX para un gimnasio normal', 'Plan a tu nivel y a tu fecha de carrera', 'Individual, dobles o mixtos'],
  href: '/contacto?plan=hyrox&origen=hyrox',
  more: '/entrenamiento-hyrox',
}

// Tabla comparativa por bloques: true = incluido, false = no incluido, texto = matiz.
export const COMPARE_GROUPS = [
  {
    title: 'Entrenamiento',
    rows: [
      { label: 'Plan de entrenamiento personalizado', note: 'Gym o running, tú eliges.', values: { rookie: true, allin: true, mvp: true } },
      { label: 'Análisis de técnica en vídeo', values: { rookie: 'Limitado', allin: 'Ilimitado', mvp: 'Ilimitado' } },
      { label: 'Test inicial y retest cada 4 semanas', note: 'Repetimos las pruebas del principio para que veas cuánto has mejorado.', values: { rookie: false, allin: false, mvp: true } },
    ],
  },
  {
    title: 'Nutrición',
    rows: [
      { label: 'Plan nutricional', note: 'Pensado para presupuesto de estudiante.', values: { rookie: false, allin: true, mvp: true } },
      { label: 'Recetas Mercadona, tuppers y comer fuera', values: { rookie: false, allin: true, mvp: true } },
    ],
  },
  {
    title: 'Seguimiento con Jaime',
    rows: [
      { label: 'Revisión por WhatsApp', values: { rookie: 'Cada 15 días', allin: 'Semanal', mvp: 'Semanal' } },
      { label: 'Videollamada mensual con Jaime', note: 'Para hablar de tu plan y de todo lo que necesites.', values: { rookie: false, allin: '1 al mes', mvp: '1 al mes' } },
      { label: 'Entrenos en directo con Jaime', note: 'Por videollamada, durante toda la sesión.', values: { rookie: false, allin: false, mvp: '2 al mes (~1 h)' } },
      { label: 'Resumen de cada sesión en la plataforma', note: 'Tus 3 objetivos hasta la siguiente sesión quedan guardados.', values: { rookie: false, allin: false, mvp: true } },
      { label: 'Respuesta prioritaria por WhatsApp', values: { rookie: false, allin: false, mvp: true } },
    ],
  },
  {
    title: 'Comunidad',
    rows: [
      { label: 'Comunidad WhatsApp', note: 'Tips semanales y reto mensual.', values: { rookie: true, allin: true, mvp: true } },
    ],
  },
]
