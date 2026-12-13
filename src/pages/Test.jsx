import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import PageHero from '../components/PageHero.jsx'
import Button from '../components/Button.jsx'
import { ArrowIcon, CheckIcon } from '../components/Icons.jsx'
import { FORMSPREE_ENDPOINT, PLANS, TEST, WHATSAPP_NUMBER } from '../config.js'
import { DISCOUNT_RULE } from '../data/pricing.js'
import { calcPrice, planById, recommend, visibleQuestions, whatsappText } from '../lib/testPlan.js'

// Test de estudihambre (trainwithjaime.es/test): hasta 6 preguntas → plan recomendado (Rookie, All In, MVP o HYROX),
// precio final con el descuento que toque y contacto directo con Jaime (WhatsApp o email).
// Preguntas, recomendación y cálculo del precio: src/lib/testPlan.js.

const inputCls =
  'w-full rounded-lg border border-line bg-ink px-4 py-3.5 text-fg placeholder:text-muted-2 transition-colors duration-150 hover:border-muted-2 focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand'
const labelCls = 'mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-fg-2'

const SUMMARY_LABELS = {
  objetivo: { fuerza: 'más fuerza', running: 'correr mejor', hyrox: 'prepararse un HYROX', evento: 'llegar a una prueba', forma: 'ponerse en forma' },
  amigos: { no: 'va solo', uno: 'con un amigo (2 personas)', varios: 'con dos amigos o más (3 o más)' },
}

// Contacto directo: botón de WhatsApp con el mensaje ya escrito, o email a Jaime (llega por Formspree y a la hoja de Google).
function ResultContact({ planName, planId, answers, price }) {
  const formRef = useRef(null)
  const [status, setStatus] = useState('idle') // idle | submitting | success | error
  const message = useMemo(() => whatsappText(planName, answers), [planName, answers])
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`

  const priceLine = price.consult
    ? 'Precio: a consultar con Jaime'
    : `Precio estimado: ${price.final}${price.period}${price.pct ? ` (−${price.pct}% ${price.kind === 'squad' ? 'squad' : 'carné universitario'})` : ''}`
  const summary = [
    `Plan recomendado por el test: ${planName}.`,
    priceLine + '.',
    `Quiere: ${SUMMARY_LABELS.objetivo[answers.objetivo] || '—'}. Entrena ${SUMMARY_LABELS.amigos[answers.amigos] || '—'}.`,
    answers.carne === 'si' ? 'Tiene carné universitario (verificar al hablar).' : '',
  ]
    .filter(Boolean)
    .join(' ')

  async function handleSubmit(e) {
    e.preventDefault()
    if (status === 'submitting') return
    setStatus('submitting')
    const fd = new FormData(formRef.current)
    fd.append('plan', PLANS[planId])
    fd.append('recomendacion_test', PLANS[planId])
    fd.append('mensaje', summary)
    fd.append('origen', 'Test de estudihambre')
    fd.append('_subject', `Test de estudihambre: ${fd.get('nombre')} → ${planName}`)
    if (answers.carne === 'si') fd.append('carne_universitario', 'Sí (verificar al hablar)')

    // El servidor (/api/lead) guarda la fila en Google Sheets y manda el aviso por Formspree; si no responde, Formspree directo.
    let sent = false
    try {
      const r = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(fd)),
      })
      sent = r.ok
      if (r.ok && (await r.json().catch(() => null))?.email === false) {
        fetch(FORMSPREE_ENDPOINT, { method: 'POST', headers: { Accept: 'application/json' }, body: fd }).catch(() => {})
      }
    } catch {
      /* sin conexión con el servidor: plan B */
    }
    if (!sent) {
      try {
        sent = (await fetch(FORMSPREE_ENDPOINT, { method: 'POST', headers: { Accept: 'application/json' }, body: fd })).ok
      } catch {
        /* sin red */
      }
    }
    setStatus(sent ? 'success' : 'error')
  }

  return (
    <div className="mt-10 border-t border-line pt-8">
      <h3 className="font-display text-3xl leading-tight md:text-4xl">Habla con Jaime</h3>
      <p className="mt-2 text-fg-2">La primera asesoría es gratis y sin compromiso. Elige cómo prefieres escribirle:</p>

      {/* 1 · WhatsApp, con el mensaje ya escrito */}
      <div className="mt-6 rounded-xl border border-brand/40 bg-brand/5 p-5 md:p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">Lo más rápido</p>
        <p className="mt-2 text-sm text-fg-2">
          Se abre WhatsApp con este mensaje, solo tienes que enviarlo: <em className="text-fg not-italic">“{message}”</em>
        </p>
        <Button href={whatsappUrl} target="_blank" rel="noreferrer" variant="brand" className="mt-4 w-full sm:w-auto">
          Escribir a Jaime por WhatsApp <ArrowIcon className="h-4 w-4" />
        </Button>
      </div>

      {/* 2 · Email */}
      <form ref={formRef} onSubmit={handleSubmit} className="mt-6 rounded-xl border border-line p-5 md:p-6" aria-labelledby="test-email-title">
        <p id="test-email-title" className="text-xs font-semibold uppercase tracking-[0.2em] text-fg-2">
          O déjanos tu email y te escribe él
        </p>
        {status === 'success' ? (
          <p role="status" className="mt-4 flex gap-3 text-fg">
            <CheckIcon className="mt-1 h-5 w-5 shrink-0 text-accent-ink" />
            <span>
              <strong>¡Recibido!</strong> Jaime te escribirá pronto para contarte lo de tu plan {planName}.
            </span>
          </p>
        ) : (
          <>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="t-nombre" className={labelCls}>
                  Nombre
                </label>
                <input id="t-nombre" name="nombre" type="text" required autoComplete="name" className={inputCls} />
              </div>
              <div>
                <label htmlFor="t-email" className={labelCls}>
                  Email
                </label>
                <input id="t-email" name="email" type="email" required autoComplete="email" className={inputCls} />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="t-tel" className={labelCls}>
                  Teléfono <span className="normal-case tracking-normal text-muted-2">(opcional)</span>
                </label>
                <input id="t-tel" name="telefono" type="tel" autoComplete="tel" className={inputCls} />
              </div>
            </div>
            <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

            <label className="mt-5 flex cursor-pointer items-start gap-3">
              <input type="checkbox" name="acepta_privacidad" value="Sí" required className="peer sr-only" />
              <span
                aria-hidden="true"
                className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border border-muted-2 bg-ink text-transparent transition-colors peer-checked:border-accent peer-checked:bg-accent peer-checked:text-on-accent peer-focus-visible:ring-2 peer-focus-visible:ring-brand"
              >
                <CheckIcon className="h-3.5 w-3.5" />
              </span>
              <span className="text-sm text-fg-2">
                He leído y acepto la{' '}
                <Link to="/privacidad" target="_blank" className="font-semibold text-fg underline underline-offset-4 hover:text-accent-ink">
                  política de privacidad
                </Link>
                .
              </span>
            </label>

            {status === 'error' && (
              <p role="alert" className="mt-4 text-sm text-red-500">
                No se ha podido enviar. Prueba otra vez o escríbele por WhatsApp.
              </p>
            )}
            <button
              type="submit"
              disabled={status === 'submitting'}
              className="mt-5 inline-flex items-center justify-center gap-2 rounded-lg border border-fg/25 px-6 py-3.5 text-sm font-semibold uppercase tracking-wider text-fg transition-colors duration-150 hover:border-fg/60 hover:bg-fg/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-60"
            >
              {status === 'submitting' ? 'Enviando…' : 'Enviar a Jaime'}
            </button>
          </>
        )}
      </form>
    </div>
  )
}

export default function Test() {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState({})
  const questions = visibleQuestions(answers)
  const done = step >= questions.length
  const current = questions[step]

  const choose = (v) => {
    setAnswers((a) => ({ ...a, [current.id]: v }))
    setStep((s) => s + 1)
  }
  const restart = () => {
    setAnswers({})
    setStep(0)
  }

  const result = done ? recommend(answers) : null
  const plan = result && planById(result.id)
  const price = result && calcPrice(result.id, answers)

  return (
    <>
      <PageHero align="center" title="¿Qué plan es para ti?">
        {TEST.questions} preguntas, {TEST.duration}. Al final te decimos qué plan te encaja mejor y cuánto te saldría.
      </PageHero>

      <section className="bg-ink py-16 md:py-24">
        <div className="mx-auto max-w-3xl px-5 md:px-8">
          {/* Progreso */}
          <div className="mb-10 flex items-center gap-4">
            <div className="h-1 flex-1 overflow-hidden rounded-full bg-line">
              <motion.div
                className="h-full bg-accent"
                animate={{ width: `${(Math.min(step, questions.length) / questions.length) * 100}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-muted tabular-nums">
              {done ? 'Resultado' : `${step + 1} / ${questions.length}`}
            </span>
          </div>

          <AnimatePresence mode="wait">
            {!done ? (
              <motion.div
                key={current.id}
                initial={{ opacity: 0, x: 32 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -32 }}
                transition={{ duration: 0.25 }}
              >
                <h2 className="font-display text-4xl leading-[1.02] md:text-6xl">{current.q}</h2>
                <div className="mt-8 grid gap-3">
                  {current.options.map((o) => (
                    <motion.button
                      key={o.v}
                      type="button"
                      onClick={() => choose(o.v)}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      className={`flex items-center justify-between gap-4 rounded-xl border bg-panel px-5 py-4 text-left transition-colors duration-150 hover:border-accent hover:bg-panel-2 ${
                        answers[current.id] === o.v ? 'border-accent' : 'border-line'
                      }`}
                    >
                      <span>
                        <span className="block font-semibold text-fg">{o.label}</span>
                        {o.hint && <span className="mt-0.5 block text-sm text-muted">{o.hint}</span>}
                      </span>
                      <ArrowIcon className="h-4 w-4 shrink-0 text-muted" />
                    </motion.button>
                  ))}
                </div>
                {step > 0 && (
                  <button
                    type="button"
                    onClick={() => setStep((s) => s - 1)}
                    className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-muted hover:text-fg"
                  >
                    ← Anterior
                  </button>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="rounded-2xl border border-accent/40 bg-panel p-7 md:p-10"
              >
                <div role="status">
                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent-ink">Tu plan</p>
                  <h2 className="mt-3 font-display text-7xl leading-none md:text-8xl">{plan.name}</h2>
                  <p className="mt-2 text-fg-2">{plan.tagline}</p>
                </div>

                {/* Precio final con el descuento que toque */}
                <div className="mt-6 rounded-xl border border-line bg-ink p-5">
                  {price.consult ? (
                    <>
                      <p className="text-3xl font-light text-fg">
                        A consultar <span className="text-base text-muted">con Jaime</span>
                      </p>
                      <p className="mt-2 text-sm text-muted">
                        Es un plan a medida: Jaime te dice el precio cuando habléis (nivel, fecha de carrera y cómo quieres competir).
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <span className="text-4xl font-light text-fg md:text-5xl">
                          {price.final}
                          <span className="text-base text-muted">{price.period}</span>
                        </span>
                        {price.pct > 0 && (
                          <span className="text-lg text-muted line-through" aria-label={`Precio sin descuento: ${price.base}`}>
                            {price.base}
                          </span>
                        )}
                        {price.pct > 0 && (
                          <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold uppercase tracking-widest text-on-accent">
                            −{price.pct}% {price.kind === 'squad' ? (answers.amigos === 'uno' ? 'con tu amigo' : 'squad') : 'carné universitario'}
                          </span>
                        )}
                      </p>
                      <p className="mt-2 text-sm text-muted">
                        {price.pct > 0
                          ? 'Precio estimado con tu descuento; Jaime lo confirma cuando habléis.'
                          : 'Precio del plan; si tienes algún descuento, Jaime lo aplica cuando habléis.'}
                      </p>
                    </>
                  )}
                </div>

                <ul className="mt-6 space-y-3 border-t border-line pt-6">
                  {result.reasons.map((r) => (
                    <li key={r} className="flex gap-3 text-fg-2">
                      <CheckIcon className="mt-1 h-4 w-4 shrink-0 text-accent-ink" />
                      {r}
                    </li>
                  ))}
                </ul>

                <div className="mt-6 space-y-2 text-sm text-muted">
                  {price.kind === 'squad' && (
                    <p>
                      <strong className="text-fg">Descuento squad:</strong> {answers.amigos === 'uno' ? '−15% cada uno si os apuntáis 2' : '−25% cada uno si os apuntáis 3 o más'},
                      con alta conjunta.
                    </p>
                  )}
                  {!price.consult && (
                    <p>
                      {DISCOUNT_RULE}
                      {price.bothTried && ' Como tienes los dos, aplicamos el mayor.'}
                    </p>
                  )}
                  {price.squadNotApplicable && (
                    <p>El descuento squad es solo para Rookie y All In, así que no se aplica a este plan.</p>
                  )}
                  {price.kind === 'carne' && <p>El −10% con carné universitario lo verifica Jaime cuando habléis.</p>}
                  {result.id === 'hyrox' && (
                    <p>
                      <Link to="/entrenamiento-hyrox" className="font-semibold text-brand underline-offset-4 hover:underline">
                        Ver cómo es el plan HYROX →
                      </Link>
                    </p>
                  )}
                </div>

                <ResultContact planName={plan.name} planId={result.id} answers={answers} price={price} />

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Button to="/precios" variant="secondary">
                    Ver todos los planes
                  </Button>
                  <button
                    type="button"
                    onClick={restart}
                    className="text-xs font-semibold uppercase tracking-[0.2em] text-muted hover:text-fg"
                  >
                    Repetir el test
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
    </>
  )
}
