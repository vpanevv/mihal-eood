import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowIcon } from './Icons'
import { xsFor } from '../data/gallery'
import { PRODUCTS, type Product } from '../data/products'
import { SERVICES, type Service } from '../data/services'
import { useInquiryList } from '../utils/inquiryList'

/** The materials, in the order of the Products page. */
const MATERIAL_ORDER = ['suh-material', 'dyusheme', 'lamperia', 'gredi-talpi', 'slepeni-gredi', 'chelni-daski']
const MATERIALS = MATERIAL_ORDER.map((id) => PRODUCTS.find((p) => p.id === id)).filter((p): p is Product => Boolean(p))

/**
 * The processing steps in the order they are done at the yard. Whatever the
 * visitor ticks, and in whatever order, the route follows this one.
 */
const STEP_ORDER = ['sushene', 'klinozabene', 'rendosvane', 'shlayfane', 'impregnirane', 'boyadisvane']
/** Drying is the base of dry timber, so it is always on the route and cannot be unticked. */
const ALWAYS = 'sushene'

/** What each step says: on its tick box (`hint`) and on the route (`note`). */
const STEP_TEXT: Record<string, { hint: string; note: string; label?: string }> = {
  sushene: { hint: 'До оптимална влажност', note: 'Камера до 50 м³' },
  klinozabene: { hint: 'Елементи с по-голяма дължина', note: 'Здрави и стабилни елементи' },
  rendosvane: { hint: 'Равна, гладка повърхност', note: 'Точни размери' },
  shlayfane: { hint: 'Без груби участъци', note: 'Гладка повърхност' },
  impregnirane: { hint: 'Защита от влага и вредители', note: 'Защита за години' },
  boyadisvane: { hint: 'Масла на ОСМО', note: 'Масла на ОСМО', label: 'Боядисване (масла ОСМО)' },
}
const STEPS = STEP_ORDER.map((id) => SERVICES.find((s) => s.id === id)).filter((s): s is Service => Boolean(s))

const START = { title: 'Склад в Разлог', note: 'Подбираме материала от базата' }
const END = { title: 'Доставка до обекта', note: 'Със собствен транспорт' }

const PinIcon = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
    <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </svg>
)

/**
 * „Изберете вашия път“: after the story of the wood at the yard, the visitor's
 * own route. They pick a material and the processing they want; the dark card
 * lays the steps out from the yard to their site, and one button opens the
 * inquiry form with the material chosen and the route written in.
 */
export default function RouteBuilder() {
  const [material, setMaterial] = useState<string | null>(null)
  const [picked, setPicked] = useState<string[]>([])
  // The step added last carries a "добавено" tag until the next change.
  const [fresh, setFresh] = useState<string | null>(null)

  const product = MATERIALS.find((p) => p.id === material) ?? null
  const steps = STEPS.filter((s) => s.id === ALWAYS || picked.includes(s.id))
  const count = steps.length + 2

  const toggle = (id: string) => {
    if (id === ALWAYS) return
    const on = picked.includes(id)
    setPicked((list) => (on ? list.filter((x) => x !== id) : [...list, id]))
    setFresh(on ? null : id)
  }

  const routeText = [START.title, ...steps.map((s) => STEP_TEXT[s.id]?.label ?? s.title), END.title].join(' → ')
  const inquiry = product
    ? `/contacts?material=${product.id}&route=${encodeURIComponent(`Моят път: ${routeText}.\nРазмери и количество: `)}#inquiry`
    : null

  // On a phone the card sits below the choices: a small bar follows the
  // visitor while they choose, and goes once the card itself is in view.
  const section = useRef<HTMLElement>(null)
  const card = useRef<HTMLDivElement>(null)
  const [inSection, setInSection] = useState(false)
  const [cardSeen, setCardSeen] = useState(false)
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return
    const whole = new IntersectionObserver(([e]) => setInSection(e.isIntersecting))
    // The card counts as seen only once it reaches the upper part of the
    // screen: an edge peeking out behind the call bar is not seeing it.
    const top = new IntersectionObserver(([e]) => setCardSeen(e.isIntersecting), { rootMargin: '0px 0px -40% 0px' })
    if (section.current) whole.observe(section.current)
    if (card.current) top.observe(card.current)
    return () => {
      whole.disconnect()
      top.disconnect()
    }
  }, [])
  const { summary } = useInquiryList()
  const showBar = Boolean(product) && inSection && !cardSeen

  const toCard = () => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    card.current?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' })
  }

  return (
    <section ref={section} aria-labelledby="route-heading" className="bg-timber-ground/70 py-14 md:py-24">
      <div className="mx-auto max-w-[1200px] px-5 md:px-8">
        <header className="reveal text-center">
          <span aria-hidden="true" className="mx-auto block h-[3px] w-12 rounded-full bg-timber-gold" />
          <h2
            id="route-heading"
            className="mt-4 font-display text-[clamp(1.9rem,7vw,3.5rem)] font-bold uppercase leading-[1] text-timber-bark"
          >
            Изберете <span className="text-timber-ember">вашия път</span>
          </h2>
          <p className="mx-auto mt-3 max-w-[60ch] font-sans text-[0.95rem] font-light leading-[1.7] text-timber-bark/75 md:text-base">
            Изберете материал и обработката, която ви трябва — пътят до вашия обект се подрежда сам.
          </p>
        </header>

        <div className="mt-8 grid items-start gap-8 md:mt-12 lg:grid-cols-[1fr_430px] lg:gap-9">
          <div className="reveal min-w-0">
            {/* 1 · Материал: one choice, so radio buttons under the tiles. A
                fieldset is as wide as its content unless told otherwise, and
                the phone's sideways strip of tiles would widen the page. */}
            <fieldset className="min-w-0">
              <legend className="flex items-center gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-timber-bark font-display text-sm font-bold text-timber-sap">
                  1
                </span>
                <span className="font-display text-lg font-bold uppercase tracking-[0.08em] text-timber-bark">Материал</span>
                <span className="font-sans text-[0.85rem] text-timber-bark/60">Какво ви трябва?</span>
              </legend>
              <div className="no-scrollbar -mr-5 mt-3 flex snap-x gap-2.5 overflow-x-auto pb-2 pr-5 pt-2 sm:mr-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:pb-0 sm:pr-0">
                {MATERIALS.map((p) => {
                  const on = p.id === material
                  return (
                    <label key={p.id} className="relative block w-[150px] shrink-0 snap-start cursor-pointer sm:w-auto">
                      <input
                        type="radio"
                        name="route-material"
                        value={p.id}
                        checked={on}
                        onChange={() => setMaterial(p.id)}
                        className="peer sr-only"
                      />
                      <span
                        className={`flex h-16 items-center gap-3 rounded-2xl p-2 transition-shadow duration-200 peer-focus-visible:ring-2 peer-focus-visible:ring-timber-bark ${
                          on
                            ? 'bg-[#fffdf6] shadow-[0_12px_26px_-16px_rgba(127,95,39,0.6)] ring-2 ring-timber-gold'
                            : 'bg-white ring-1 ring-timber-bark/10 hover:ring-timber-gold/60'
                        }`}
                      >
                        {p.photo && (
                          <img
                            src={xsFor(p.photo)}
                            alt=""
                            width={48}
                            height={48}
                            loading="lazy"
                            decoding="async"
                            className="h-12 w-12 shrink-0 rounded-[11px] object-cover"
                          />
                        )}
                        <span className="font-display text-[0.86rem] font-medium uppercase leading-[1.15] tracking-[0.05em] text-timber-bark">
                          {p.short}
                        </span>
                      </span>
                      {on && (
                        <span
                          aria-hidden="true"
                          className="absolute -right-1.5 -top-1.5 flex h-[22px] w-[22px] items-center justify-center rounded-full bg-timber-gold font-sans text-xs font-bold text-timber-bark ring-[3px] ring-[#f2f0e8]"
                        >
                          ✓
                        </span>
                      )}
                    </label>
                  )
                })}
              </div>
            </fieldset>

            {/* 2 · Обработка: any number, so check boxes; drying is fixed on. */}
            <fieldset className="mt-6 min-w-0">
              <legend className="flex items-center gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-timber-bark font-display text-sm font-bold text-timber-sap">
                  2
                </span>
                <span className="font-display text-lg font-bold uppercase tracking-[0.08em] text-timber-bark">Обработка</span>
                <span className="font-sans text-[0.85rem] text-timber-bark/60">Какво да направим с него?</span>
              </legend>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {STEPS.map((s) => {
                  const locked = s.id === ALWAYS
                  const on = locked || picked.includes(s.id)
                  const { Icon } = s
                  return (
                    <label key={s.id} className={`block ${locked ? 'cursor-default' : 'cursor-pointer'}`}>
                      <input
                        type="checkbox"
                        checked={on}
                        disabled={locked}
                        onChange={() => toggle(s.id)}
                        className="peer sr-only"
                        aria-describedby={locked ? 'route-always' : undefined}
                      />
                      <span
                        className={`flex h-16 items-center gap-3 rounded-2xl py-2 pl-3 pr-3.5 transition-shadow duration-200 peer-focus-visible:ring-2 peer-focus-visible:ring-timber-bark ${
                          on ? 'bg-[#fffdf6] ring-2 ring-timber-gold' : 'bg-white ring-1 ring-timber-bark/10 hover:ring-timber-gold/60'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-[7px] border-2 font-sans text-xs font-bold ${
                            locked
                              ? 'border-timber-ember bg-timber-ember text-white'
                              : on
                                ? 'border-timber-gold bg-timber-gold text-timber-bark'
                                : 'border-timber-bark/25'
                          }`}
                        >
                          {on ? '✓' : ''}
                        </span>
                        {s.photo ? (
                          <img
                            src={xsFor(s.photo)}
                            alt=""
                            width={44}
                            height={44}
                            loading="lazy"
                            decoding="async"
                            className="h-11 w-11 shrink-0 rounded-[10px] object-cover"
                          />
                        ) : (
                          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] bg-timber-gold/16 text-timber-ember">
                            <Icon className="h-6 w-6" />
                          </span>
                        )}
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2 font-display text-[0.86rem] font-medium uppercase leading-[1.15] tracking-[0.05em] text-timber-bark">
                            {s.title}
                            {locked && (
                              <span
                                id="route-always"
                                className="rounded-[9px] bg-timber-gold/16 px-1.5 py-1 font-sans text-[0.58rem] font-medium tracking-[0.14em] text-timber-ember"
                              >
                                винаги
                              </span>
                            )}
                          </span>
                          <span className="mt-0.5 block truncate font-sans text-[0.75rem] text-timber-bark/60">
                            {STEP_TEXT[s.id]?.hint}
                          </span>
                        </span>
                      </span>
                    </label>
                  )
                })}
              </div>
            </fieldset>

            <p className="mt-4 font-sans text-[0.82rem] text-timber-bark/60">
              Повече за всяка обработка —{' '}
              <Link
                to="/delivery"
                className="font-medium text-timber-ember underline decoration-timber-ember/40 underline-offset-4 hover:decoration-timber-ember"
              >
                страница „Услуги“ →
              </Link>
            </p>
          </div>

          {/* 3 · Вашият път */}
          <div ref={card} className="reveal lg:sticky lg:top-28">
            <div className="relative overflow-hidden rounded-[28px] bg-timber-bark px-6 pb-6 pt-7 text-white shadow-[0_30px_60px_-30px_rgba(42,32,17,0.8)] md:px-8">
              <span aria-hidden="true" className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-timber-gold/10" />
              <p className="relative font-sans text-[0.68rem] font-medium uppercase tracking-[0.22em] text-timber-sap">Вашият път</p>
              <div aria-live="polite" className="relative">
                <p
                  className={`mt-2.5 font-display text-[1.75rem] font-bold uppercase leading-[1.05] ${product ? 'text-white' : 'text-white/55'}`}
                >
                  {product ? product.name : 'Изберете материал'}
                </p>
                <p className="mt-2 font-sans text-[0.82rem] text-white/60">
                  {product ? `${count} стъпки · от склада до обекта` : 'Пътят ще се подреди тук'}
                </p>
              </div>

              <ol className="relative mt-5">
                {[
                  { id: 'start', title: START.title, note: START.note },
                  ...steps.map((s) => ({ id: s.id, title: s.title, note: STEP_TEXT[s.id]?.note ?? '' })),
                  { id: 'end', title: END.title, note: END.note },
                ].map((n, i, all) => {
                  const end = n.id === 'end'
                  const isNew = n.id === fresh
                  return (
                    <li key={n.id} className={`relative grid grid-cols-[36px_1fr] items-center gap-3.5 pb-3.5 ${isNew ? 'pop-in' : ''}`}>
                      {i < all.length - 1 && (
                        <span
                          aria-hidden="true"
                          className="absolute bottom-0 left-[17px] top-9 w-0.5 bg-gradient-to-b from-timber-gold to-timber-gold/35"
                        />
                      )}
                      <span
                        className={`relative z-[1] flex h-9 w-9 items-center justify-center rounded-full font-display text-base font-bold ${
                          end ? 'bg-white text-timber-bark' : 'bg-timber-gold text-timber-bark'
                        } ${isNew ? 'shadow-[0_0_0_6px_rgba(201,160,90,0.3)]' : ''}`}
                      >
                        {end ? <PinIcon className="h-[18px] w-[18px]" /> : i + 1}
                      </span>
                      <span>
                        <span className="flex items-center gap-2 font-sans text-base font-medium leading-tight text-white">
                          {n.title}
                          {isNew && (
                            <span className="rounded-[9px] bg-timber-sap px-1.5 py-1 font-sans text-[0.58rem] font-medium uppercase tracking-[0.14em] text-timber-bark">
                              добавено
                            </span>
                          )}
                        </span>
                        <span className="mt-0.5 block font-sans text-[0.78rem] leading-snug text-white/60">{n.note}</span>
                      </span>
                    </li>
                  )
                })}
              </ol>

              {inquiry ? (
                <Link to={inquiry} className="btn btn-gold relative mt-2 w-full">
                  Запитване с този път
                  <ArrowIcon className="h-4 w-4" />
                </Link>
              ) : (
                <span
                  aria-disabled="true"
                  className="btn relative mt-2 w-full cursor-not-allowed bg-white/10 text-white/50"
                >
                  Запитване с този път
                  <ArrowIcon className="h-4 w-4" />
                </span>
              )}
              <p className="relative mt-2.5 text-center font-sans text-[0.75rem] text-white/50">
                {product ? 'Отваря формата за запитване с всичко попълнено.' : 'Първо изберете материал.'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Phone: the route follows the visitor while they choose. Above the call
          bar, and above the inquiry pill when that one is showing. */}
      {showBar && product && (
        <div
          className="pop-in fixed inset-x-2.5 z-30 lg:hidden"
          style={{ bottom: `calc(env(safe-area-inset-bottom) + ${summary.used > 0 ? '10' : '5.75'}rem)` }}
        >
          <div className="flex items-center justify-between gap-3 rounded-[22px] bg-timber-bark py-2.5 pl-5 pr-2.5 shadow-[0_16px_30px_-14px_rgba(42,32,17,0.9)] ring-1 ring-inset ring-timber-sap/40">
            <span className="min-w-0">
              <span className="block font-sans text-[0.62rem] font-medium uppercase tracking-[0.18em] text-timber-sap">Вашият път</span>
              <span className="mt-1 block truncate font-display text-[0.95rem] font-bold uppercase text-white">
                {product.short} · {count} стъпки
              </span>
            </span>
            <button
              type="button"
              onClick={toCard}
              className="min-h-[44px] shrink-0 rounded-full bg-timber-gold px-4 font-sans text-[0.68rem] font-medium uppercase tracking-[0.14em] text-timber-bark focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              Виж пътя ↓
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
