import { NavLink } from 'react-router-dom'

const tabs = [
  { to: '/olympiads', label: 'Все олимпиады', icon: '🏆', end: true },
  { to: '/olympiads/now', label: 'Сейчас', icon: '⏳', end: false },
  { to: '/olympiads/calendar', label: 'Календарь', icon: '📅', end: false },
]

export const OlympiadsTabs = () => (
  <nav className="oly-tabs" aria-label="Разделы олимпиад">
    {tabs.map(t => (
      <NavLink
        key={t.to}
        to={t.to}
        end={t.end}
        className={({ isActive }) => `oly-tab ${isActive ? 'oly-tab-active' : ''}`}
      >
        <span className="oly-tab-icon">{t.icon}</span>
        {t.label}
      </NavLink>
    ))}
  </nav>
)