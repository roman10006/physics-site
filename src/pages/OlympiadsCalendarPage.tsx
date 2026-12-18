import { useEffect, useMemo, useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { olympiadsData } from '../data/olympiadsData'
import { OlympiadsTabs } from '../components/OlympiadsTabs'   // ← НОВАЯ СТРОКА
interface SelectOption { value: string; label: string }

const CustomSelect = ({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: SelectOption[] }) => {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onOutside)
    return () => document.removeEventListener('mousedown', onOutside)
  }, [])
  const current = options.find(o => o.value === value)
  return (
    <div className="oly-select" ref={ref}>
      <button type="button" className={`oly-select-btn ${open ? 'oly-select-btn-open' : ''}`} onClick={() => setOpen(!open)}>
        <span>{current ? current.label : ''}</span>
        <span className={`oly-select-arrow ${open ? 'oly-select-arrow-open' : ''}`}>
          <svg width="14" height="9" viewBox="0 0 14 9" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M1 1.5L7 7.5L13 1.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </button>
      {open && (
        <div className="oly-select-dropdown">
          {options.map(o => (
            <button type="button" key={o.value} className={`oly-select-option ${o.value === value ? 'oly-select-option-active' : ''}`} onClick={() => { onChange(o.value); setOpen(false) }}>
              {o.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

interface CalendarEvent { date: string; label: string; olympiadId: number; olympiadTitle: string }

const MONTH_NAMES = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь']
const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']

const eventColor = (label: string) => {
  const l = label.toLowerCase()
  if (l.includes('финал') || l.includes('заключитель')) return 'final'
  if (l.includes('дедлайн') || l.includes('конец')) return 'deadline'
  if (l.includes('регистрац')) return 'reg'
  if (l.includes('результат') || l.includes('апелляц')) return 'results'
  return 'qual'
}

const formatDateRu = (dateStr: string) =>
  new Date(dateStr + 'T00:00:00').toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })

export const OlympiadsCalendarPage = () => {
  const today = new Date()
  const [month, setMonth] = useState(today.getMonth())
  const [year, setYear] = useState(today.getFullYear())
  const [olympiad, setOlympiad] = useState('all')
  const [subject, setSubject] = useState('all')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [applied, setApplied] = useState({ olympiad: 'all', subject: 'all', from: '', to: '' })
  const [selectedDate, setSelectedDate] = useState<string | null>(null)

  useEffect(() => { document.title = 'Календарь олимпиад — Физикум' }, [])

  const allEvents = useMemo<CalendarEvent[]>(() =>
    olympiadsData.flatMap(o => (o.keyDates || []).map(d => ({
      date: d.date, label: d.label, olympiadId: o.id, olympiadTitle: o.title,
    }))), [])

  const olympiadOptions: SelectOption[] = useMemo(() => [
    { value: 'all', label: 'Все олимпиады' },
    ...olympiadsData.map(o => ({ value: String(o.id), label: o.title })),
  ], [])

  const subjectOptions: SelectOption[] = useMemo(() => [
    { value: 'all', label: 'Все предметы' },
    ...Array.from(new Set(olympiadsData.flatMap(o => o.subjects)))
      .sort((a, b) => a.localeCompare(b, 'ru'))
      .map(s => ({ value: s, label: s })),
  ], [])

  const filteredEvents = useMemo(() => allEvents.filter(e => {
    if (applied.olympiad !== 'all' && e.olympiadId !== Number(applied.olympiad)) return false
    if (applied.subject !== 'all') {
      const o = olympiadsData.find(x => x.id === e.olympiadId)
      if (!o || !o.subjects.includes(applied.subject)) return false
    }
    if (applied.from && e.date < applied.from) return false
    if (applied.to && e.date > applied.to) return false
    return true
  }), [allEvents, applied])

  const monthEvents = filteredEvents.filter(e => {
    const d = new Date(e.date + 'T00:00:00')
    return d.getMonth() === month && d.getFullYear() === year
  })

  const eventsByDate = useMemo(() => {
    const map: Record<string, CalendarEvent[]> = {}
    monthEvents.forEach(e => { (map[e.date] = map[e.date] || []).push(e) })
    return map
  }, [monthEvents])

  // Сетка месяца
  const cells: { day: number; inMonth: boolean; dateStr: string }[] = []
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const prevMonthDays = new Date(year, month, 0).getDate()
  for (let i = firstWeekday - 1; i >= 0; i--) cells.push({ day: prevMonthDays - i, inMonth: false, dateStr: '' })
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ day: d, inMonth: true, dateStr: `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}` })
  }
  let nextDay = 1
  while (cells.length % 7 !== 0) cells.push({ day: nextDay++, inMonth: false, dateStr: '' })

  const changeMonth = (delta: number) => {
    let m = month + delta
    let y = year
    if (m < 0) { m = 11; y-- }
    if (m > 11) { m = 0; y++ }
    setMonth(m)
    setYear(y)
    setSelectedDate(null)
  }

  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

  return (
    <main className="page olympiads-page">
      <div className="olympiads-breadcrumbs">
        <Link to="/olympiads">Олимпиады</Link>
        <span>/</span>
        <span>Календарь</span>
      </div>

      <OlympiadsTabs />          {/* ← НОВАЯ СТРОКА */}

      <div className="olympiads-header">
        <div>
          <h1 className="olympiads-title">Календарь олимпиад</h1>
          <p className="olympiads-subtitle">Регистрации, отборы, финалы и результаты с пометками о точности дат.</p>
        </div>
        <div className="olympiads-header-right">
          <div className="olympiads-count-badge">
            <span>📅</span>
            <strong>{monthEvents.length}</strong>
            <span>в месяце</span>
          </div>
          <Link to="/olympiads" className="btn btn-primary btn-olympiads-action">Все олимпиады</Link>
        </div>
      </div>

      {/* Фильтры календаря */}
      <div className="olympiads-filters">
        <div className="olympiads-filters-row">
          <div className="olympiads-filter olympiads-filter-wide">
            <label>Олимпиада</label>
            <CustomSelect value={olympiad} onChange={setOlympiad} options={olympiadOptions} />
          </div>
          <div className="olympiads-filter">
            <label>Предмет</label>
            <CustomSelect value={subject} onChange={setSubject} options={subjectOptions} />
          </div>
          <div className="olympiads-filter">
            <label>С</label>
            <input type="date" className="olympiads-input" value={from} onChange={e => setFrom(e.target.value)} />
          </div>
          <div className="olympiads-filter">
            <label>По</label>
            <input type="date" className="olympiads-input" value={to} onChange={e => setTo(e.target.value)} />
          </div>
          <button className="olympiads-search-btn" onClick={() => setApplied({ olympiad, subject, from, to })}>Применить</button>
        </div>
      </div>

      <div className="ocal-layout">
        <div>
          <div className="ocal-month-nav">
            <button className="ocal-arrow" onClick={() => changeMonth(-1)} aria-label="Предыдущий месяц">‹</button>
            <h2 className="ocal-month-title">{MONTH_NAMES[month]} {year}</h2>
            <button className="ocal-arrow" onClick={() => changeMonth(1)} aria-label="Следующий месяц">›</button>
          </div>

          <div className="ocal-grid">
            {WEEKDAYS.map(w => <div key={w} className="ocal-weekday">{w}</div>)}
            {cells.map((c, i) => {
              const evs = c.inMonth ? (eventsByDate[c.dateStr] || []) : []
              const visible = evs.slice(0, 3)
              return (
                <div
                  key={i}
                  className={[
                    'ocal-cell',
                    c.inMonth ? '' : 'ocal-cell-out',
                    c.dateStr === todayStr ? 'ocal-cell-today' : '',
                    selectedDate === c.dateStr ? 'ocal-cell-selected' : '',
                  ].join(' ')}
                  onClick={() => c.inMonth && setSelectedDate(c.dateStr)}
                >
                  <span className="ocal-day">{c.day}</span>
                  {visible.map((e, j) => (
                    <div key={j} className={`ocal-chip ocal-chip-${eventColor(e.label)}`}>
                      <span className="ocal-chip-dot" />
                      <span>{e.label}<em>{e.olympiadTitle}</em></span>
                    </div>
                  ))}
                  {evs.length > 3 && <span className="ocal-more">Ещё {evs.length - 3}</span>}
                </div>
              )
            })}
          </div>
        </div>

        {/* Боковая панель */}
        <aside className="ocal-side">
          {selectedDate ? (
            <>
              <h3 className="ocal-side-title">{formatDateRu(selectedDate)}</h3>
              {(eventsByDate[selectedDate] || []).length === 0 ? (
                <p className="ocal-side-empty">На эту дату событий нет.</p>
              ) : (
                <div className="ocal-side-list">
                  {(eventsByDate[selectedDate] || []).map((e, i) => (
                    <Link key={i} to={`/olympiads/${e.olympiadId}`} className={`ocal-chip ocal-chip-${eventColor(e.label)}`}>
                      <span className="ocal-chip-dot" />
                      <span>{e.label}<em>{e.olympiadTitle}</em></span>
                    </Link>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="ocal-side-placeholder">
              <div className="ocal-side-icon">📅</div>
              <h3>Выберите дату</h3>
              <p>Нажмите на день, чтобы посмотреть расписание и подробности.</p>
            </div>
          )}
        </aside>
      </div>
    </main>
  )
}