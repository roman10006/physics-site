import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { olympiadsData, subjectIcons } from '../data/olympiadsData'
import { OlympiadsTabs } from '../components/OlympiadsTabs'   // ← НОВАЯ СТРОКА
export const OlympiadsNowPage = () => {
  // «Сейчас идут» = открыта регистрация или есть будущие события
  const running = olympiadsData.filter(o => o.registrationOpen || o.hasFutureEvents)
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => { document.title = 'Олимпиады сейчас — Физикум' }, [])

  // Автопереключение карточки каждые 6 секунд
  useEffect(() => {
    if (running.length < 2 || paused) return
    const t = setInterval(() => setIndex(i => (i + 1) % running.length), 6000)
    return () => clearInterval(t)
  }, [running.length, paused])

  const olympiad = running.length > 0 ? running[index % running.length] : null

  return (
    <main className="page olympiads-page">
      <div className="olympiads-breadcrumbs">
        <Link to="/olympiads">Олимпиады</Link>
        <span>/</span>
        <span>Сейчас</span>
      </div>

      <OlympiadsTabs />          {/* ← НОВАЯ СТРОКА */}

      <h1 className="page-title onow-title">Вот олимпиады, которые сейчас идут:</h1>

      {running.length === 0 || !olympiad ? (
        <div className="news-empty">
          <div className="news-empty-emoji">⏳</div>
          <h3>Сейчас олимпиады не идут</h3>
          <p>Загляни в календарь — там все ближайшие даты.</p>
          <Link to="/olympiads/calendar" className="btn btn-primary">Открыть календарь</Link>
        </div>
      ) : (
        <div
          className="onow-card"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div className="onow-top">
            <div className="onow-icon">{subjectIcons[olympiad.subjects[0]] || '🏆'}</div>
            <div className="onow-status-row">
              <span className="olympiad-status">{olympiad.status} · {olympiad.season}</span>
              {olympiad.registrationOpen && <span className="onow-live">● Идёт сейчас</span>}
            </div>
          </div>

          <h2 className="onow-name">{olympiad.title}</h2>

          <div className="olympiad-chips">
            {olympiad.subjects.slice(0, 6).map(s => (
              <span key={s} className="olympiad-chip">{s}</span>
            ))}
            {olympiad.subjects.length > 6 && (
              <span className="olympiad-chip olympiad-chip-more">+{olympiad.subjects.length - 6}</span>
            )}
          </div>

          <div className="onow-next">
            <span className="olympiad-next-label">Ближайшее действие</span>
            <span className="onow-next-value">{olympiad.nextAction}</span>
          </div>

          <div className="onow-actions">
            <Link to={`/olympiads/${olympiad.id}`} className="btn btn-primary btn-olympiads-action">Подробнее</Link>
            {olympiad.site && (
              <a className="btn btn-ghost btn-olympiads-action" href={olympiad.site} target="_blank" rel="noopener noreferrer">
                🌐 Официальный сайт
              </a>
            )}
          </div>

          {running.length > 1 && (
            <div className="onow-nav">
              <button className="ocal-arrow" onClick={() => setIndex(i => (i - 1 + running.length) % running.length)} aria-label="Предыдущая">‹</button>
              <div className="onow-dots">
                {running.map((_, i) => (
                  <button
                    key={i}
                    className={`today-dot ${i === index % running.length ? 'today-dot-active' : ''}`}
                    onClick={() => setIndex(i)}
                    aria-label={`Олимпиада ${i + 1}`}
                  />
                ))}
              </div>
              <button className="ocal-arrow" onClick={() => setIndex(i => (i + 1) % running.length)} aria-label="Следующая">›</button>
            </div>
          )}
        </div>
      )}
    </main>
  )
}