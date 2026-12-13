// Lógica del test de estudihambre (src/pages/Test.jsx): preguntas, plan recomendado y precio final con descuentos.
// Sin dependencias de React para poder probarla con node. Precios y planes salen de src/data/pricing.js.
// El plan Peak ya no se recomienda (lo retiró Jaime el 16 de noviembre).

import { HYROX_PLAN, PRICING } from '../data/pricing.js'

export const QUESTIONS = [
  {
    id: 'objetivo',
    q: '¿Qué quieres conseguir?',
    options: [
      { v: 'fuerza', label: 'Más peso en la barra', hint: 'Fuerza, músculo, gym' },
      { v: 'running', label: 'Correr más y mejor', hint: 'Bajar tiempos, aguantar más' },
      { v: 'hyrox', label: 'Prepararme un HYROX', hint: 'Individual, parejas o mixtos' },
      { v: 'evento', label: 'Llegar a tope a una prueba', hint: '10K, media maratón, trail…' },
      { v: 'forma', label: 'Ponerme en forma', hint: 'Sentirme mejor, coger hábito' },
    ],
  },
  {
    id: 'comida',
    q: 'Sé sincero: ¿cómo comes ahora mismo?',
    options: [
      { v: 'bien', label: 'Bien, lo tengo controlado' },
      { v: 'regular', label: 'Regular: tuppers de casa y lo que pillo' },
      { v: 'mal', label: 'Estudihambre total: pasta, pizza y lo que caiga' },
    ],
  },
  {
    id: 'nutricion',
    q: '¿Quieres que Jaime te lleve también la nutrición?',
    options: [
      { v: 'si', label: 'Sí, quiero el pack completo' },
      { v: 'nose', label: 'No lo sé, ¿me haría falta?' },
      { v: 'no', label: 'No, solo quiero entrenar' },
    ],
  },
  {
    id: 'seguimiento',
    q: '¿Cuánto seguimiento quieres?',
    options: [
      { v: 'libre', label: 'Voy por libre: con una revisión cada 15 días me vale' },
      { v: 'cerca', label: 'Quiero a Jaime cerca: revisión semanal y videollamada' },
      { v: 'directo', label: 'Quiero a Jaime conmigo en directo en algunos entrenos', hint: '2 entrenos al mes por videollamada' },
    ],
  },
  {
    id: 'amigos',
    q: '¿Vas a entrenar con algún amigo?',
    options: [
      { v: 'no', label: 'No, voy solo' },
      { v: 'uno', label: 'Sí, con un amigo', hint: 'Nos apuntaríamos 2 juntos' },
      { v: 'varios', label: 'Sí, con dos amigos o más', hint: 'Nos apuntaríamos 3 o más juntos' },
    ],
  },
  {
    id: 'carne',
    q: '¿Tienes carné universitario?',
    options: [
      { v: 'si', label: 'Sí, tengo carné', hint: 'Jaime lo verifica cuando habléis' },
      { v: 'no', label: 'No' },
    ],
  },
]

// Con un HYROX por objetivo, el plan es a medida: no hace falta preguntar por comida, nutrición ni seguimiento.
const HYROX_SKIPS = ['comida', 'nutricion', 'seguimiento']
export const visibleQuestions = (answers) =>
  QUESTIONS.filter((q) => !(answers.objetivo === 'hyrox' && HYROX_SKIPS.includes(q.id)))

// Plan recomendado: 'hyrox' | 'mvp' | 'allin' | 'rookie', con los motivos que se enseñan.
export function recommend(a) {
  if (a.objetivo === 'hyrox') {
    return {
      id: 'hyrox',
      reasons: [
        'Quieres preparar un HYROX: tiene su propio plan a medida, para un gimnasio normal.',
        'Individual, parejas o mixtos: lo consultas con Jaime para que quede lo mejor posible para ti.',
      ],
    }
  }
  if (a.seguimiento === 'directo') {
    return {
      id: 'mvp',
      reasons: [
        'Quieres a Jaime contigo en directo: 2 entrenos al mes por videollamada, con corrección de técnica y cargas.',
        'Incluye todo lo de All In: entrenamiento, nutrición, revisión semanal y videollamada mensual.',
      ],
    }
  }
  const reasons = []
  let score = 0
  if (a.nutricion === 'si') ((score += 2), reasons.push('Quieres entrenamiento y nutrición en el mismo plan.'))
  if (a.nutricion === 'nose') score += 1
  if (a.comida === 'mal')
    ((score += 2), reasons.push('Tu alimentación tiene margen de mejora: el plan nutricional marcará la diferencia.'))
  if (a.comida === 'regular') score += 1
  if (a.seguimiento === 'cerca')
    ((score += 2), reasons.push('Buscas seguimiento cercano: revisión semanal y una videollamada al mes.'))
  if (score >= 3) return { id: 'allin', reasons }
  return {
    id: 'rookie',
    reasons: [
      'Quieres centrarte en entrenar con un plan hecho para ti.',
      'Con una revisión cada 15 días tienes el seguimiento que buscas.',
      a.objetivo === 'running' ? 'Plan de running o gym, tú eliges.' : 'Plan de gym o running, tú eliges.',
    ],
  }
}

export const planById = (id) => (id === 'hyrox' ? HYROX_PLAN : PRICING.find((p) => p.id === id))

// Descuentos (los de la web): carné universitario −10% (cualquier plan con precio) y squad −15% (2 personas) / −25% (3 o más),
// este último solo en Rookie y All In (alta conjunta). No se acumulan: se aplica el mayor.
export const SQUAD_PLANS = ['rookie', 'allin']
const SQUAD_PCT = { uno: 15, varios: 25 }
const CARNE_PCT = 10

const euros = (cents) => `${(cents / 100).toFixed(2).replace('.', ',')}€`

export function calcPrice(planId, a) {
  if (planId === 'hyrox') return { consult: true }
  const plan = planById(planId)
  const baseCents = Math.round(plan.amount * 100)
  const squad = SQUAD_PLANS.includes(planId) ? SQUAD_PCT[a.amigos] || 0 : 0
  const carne = a.carne === 'si' ? CARNE_PCT : 0
  const pct = Math.max(squad, carne)
  const kind = pct === 0 ? null : pct === squad ? 'squad' : 'carne'
  const finalCents = Math.round((baseCents * (100 - pct)) / 100)
  return {
    consult: false,
    base: euros(baseCents),
    final: euros(finalCents),
    pct,
    kind,
    // Para avisar de lo que no se aplica: squad pedido en un plan que no lo admite, o los dos descuentos a la vez
    squadNotApplicable: !!SQUAD_PCT[a.amigos] && squad === 0,
    bothTried: squad > 0 && carne > 0,
    period: plan.period,
  }
}

// Mensaje que se manda a Jaime por WhatsApp (y resumen para el email).
export function whatsappText(planName, a) {
  const extras = []
  if (a.amigos === 'uno') extras.push('Iría con un amigo')
  if (a.amigos === 'varios') extras.push('Iría con dos amigos o más')
  if (a.carne === 'si') extras.push('tengo carné universitario')
  const tail = extras.length ? ` ${extras.join(' y ')}.` : ''
  return `Hola Jaime, hice el test de estudihambre y me ha salido que mi plan indicado es ${planName}. ¿Podrías darme más información?${tail}`
}
