import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { olympiadsData, olympiadPlural, subjectIcons, getNextDate } from '../data/olympiadsData'
import { formatDate } from '../utils/formatDate'

interface SelectOption {
  value: string
  label: string
}

/* ============================================
   КАСТОМНЫЙ ВЫПАДАЮЩИЙ СПИСОК (как на оригинале)
   ============================================ */
const CustomSelect = ({
  value,
  onChange,
  options,
}: {
  value: string
  onChange: (v: string) => void
  options: SelectOption[]
}) => {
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
      <button
        type="button"
        className={`oly-select-btn ${open ? 'oly-select-btn-open' : ''}`}
        onClick={() => setOpen(!open)}
      >
        <span>{current ? current.label : ''}</span>
        <span className={`oly-select-arrow ${open ? 'oly-select-arrow-open' : ''}`}>⌄</span>
      </button>
      {open && (
        <div className="oly-select-dropdown">
          {options.map(o => (
            <button
              type="button"
              key={o.value}
              className={`oly-select-option ${o.value === value ? 'oly-select-option-active' : ''}`}
              onClick={() => {
                onChange(o.value)
                setOpen(false)
              }}
            >
              {o.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

/* ============================================
   СТРАНИЦА КАТАЛОГА ОЛИМПИАД
   ============================================ */
export const OlympiadsPage = () => {
  const navigate = useNavigate()
  const [nameQuery, setNameQuery] = useState('')
  const [subject, setSubject] = useState('all')
  const [level, setLevel] = useState('all')
  const [grade, setGrade] = useState('all')
  const [season, setSeason] = useState('2026/27')
  const [stage, setStage] = useState('all')
  const [sortBy, setSortBy] = useState('date')
  const [onlyRegOpen, setOnlyRegOpen] = useState(false)
  const [onlyFuture, setOnlyFuture] = useState(false)
  const [onlyRsoSh, setOnlyRsoSh] = useState(false)
  const [showSuggest, setShowSuggest] = useState(false)
  const [calendarOpen, setCalendarOpen] = useState(false)

  useEffect(() => { document.title = 'Олимпиады школьников — Физикум' }, [])

  const subjects = Array.from(new Set(olympiadsData.flatMap(o => o.subjects))).sort((a, b) => a.localeCompare(b, 'ru'))
  const seasons = Array.from(new Set(olympiadsData.map(o => o.season)))

  /* Опции для кастомных списков */
  const subjectOptions: SelectOption[] = [
    { value: 'all', label: 'Все предметы' },
    ...subjects.map(s => ({ value: s, label: s })),
  ]
  const levelOptions: SelectOption[] = [
    { value: 'all', label: 'Все уровни' },
    { value: 'I', label: '1' },
    { value: 'II', label: '2' },
    { value: 'III', label: '3' },
  ]
  const gradeOptions: SelectOption[] = [
    { value: 'all', label: '1–11' },
    ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(g => ({ value: String(g), label: String(g) })),
  ]
  const seasonOptions: SelectOption[] = [
    { value: '2026/27', label: '2026/27' },
    ...seasons.filter(s => s !== '2026/27').map(s => ({ value: s, label: s })),
  ]
  const stageOptions: SelectOption[] = [
    { value: 'all', label: 'Все' },
    { value: 'Отборочный', label: 'Отборочный' },
    { value: 'Финальный', label: 'Финал' },
  ]

  // Проверяет, есть ли у олимпиады выбранный этап (по расписанию и ближайшему действию)
  const stageMatches = (o: typeof olympiadsData[number], stageValue: string) => {
    if (stageValue === 'all') return true
    const hay = [
      o.nextAction,
      ...(o.schedule || []).map(s => s.stage),
    ].join(' ').toLowerCase()
    if (stageValue === 'Отборочный') {
      return hay.includes('отбороч') || hay.includes('школьный') || hay.includes('муниципальн') || hay.includes('региональн')
    }
    return hay.includes('финал') || hay.includes('заключительн')
  }
  const sortOptions: SelectOption[] = [
    { value: 'date', label: 'По ближайшей дате' },
    { value: 'name', label: 'По названию' },
    { value: 'level', label: 'По уровню' },
  ]

  const suggestions = showSuggest
    ? olympiadsData
        .filter(o => o.title.toLowerCase().includes(nameQuery.trim().toLowerCase()))
        .slice(0, 6)
    : []

  const resetFilters = () => {
    setNameQuery('')
    setSubject('all')
    setLevel('all')
    setGrade('all')
    setSeason('2026/27')
    setStage('all')
    setSortBy('date')
    setOnlyRegOpen(false)
    setOnlyFuture(false)
    setOnlyRsoSh(false)
  }

  const filtered = olympiadsData
    .filter(o => {
      if (nameQuery.trim() && !o.title.toLowerCase().includes(nameQuery.trim().toLowerCase())) return false
      if (subject !== 'all' && !o.subjects.includes(subject)) return false
      if (level !== 'all' && o.level !== level) return false
      if (grade !== 'all') {
        const g = Number(grade)
        if (g < o.gradesMin || g > o.gradesMax) return false
      }
      if (season !== 'all' && o.season !== season) return false
      if (!stageMatches(o, stage)) return false
      if (onlyRegOpen && !o.registrationOpen) return false
      if (onlyFuture && !o.hasFutureEvents) return false
      if (onlyRsoSh && !o.rsoSh) return false
      return true
    })
    .sort((a, b) => {
      if (sortBy === 'date') {
        const da = getNextDate(a)
        const db = getNextDate(b)
        if (!da && !db) return a.title.localeCompare(b.title, 'ru')
        if (!da) return 1
        if (!db) return -1
        return da.localeCompare(db)
      }
      if (sortBy === 'level') return a.level.localeCompare(b.level)
      return a.title.localeCompare(b.title, 'ru')
    })

  const calendarDates = olympiadsData
    .flatMap(o => (o.keyDates || []).map(d => ({ ...d, title: o.title })))
    .sort((a, b) => a.date.localeCompare(b.date))

  const scrollToResults = () => {
    document.getElementById('olympiads-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <main className="page olympiads-page">
      {/* Хлебные крошки */}
      <div className="olympiads-breadcrumbs">
        <Link to="/">Главная</Link>
        <span>/</span>
        <span>Олимпиады</span>
      </div>

      <div className="olympiads-header">
        <div>
          <h1 className="olympiads-title">Олимпиады школьников</h1>
          <p className="olympiads-subtitle">
            Перечень 2026/27: профили и уровни выбранного сезона. Прошлые годы доступны в фильтре «Сезон».
          </p>
        </div>
        <div className="olympiads-header-right">
          <div className="olympiads-count-badge">
            <span>🏆</span>
            <strong>{filtered.length}</strong>
            <span>{olympiadPlural(filtered.length)}</span>
          </div>
          <button className="btn btn-primary" onClick={() => setCalendarOpen(true)}>
            📅 Календарь
          </button>
        </div>
      </div>

      {/* ПАНЕЛЬ ФИЛЬТРОВ — НА ВСЮ ШИРИНУ */}
      <div className="olympiads-filters">
        <div className="olympiads-filters-row">
          <div className="olympiads-filter olympiads-filter-wide">
            <label>Название</label>
            <div className="olympiads-suggest-wrap">
              <input
                className="olympiads-input"
                placeholder="Например, Высшая проба"
                value={nameQuery}
                onChange={e => setNameQuery(e.target.value)}
                onFocus={() => setShowSuggest(true)}
                onBlur={() => setTimeout(() => setShowSuggest(false), 150)}
              />
              {suggestions.length > 0 && (
                <div className="olympiads-suggest">
                  {suggestions.map(o => (
                    <button
                      key={o.id}
                      className="olympiads-suggest-item"
                      onMouseDown={() => {
                        setNameQuery(o.title)
                        setShowSuggest(false)
                      }}
                    >
                      {o.title}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="olympiads-filter">
            <label>Предмет</label>
            <CustomSelect value={subject} onChange={setSubject} options={subjectOptions} />
          </div>

          <div className="olympiads-filter">
            <label>Уровень</label>
            <CustomSelect value={level} onChange={setLevel} options={levelOptions} />
          </div>

          <div className="olympiads-filter">
            <label>Класс</label>
            <CustomSelect value={grade} onChange={setGrade} options={gradeOptions} />
          </div>

          <div className="olympiads-filter">
            <label>Сезон</label>
            <CustomSelect value={season} onChange={setSeason} options={seasonOptions} />
          </div>
        </div>

        <div className="olympiads-filters-row">
          <div className="olympiads-filter">
            <label>Этап</label>
            <CustomSelect value={stage} onChange={setStage} options={stageOptions} />
          </div>

          <div className="olympiads-filter">
            <label>Сортировка</label>
            <CustomSelect value={sortBy} onChange={setSortBy} options={sortOptions} />
          </div>

          <label className="olympiads-checkbox">
            <input type="checkbox" checked={onlyRegOpen} onChange={e => setOnlyRegOpen(e.target.checked)} />
            Регистрация открыта
          </label>

          <label className="olympiads-checkbox">
            <input type="checkbox" checked={onlyFuture} onChange={e => setOnlyFuture(e.target.checked)} />
            Есть будущие события
          </label>

          <label className="olympiads-checkbox">
            <input type="checkbox" checked={onlyRsoSh} onChange={e => setOnlyRsoSh(e.target.checked)} />
            Входит в перечень РСОШ
          </label>

          <button className="olympiads-search-btn" onClick={scrollToResults}>Найти</button>
          <button className="olympiads-reset-btn" onClick={resetFilters}>Сбросить</button>
        </div>
      </div>

      {/* КАРТОЧКИ ОЛИМПИАД */}
      <div className="olympiads-grid" id="olympiads-results">
        {filtered.length === 0 ? (
          <div className="news-empty olympiads-empty">
            <div className="news-empty-emoji">🏆</div>
            <h3>Ничего не найдено</h3>
            <p>Попробуй изменить фильтры.</p>
          </div>
        ) : (
          filtered.map(o => (
            <article key={o.id} className="olympiad-card" onClick={() => navigate(`/olympiads/${o.id}`)}>
              <div className="olympiad-card-top">
                <div className="olympiad-icon">{subjectIcons[o.subjects[0]] || '🏆'}</div>
                <h3 className="olympiad-title">{o.title}</h3>
              </div>

              <div className="olympiad-status-row">
                <span className="olympiad-status">{o.status} · {o.season}</span>
              </div>

              <div className="olympiad-chips">
                {o.subjects.slice(0, 3).map(s => (
                  <span key={s} className="olympiad-chip">
                    {s}
                    {o.level !== 'Отсутствует' && (
                      <span className="olympiad-chip-level"> · Уровень {o.level}</span>
                    )}
                  </span>
                ))}
                {o.subjects.length > 3 && (
                  <span className="olympiad-chip olympiad-chip-more">+{o.subjects.length - 3}</span>
                )}
              </div>

              <div className="olympiad-next">
                <span className="olympiad-next-label">Ближайшее действие</span>
                <span className="olympiad-next-value">{o.nextAction}</span>
              </div>

              <div className="olympiad-footer">
                <div className="olympiad-footer-stat">
                  <span className="olympiad-footer-value">{o.universities ?? '—'}</span>
                  <span className="olympiad-footer-label">вузов с льготами</span>
                </div>
                <div className="olympiad-footer-divider" />
                <div className="olympiad-footer-stat">
                  <span className="olympiad-footer-value">{o.gradesMin}–{o.gradesMax}</span>
                  <span className="olympiad-footer-label">классы</span>
                </div>
              </div>

              <div className="olympiad-checked">Проверено {o.checked}</div>
            </article>
          ))
        )}
      </div>

      {/* МОДАЛКА КАЛЕНДАРЯ */}
      {calendarOpen && (
        <div className="modal-overlay" onClick={() => setCalendarOpen(false)}>
          <div className="modal-content olympiads-calendar-modal" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setCalendarOpen(false)}>✕</button>
            <div className="modal-emoji">📅</div>
            <h2 className="modal-title">Календарь олимпиад</h2>
            <p className="modal-subtext">Ближайшие ключевые даты из базы олимпиад</p>
            <div className="calendar-list">
              {calendarDates.length === 0 ? (
                <p className="calendar-empty">Пока нет дат — база олимпиад пополняется!</p>
              ) : (
                calendarDates.map((d, i) => (
                  <div key={i} className="calendar-item">
                    <span className="calendar-date">{formatDate(d.date)}</span>
                    <div>
                      <div className="calendar-label">{d.label}</div>
                      <div className="calendar-title">{d.title}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
            <button className="btn btn-primary btn-large" onClick={() => setCalendarOpen(false)}>Понятно!</button>
          </div>
        </div>
      )}
    </main>
  )
}