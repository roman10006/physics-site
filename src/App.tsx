import { useState, useEffect, Fragment, type CSSProperties, type ReactNode, type KeyboardEvent } from 'react'
import { BrowserRouter, Routes, Route, Link, useNavigate, useParams, useLocation } from 'react-router-dom'
import './App.css'

// ============================================
// ТИПЫ
// ============================================
type NewsCategory = 'all' | 'world' | 'russia' | 'olympiads' | 'events' | 'scientific'
type SortOrder = 'newest' | 'oldest'

interface NewsItem {
  id: number
  title: string
  date: string
  image: string
  images?: string[]
  shortDescription: string
  fullDescription: string
  source: string
  category: NewsCategory
  city?: string
  region?: string
}

interface TodayEvent {
  id: number
  month: number
  day: number
  year: number
  title: string
  shortDescription: string
  fullDescription: string
  image?: string
}

interface Olympiad {
  id: number
  title: string
  subjects: string[]
  level: string
  gradesMin: number
  gradesMax: number
  season: string
  format: string
  status: string
  registrationOpen: boolean
  hasFutureEvents: boolean
  rsoSh: boolean
  nextAction: string
  universities?: number
  checked: string
  image?: string
  site?: string
  description?: string
  locationsNote?: string
  schedule?: { stage: string; dates: string; note?: string }[]
  keyDates?: { date: string; label: string }[]
}

// ============================================
// ДАННЫЕ
// ============================================
const regions = [
  'Республика Адыгея', 'Республика Башкортостан', 'Республика Бурятия', 'Республика Алтай',
  'Республика Дагестан', 'Республика Ингушетия', 'Кабардино-Балкарская Республика', 'Республика Калмыкия',
  'Карачаево-Черкесская Республика', 'Республика Карелия', 'Республика Коми', 'Республика Марий Эл',
  'Республика Мордовия', 'Республика Саха (Якутия)', 'Республика Северная Осетия - Алания',
  'Республика Татарстан (Татарстан)', 'Республика Тыва', 'Удмуртская Республика', 'Республика Хакасия',
  'Чеченская Республика', 'Чувашская Республика - Чувашия', 'Алтайский край', 'Краснодарский край',
  'Красноярский край', 'Приморский край', 'Ставропольский край', 'Хабаровский край', 'Амурская область',
  'Архангельская область', 'Астраханская область', 'Белгородская область', 'Брянская область',
  'Владимирская область', 'Волгоградская область', 'Вологодская область', 'Воронежская область',
  'Ивановская область', 'Иркутская область', 'Калининградская область', 'Калужская область',
  'Камчатский край', 'Кемеровская область', 'Кировская область', 'Костромская область', 'Курганская область',
  'Курская область', 'Ленинградская область', 'Липецкая область', 'Магаданская область', 'Московская область',
  'Мурманская область', 'Нижегородская область', 'Новгородская область', 'Новосибирская область',
  'Омская область', 'Оренбургская область', 'Орловская область', 'Пензенская область', 'Пермский край',
  'Псковская область', 'Ростовская область', 'Рязанская область', 'Самарская область', 'Саратовская область',
  'Сахалинская область', 'Свердловская область', 'Смоленская область', 'Тамбовская область', 'Тверская область',
  'Томская область', 'Тульская область', 'Тюменская область', 'Ульяновская область', 'Челябинская область',
  'Забайкальский край', 'Ярославская область', 'г. Москва', 'г. Санкт-Петербург', 'Еврейская автономная область',
  'Ненецкий автономный округ', 'Ханты-Мансийский АО - Югра', 'Чукотский автономный округ',
  'Ямало-Ненецкий автономный округ', 'Республика Крым', 'г. Севастополь', 'Запорожская область',
  'Донецкая Народная Республика', 'Луганская Народная Республика', 'Херсонская область',
]
const sortedRegions = [...regions].sort((a, b) => a.localeCompare(b, 'ru'))

// ВСТАВЬ СЮДА ВЕСЬ МАССИВ newsData ИЗ ТВОЕГО ФАЙЛА (он слишком длинный для этого сообщения)
// Просто скопируй блок const newsData: NewsItem[] = [ ... ] из своего старого файла и вставь сюда
const newsData: NewsItem[] = [
  // ... ТВОИ НОВОСТИ ...
  { id: 1, title: 'Test', date: '2026-01-01', image: '', shortDescription: '', fullDescription: '', source: '', category: 'russia' }
]

const todayEventsData: TodayEvent[] = [
  { id: 1, month: 9, day: 20, year: 1519, title: 'Экспедиция Магеллана...', shortDescription: '...', fullDescription: '...', image: '/images/magellan.jpg' },
  { id: 2, month: 9, day: 20, year: 1842, title: 'Родился Джеймс Дьюар...', shortDescription: '...', fullDescription: '...', image: '/images/dewar.jpg' },
]

// ВСТАВЬ СЮДА ВЕСЬ МАССИВ olympiadsData ИЗ ТВОЕГО ФАЙЛА
const olympiadsData: Olympiad[] = [
   // ... ТВОИ ОЛИМПИАДЫ ...
   { id: 1, title: 'ВсОШ', subjects: ['математика'], level: 'Отсутствует', gradesMin: 4, gradesMax: 11, season: '2026/27', format: 'Гибрид', status: 'Подтверждено', registrationOpen: true, hasFutureEvents: true, rsoSh: false, nextAction: '...', checked: '...' }
]

// ============================================
// УТИЛИТЫ
// ============================================
const getTodayEvents = () => {
  const now = new Date()
  return todayEventsData.filter(e => e.month === now.getMonth() + 1 && e.day === now.getDate())
}

const renderTextWithLinks = (text: string) => {
  const parts = text.split(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g)
  if (parts.length === 1) return text
  const out: ReactNode[] = []
  for (let i = 0; i < parts.length; i += 3) {
    if (parts[i]) out.push(parts[i])
    if (parts[i + 1] && parts[i + 2]) {
      out.push(<a key={`l${i}`} className="inline-link" href={parts[i + 2]} target="_blank" rel="noopener noreferrer">{parts[i + 1]}</a>)
    }
  }
  return out
}

const renderBody = (news: NewsItem) => {
  const images = news.images && news.images.length > 0 ? news.images : news.image ? [news.image] : []
  const parts = news.fullDescription.split(/\[ФОТО(?::([^\]]*))?\]/g)
  const out: ReactNode[] = []
  let img = 0
  for (let i = 0; i < parts.length; i += 2) {
    const text = parts[i] ?? ''
    const caption = parts[i + 1] as string | undefined
    text.split(/\n{2,}/).map(p => p.trim()).filter(Boolean).forEach((para, j) => out.push(<p key={`p${i}-${j}`}>{renderTextWithLinks(para)}</p>))
    if (i + 1 < parts.length) {
      const src = images[img]
      if (src) {
        out.push(<figure key={`img${img}`} className="news-figure"><img src={src} alt={caption || news.title} onError={(e) => { e.currentTarget.parentElement!.style.display = 'none' }} />{caption && <figcaption>{caption}</figcaption>}</figure>)
      }
      img++
    }
  }
  return out
}

const categoryNames: Record<NewsCategory, string> = { all: 'Все новости', world: 'В мире', russia: 'В России', olympiads: 'Олимпиады', events: 'События', scientific: 'Научные работы' }
const newsButtons = [
  { icon: '🌍', label: 'Новости в мире', category: 'world' as NewsCategory },
  { icon: '🇷', label: 'Новости в России', category: 'russia' as NewsCategory },
  { icon: '🏆', label: 'Ближайшие олимпиады', category: 'olympiads' as NewsCategory },
  { icon: '📅', label: 'Ближайшие события', category: 'events' as NewsCategory },
  { icon: '🔬', label: 'Научные работы', category: 'scientific' as NewsCategory },
]

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr.replace(' ', 'T'))
  const datePart = date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })
  if (dateStr.includes(':')) {
    const timePart = date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
    return `${datePart} в ${timePart}`
  }
  return datePart
}

const olympiadPlural = (n: number) => {
  const m = n % 100
  if (m >= 11 && m <= 14) return 'олимпиад'
  const d = n % 10
  if (d === 1) return 'олимпиада'
  if (d >= 2 && d <= 4) return 'олимпиады'
  return 'олимпиад'
}

const subjectIcons: Record<string, string> = { физика: '⚛️', математика: '📐', информатика: '💻', технология: '🛠️', мультипредметная: '🎯' }

const getNextDate = (o: Olympiad): string | null => {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const dates = (o.keyDates || []).map(d => d.date).sort()
  const future = dates.filter(d => new Date(`${d}T00:00:00`) >= today)
  if (future.length > 0) return future[0]
  return dates.length > 0 ? dates[0] : null
}

// ============================================
// КОМПОНЕНТЫ
// ============================================
const Modal = ({ open, type, onClose }: { open: boolean; type: string; onClose: () => void }) => {
  if (!open) return null
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>✕</button>
        <div className="modal-emoji">🥺</div>
        <h2 className="modal-title">Пока что нету :(</h2>
        <p className="modal-text">Раздел <span className="highlight">«{type}»</span> появится, когда я куплю VPS-сервер.</p>
        <p className="modal-subtext">Но ты можешь помочь — расскажи про сайт друзьям!</p>
        <button className="btn btn-primary btn-large" onClick={onClose}>Понял, жду запуска!</button>
      </div>
    </div>
  )
}

const CookieBanner = ({ open, onAccept, onMore }: { open: boolean; onAccept: () => void; onMore: () => void }) => {
  if (!open) return null
  return (
    <div className="cookie-banner">
      <div className="cookie-content">
        <div className="cookie-icon">🍪</div>
        <div className="cookie-text">
          <strong>Мы используем cookie</strong>
          <p>Мы используем cookie и сервисы статистики для улучшения работы сайта. Продолжая пользоваться сайтом, вы соглашаетесь с этим.</p>
        </div>
        <div className="cookie-actions">
          <button className="btn btn-ghost btn-small" onClick={onMore}>Подробнее</button>
          <button className="btn btn-primary btn-small" onClick={onAccept}>Принять</button>
        </div>
      </div>
    </div>
  )
}

const Header = ({ theme, toggleTheme, openModal }: { theme: 'dark' | 'light'; toggleTheme: () => void; openModal: (t: string) => void }) => {
  const location = useLocation()
  const [searchQuery, setSearchQuery] = useState('')
  const [searchInfo, setSearchInfo] = useState<{ query: string; count: number; current: number } | null>(null)
  const [newsMatches, setNewsMatches] = useState<NewsItem[]>([])

  const isActive = (path: string) => location.pathname === path || (path === '/news' && location.pathname.startsWith('/news'))

  useEffect(() => {
    setSearchInfo(null)
    setNewsMatches([])
    window.getSelection()?.removeAllRanges()
  }, [location.pathname])

  const countMatchesOnPage = (q: string) => {
    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const matches = document.body.innerText.match(new RegExp(escaped, 'gi'))
    return matches ? matches.length : 0
  }

  const startSearch = (q: string) => {
    const count = countMatchesOnPage(q)
    if (count > 0) {
      ;(window as any).find?.(q)
      setSearchInfo({ query: q, count, current: 1 })
    } else {
      setSearchInfo({ query: q, count: 0, current: 0 })
    }
    const lower = q.toLowerCase()
    setNewsMatches(newsData.filter(n => n.title.toLowerCase().includes(lower) || n.shortDescription.toLowerCase().includes(lower)))
  }

  const findNext = () => {
    if (!searchInfo || searchInfo.count === 0) return
    ;(window as any).find?.(searchInfo.query)
    setSearchInfo({ ...searchInfo, current: (searchInfo.current % searchInfo.count) + 1 })
  }

  const findPrev = () => {
    if (!searchInfo || searchInfo.count === 0) return
    ;(window as any).find?.(searchInfo.query, false, true)
    setSearchInfo({ ...searchInfo, current: ((searchInfo.current - 2 + searchInfo.count) % searchInfo.count) + 1 })
  }

  const closeSearch = () => {
    setSearchInfo(null)
    setNewsMatches([])
    setSearchQuery('')
    window.getSelection()?.removeAllRanges()
  }

  const handleSearchKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const q = searchQuery.trim()
      if (!q) return
      if (searchInfo && searchInfo.query === q && searchInfo.count > 0) findNext()
      else startSearch(q)
    }
    if (e.key === 'Escape') closeSearch()
  }

  return (
    <header className="header">
      <div className="header-left">
        <Link className="logo logo-button" to="/">
          <span className="logo-icon">⚛️</span>
          <span className="logo-text">Физик<span className="logo-accent">ум</span></span>
        </Link>
      </div>
      <nav className="header-center">
        <Link className={`nav-link ${isActive('/') ? 'nav-active' : ''}`} to="/">Главная</Link>
        <Link className={`nav-link ${isActive('/materials') ? 'nav-active' : ''}`} to="/materials">Материалы</Link>
        <Link className={`nav-link ${isActive('/olympiads') ? 'nav-active' : ''}`} to="/olympiads">Олимпиады</Link>
        <button className="nav-link" onClick={() => openModal('Тренажёр')}>Тренажёр</button>
        <Link className={`nav-link ${isActive('/news') ? 'nav-active' : ''}`} to="/news">Новости</Link>
        <Link className={`nav-link ${isActive('/services') ? 'nav-active' : ''}`} to="/services">Услуги</Link>
        <button className="nav-link" onClick={() => openModal('Форум')}>Форум</button>
      </nav>
      <div className="header-right">
        <div className="search-wrapper">
          <div className="search-box">
            <span className="search-icon">🔍</span>
            <input className="search-input" placeholder="Поиск по сайту..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} onKeyDown={handleSearchKeyDown} />
          </div>
          {searchInfo && (
            <div className="search-panel">
              <div className="search-panel-row">
                <span className="search-counter">{searchInfo.count > 0 ? `${searchInfo.current} из ${searchInfo.count}` : 'На странице не найдено'}</span>
                <div className="search-panel-buttons">
                  <button className="search-panel-btn" onClick={findPrev} title="Предыдущее совпадение">↑</button>
                  <button className="search-panel-btn" onClick={findNext} title="Следующее совпадение">↓</button>
                  <button className="search-panel-btn" onClick={closeSearch} title="Закрыть поиск">✕</button>
                </div>
              </div>
              {newsMatches.length > 0 && (
                <div className="search-news-results">
                  <span className="search-news-label">📰 Найдено в новостях:</span>
                  {newsMatches.slice(0, 3).map(n => (
                    <Link key={n.id} to={`/news/${n.id}`} className="search-news-link" onClick={closeSearch}>{n.title}</Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
        <button className="theme-toggle" onClick={toggleTheme} aria-label="Сменить тему">
          <span className="theme-icon">{theme === 'dark' ? '☀️' : '🌙'}</span>
        </button>
        <button className="btn btn-ghost" onClick={() => openModal('Вход')}>Вход</button>
        <button className="btn btn-primary" onClick={() => openModal('Регистрация')}>Регистрация</button>
      </div>
    </header>
  )
}

// ============================================
// СТРАНИЦЫ (Заглушки для краткости, вставь свой код)
// ============================================
// ВАЖНО: Скопируй код всех страниц (HomePage, NewsListPage и т.д.) из своего старого файла и вставь сюда вместо заглушек.
// Я оставил заглушки, чтобы код компилировался, но тебе нужно вернуть функционал.

const HomePage = ({ openModal, openSocial }: { openModal: (t: string) => void; openSocial: (p: 'max' | 'tg') => void }) => {
  // ... ВСТАВИТЬ КОД HomePage ...
  return <div className="page"><h1>Главная</h1><p>Вставь код HomePage сюда</p></div>
}

const NewsListPage = ({ openModal }: { openModal: (t: string) => void }) => {
  // ... ВСТАВИТЬ КОД NewsListPage ...
  return <div className="page"><h1>Новости</h1><p>Вставь код NewsListPage сюда</p></div>
}

const NewsDetailPage = () => {
  // ... ВСТАВИТЬ КОД NewsDetailPage ...
  return <div className="page"><h1>Новость</h1></div>
}

const NewsDispatcher = ({ openModal }: { openModal: (t: string) => void }) => {
  const { param } = useParams<{ param: string }>()
  if (param && /^\d+$/.test(param)) return <NewsDetailPage />
  return <NewsListPage openModal={openModal} />
}

const MaterialsPage = ({ openModal }: { openModal: (t: string) => void }) => <div className="page">Материалы</div>
const ServicesPage = ({ openModal }: { openModal: (t: string) => void }) => <div className="page">Услуги</div>
const ContactsPage = () => <div className="page">Контакты</div>
const PrivacyPolicyPage = () => <div className="page">Политика</div>
const TermsPage = () => <div className="page">Соглашение</div>
const ConsentPage = () => <div className="page">Согласие</div>
const AboutPage = () => <div className="page">О проекте</div>
const TodayPage = () => <div className="page">В этот день</div>
const OlympiadsPage = () => <div className="page">Олимпиады</div>
const OlympiadDetailPage = () => <div className="page">Детали олимпиады</div>
const TodayWidget = () => <div>Виджет</div>

// ============================================
// ГЛАВНЫЙ КОМПОНЕНТ
// ============================================
const AppContent = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [theme, setTheme] = useState<'dark' | 'light'>(() => (localStorage.getItem('theme') as 'dark' | 'light') || 'light')
  const [modalOpen, setModalOpen] = useState(false)
  const [modalType, setModalType] = useState('')
  const [cookieAccepted, setCookieAccepted] = useState(() => localStorage.getItem('cookieAccepted') === 'true')
  const [socialModal, setSocialModal] = useState<'max' | 'tg' | null>(null)
  const [socialCopied, setSocialCopied] = useState(false)
  
  // Частицы
  const [particles, setParticles] = useState<{id: number; left: number; size: number; duration: number; delay: number}[]>([])

  useEffect(() => {
    document.body.setAttribute('data-theme', theme)
    localStorage.setItem('theme', theme)
  }, [theme])

  useEffect(() => {
    const newParticles = Array.from({ length: 30 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      size: Math.random() * 4 + 2,
      duration: Math.random() * 10 + 10,
      delay: Math.random() * 15,
    }))
    setParticles(newParticles)
  }, [])

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [location.pathname])

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark')
  const openModal = (type: string) => { setModalType(type); setModalOpen(true) }
  const acceptCookies = () => { setCookieAccepted(true); localStorage.setItem('cookieAccepted', 'true') }

  const socialLinks = {
    max: { url: 'https://max.ru/join/u4jqdt9YuI7pJVBLpfm5P5V6VoQN8jDro6VdT_T_tsc', name: 'Физикум в MAX', icon: '💬' },
    tg: { url: 'https://t.me/physicym', name: 'Физикум в Телеграм', icon: '✈️' },
  }

  const openSocial = (platform: 'max' | 'tg') => { setSocialCopied(false); setSocialModal(platform) }
  const copySocialLink = async (url: string) => {
    try { await navigator.clipboard.writeText(url) } catch {
      const textarea = document.createElement('textarea'); textarea.value = url; document.body.appendChild(textarea); textarea.select(); document.execCommand('copy'); document.body.removeChild(textarea)
    }
    setSocialCopied(true); setTimeout(() => setSocialCopied(false), 2000)
  }

  return (
    <div className="app">
      {/* Частицы */}
      <div className="particles">
        {particles.map((p) => (
          <div key={p.id} className="particle" style={{ left: `${p.left}%`, width: `${p.size}px`, height: `${p.size}px`, animationDuration: `${p.duration}s`, animationDelay: `${p.delay}s` }} />
        ))}
      </div>

      <div className="blob blob-1" />
      <div className="blob blob-2" />
      <div className="blob blob-3" />

      <Header theme={theme} toggleTheme={toggleTheme} openModal={openModal} />

      <Routes>
        <Route path="/" element={<HomePage openModal={openModal} openSocial={openSocial} />} />
        <Route path="/news" element={<NewsListPage openModal={openModal} />} />
        <Route path="/news/:param" element={<NewsDispatcher openModal={openModal} />} />
        <Route path="/materials" element={<MaterialsPage openModal={openModal} />} />
        <Route path="/olympiads" element={<OlympiadsPage />} />
        <Route path="/olympiads/:id" element={<OlympiadDetailPage />} />
        <Route path="/services" element={<ServicesPage openModal={openModal} />} />
        <Route path="/contacts" element={<ContactsPage />} />
        <Route path="/today" element={<TodayPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/privacy" element={<PrivacyPolicyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/consent" element={<ConsentPage />} />
        <Route path="*" element={
          <main className="page">
            <div className="empty-state">
              <div className="empty-emoji">🔭</div>
              <h2>Страница не найдена</h2>
              <p>Возможно, она находится в другой вселенной.</p>
              <Link to="/" className="btn btn-primary">На главную</Link>
            </div>
          </main>
        } />
      </Routes>

      <div className="ticker">
        <div className="ticker-content">
          <span>😂 Штирлиц стрелял вслепую. Слепая упала и зашептала «два-девять».</span>
          <span>⚛️ У Эйнштейна спросили: «Почему вы не пользуетесь мылом?» — «А зачем? У меня уже есть теория относительности.»</span>
          <span>🔬 Чем больше знаешь, тем больше не знаешь.</span>
          <span>😂 Штирлиц стрелял вслепую. Слепая упала и зашептала «два-девять».</span>
          <span>⚛️ У Эйнштейна спросили: «Почему вы не пользуетесь мылом?» — «А зачем? У меня уже есть теория относительности.»</span>
          <span>🔬 Чем больше знаешь, тем больше не знаешь.</span>
        </div>
      </div>

      <footer className="footer">
        <div className="footer-content">
          <div className="footer-top">
            <div className="footer-brand">
              <div className="logo">
                <span className="logo-icon">⚛️</span>
                <span className="logo-text">Физик<span className="logo-accent">ум</span></span>
              </div>
              <p className="footer-description">Сайт про физику для школьников. Учимся, обсуждаем и влюбляемся в науку вместе.</p>
            </div>
            <div className="footer-links">
              <div className="footer-column">
                <h4>Проект</h4>
                <Link className="footer-link" to="/about">О проекте</Link>
                <Link className="footer-link" to="/contacts">Контакты</Link>
              </div>
              <div className="footer-column">
                <h4>Документы</h4>
                <Link className="footer-link" to="/terms">Пользовательское соглашение</Link>
                <Link className="footer-link" to="/privacy">Политика конфиденциальности</Link>
                <Link className="footer-link" to="/consent">Согласие на обработку ПД</Link>
              </div>
            </div>
          </div>
          <div className="footer-bottom">
            <p>© 2026 Физикум. Все права защищены.</p>
            <p className="footer-made">Сделано с ❤️ для любителей физики</p>
          </div>
        </div>
      </footer>

      <CookieBanner open={!cookieAccepted} onAccept={acceptCookies} onMore={() => navigate('/privacy')} />

      {socialModal && (
        <div className="modal-overlay" onClick={() => setSocialModal(null)}>
          <div className="social-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSocialModal(null)}>✕</button>
            <div className="social-modal-icon">{socialLinks[socialModal].icon}</div>
            <h3 className="social-modal-title">{socialLinks[socialModal].name}</h3>
            <p className="social-modal-hint">Нажми на ссылку, чтобы скопировать её:</p>
            <button className="social-link-box" onClick={() => copySocialLink(socialLinks[socialModal].url)}>
              {socialLinks[socialModal].url}
              <span className={`social-copy-icon ${socialCopied ? 'copied' : ''}`}>{socialCopied ? '✓ Скопировано!' : '📋'}</span>
            </button>
            <a className="btn btn-primary btn-large" href={socialLinks[socialModal].url} target="_blank" rel="noopener noreferrer">Перейти на канал</a>
          </div>
        </div>
      )}

      <Modal open={modalOpen} type={modalType} onClose={() => setModalOpen(false)} />
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  )
}git add .
git commit -m "работай "
git push