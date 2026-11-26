import { useEffect, useMemo, useState } from 'react'
import WorldExperience from './WorldExperience'
import { activityIndex, discoveries, mysteryCases, worlds, type World, type WorldId } from './worldData'

type RecentEntry = { world: WorldId; title: string }
type Profile = { completed: Partial<Record<WorldId, string[]>>; scores: Partial<Record<WorldId, number>>; badges: string[]; recent: RecentEntry[]; saved: string[] }
type SearchResult = { world: WorldId; id: string; title: string; description: string; kind: string }

function emptyProfile(): Profile { return { completed: {}, scores: {}, badges: [], recent: [], saved: [] } }
function readProfile(): Profile {
  try {
    const saved = localStorage.getItem('paradigm.profile.v1')
    if (!saved) return emptyProfile()
    const parsed = JSON.parse(saved) as Partial<Profile>
    return { ...emptyProfile(), ...parsed, completed: parsed.completed ?? {}, scores: parsed.scores ?? {}, badges: parsed.badges ?? [], recent: parsed.recent ?? [], saved: parsed.saved ?? [] }
  } catch { return emptyProfile() }
}

function Logo({ onClick }: { onClick?: () => void }) {
  return <a className="brand" href="#top" onClick={onClick} aria-label="Paradigm home"><span className="brand-glyph">P<span>•</span></span><span className="brand-name">PARADIGM</span></a>
}

function Atlas({ selected, onSelect }: { selected: World; onSelect: (world: World) => void }) {
  return <div className={`atlas ${selected.id}`} aria-label="Interactive atlas of four worlds">
    <svg className="atlas-art" viewBox="0 0 720 590" role="img" aria-label="An illustrated atlas connecting four worlds around a central compass">
      <defs>
        <pattern id="grain" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".7" fill="#7e6a60" opacity=".27" /></pattern>
        <radialGradient id="orb"><stop stopColor="#fff9f1"/><stop offset="1" stopColor="#e5dbce"/></radialGradient>
        <filter id="soft"><feGaussianBlur stdDeviation="2"/></filter>
      </defs>
      <circle cx="360" cy="292" r="229" fill="none" stroke="#a99b8b" strokeDasharray="1 7" strokeWidth="1" />
      <circle cx="360" cy="292" r="183" fill="none" stroke="#cfc4b7" strokeWidth="1" />
      <circle cx="360" cy="292" r="146" fill="url(#grain)" opacity=".46" />
      <path className="orbit orbit-one" d="M150 364 C213 114 489 101 572 305" fill="none" stroke="#b5a598" strokeWidth="1.2" />
      <path className="orbit orbit-two" d="M169 185 C299 430 456 447 552 178" fill="none" stroke="#c1b5a8" strokeWidth="1" strokeDasharray="3 5" />
      <path className="route route-a" d="M360 292 C299 236 255 190 188 154" fill="none" stroke="#9b3546" strokeWidth="1.5" />
      <path className="route route-b" d="M360 292 C420 235 475 201 547 182" fill="none" stroke="#8d7a35" strokeWidth="1.5" />
      <path className="route route-c" d="M360 292 C301 350 249 399 176 421" fill="none" stroke="#247f83" strokeWidth="1.5" />
      <path className="route route-d" d="M360 292 C426 346 482 385 553 409" fill="none" stroke="#3d5b9c" strokeWidth="1.5" />
      <g className="compass" transform="translate(360 292)">
        <circle r="79" fill="url(#orb)" stroke="#c4b6a6" strokeWidth="1" />
        <circle r="66" fill="none" stroke="#d9cfc3" strokeWidth="1" />
        <path d="M0-61L7-7 0 0-7-7z" fill="#9b3546"/><path d="M0 61L-7 7 0 0 7 7z" fill="#b5a598"/>
        <path d="M-61 0L-7-7 0 0-7 7zM61 0L7 7 0 0 7-7z" fill="#b5a598"/>
        <circle r="24" fill="#f7f2eb" stroke="#c4b6a6"/><circle r="4" fill="#292827"/>
        <text x="0" y="-91" textAnchor="middle">N</text><text x="93" y="4">E</text><text x="0" y="102" textAnchor="middle">S</text><text x="-96" y="4">W</text>
      </g>
      <g className="atlas-ornament" transform="translate(366 150)"><path d="M0-18L4-4 18 0 4 4 0 18-4 4-18 0-4-4z"/><circle r="29" fill="none"/></g>
      <g className="atlas-ornament small" transform="translate(497 329)"><path d="M0-11L3-3 11 0 3 3 0 11-3 3-11 0-3-3z"/></g>
      <g className="atlas-ornament small" transform="translate(246 320)"><path d="M0-11L3-3 11 0 3 3 0 11-3 3-11 0-3-3z"/></g>
      <text className="coord coord-a" x="91" y="111">51°30′ N / ARCHIVE</text><text className="coord coord-b" x="505" y="118">MIND / FIELD 02</text>
      <text className="coord coord-c" x="82" y="475">NODE 7 : ACTIVE</text><text className="coord coord-d" x="497" y="464">BEYOND THE KNOWN</text>
    </svg>
    {worlds.map((world, index) => <button key={world.id} className={`atlas-point point-${index + 1} ${selected.id === world.id ? 'is-active' : ''}`} style={{ '--world': world.accent } as React.CSSProperties} onClick={() => onSelect(world)} onMouseEnter={() => onSelect(world)} aria-label={`Preview ${world.name}`} aria-pressed={selected.id === world.id}>
      <span className="point-halo"/><span className="point-dot"/><span className="point-label"><b>{world.number}</b> {world.name}</span>
    </button>)}
    <div className="atlas-caption"><span>FIELD MAP — 01</span><span>MOVE THROUGH THE UNKNOWN <i>↗</i></span></div>
  </div>
}

function WorldArt({ id }: { id: string }) {
  if (id === 'case-zero') return <div className="case-art" aria-hidden="true"><div className="paper paper-back"><span>STATEMENT / 02</span><i>time is a story<br/>we agree on</i><em>FILED 09—17—24</em></div><div className="paper paper-front"><span>OBJECT 01 · FOUND</span><div className="key-drawing"><svg viewBox="0 0 170 90"><circle cx="41" cy="45" r="20"/><circle cx="41" cy="45" r="8"/><path d="M60 45h83m-20 0v14m-14-14v9"/></svg></div><em>BRASS KEY / NORTH HALL</em></div><div className="red-string"/><span className="stamp">UN<br/>SOLVED</span><span className="pin pin-a"/><span className="pin pin-b"/></div>
  if (id === 'mind-lab') return <div className="mind-art" aria-hidden="true"><div className="mind-grid"/><svg viewBox="0 0 430 300"><circle className="mind-ring ring-a" cx="215" cy="150" r="102"/><circle className="mind-ring ring-b" cx="215" cy="150" r="75"/><circle className="mind-ring ring-c" cx="215" cy="150" r="45"/><path d="M215 21V279M86 150H344M124 59l182 182m0-182L124 241"/><g className="mind-orb"><circle cx="215" cy="150" r="13"/><circle cx="215" cy="150" r="27"/></g><circle className="mind-node" cx="215" cy="48" r="5"/><circle className="mind-node" cx="317" cy="150" r="5"/><circle className="mind-node" cx="150" cy="206" r="5"/></svg><span className="mind-note note-one">ATTENTION / 03</span><span className="mind-note note-two">YOU ARE HERE</span><span className="mind-note note-three">↗ 12 SEC</span></div>
  if (id === 'cyberlab') return <div className="cyber-art" aria-hidden="true"><div className="cyber-window"><div className="window-bar"><span/><span/><span/><b>trace.session — local</b></div><div className="terminal"><p><i>01</i><span>$</span> follow the signal<span className="cursor-block"/></p><p><i>02</i><span>›</span> route /quiet-path</p><p><i>03</i><span>›</span> packet found <b>●</b></p><p><i>04</i><span>›</span> decoding<span className="loading-line"/></p><p><i>05</i><span>›</span> <em>curiosity://open</em></p></div></div><svg className="signal-wave" viewBox="0 0 480 100"><path d="M0 50h115l16-1 10-28 15 60 15-42 12 11h53l13-1 13-22 13 45 14-30 12 9h169"/></svg><span className="cyber-coord">SIGNAL FOUND / 00:00:04</span></div>
  return <div className="space-art" aria-hidden="true"><svg viewBox="0 0 480 340"><defs><radialGradient id="planet"><stop stopColor="#f4d7a4"/><stop offset=".72" stopColor="#c78b70"/><stop offset="1" stopColor="#784c5f"/></radialGradient></defs><path className="orbit-line orbit-one" d="M15 171C84 10 370 5 458 168"/><path className="orbit-line orbit-two" d="M40 232C154 49 339 70 446 255"/><path className="orbit-line orbit-three" d="M33 102C169 288 331 285 460 91"/><ellipse className="planet-ring" cx="257" cy="169" rx="77" ry="22" transform="rotate(-24 257 169)"/><circle className="planet" cx="257" cy="169" r="57" fill="url(#planet)"/><path className="planet-shadow" d="M257 112a57 57 0 0 1 0 114c-27-30-22-91 0-114Z"/><g className="stars"><circle cx="99" cy="78" r="2"/><circle cx="382" cy="108" r="2.5"/><circle cx="363" cy="285" r="1.5"/><circle cx="112" cy="255" r="2"/><circle cx="180" cy="47" r="1.5"/></g><path className="constellation" d="M99 78l81-31 74 122 108-61 20 177"/><circle className="orbit-moon" cx="364" cy="108" r="6"/></svg><span className="space-label space-one">KEPLER FIELD / 06</span><span className="space-label space-two">DISTANCE: 4.2 LY</span><span className="space-label space-three">NO. 019 — CANDIDATE</span></div>
}

function WorldChapter({ world, index, onExplore }: { world: World; index: number; onExplore: () => void }) {
  return <section className={`world-section world-${world.id}`} id={world.id} style={{ '--world': world.accent } as React.CSSProperties}>
    <div className="world-inner"><div className="world-copy"><div className="eyebrow"><span>{world.number} / 04</span><span>{world.location}</span></div><p className="world-kicker">{world.kind}</p><h2>{world.name === 'CASE ZERO' ? <>CASE<br/><i>ZERO</i></> : world.name === 'MIND LAB' ? <>MIND<br/><i>LAB</i></> : world.name === 'CYBERLAB' ? <>CYBER<span>LAB</span></> : <>OBSER<span>VATORY</span></>}</h2><p className="world-description">{world.preview}</p><button className="text-link" onClick={onExplore}>Enter this world <span>↗</span></button><div className="world-question"><span>FIELD NOTE {world.number}</span><p>{world.question}</p></div></div>
      <div className={`world-visual visual-${index + 1}`}><WorldArt id={world.id}/><div className="visual-index">FIG. {world.number}.0{index + 1} <span>INTERACTIVE STUDY</span></div></div>
    </div><div className="world-seam" aria-hidden="true"><span>{world.location}</span><span>PARADIGM FIELD GUIDE — 2025</span></div>
  </section>
}

function App() {
  const [selected, setSelected] = useState(worlds[0])
  const [menuOpen, setMenuOpen] = useState(false)
  const [intro, setIntro] = useState(true)
  const [discoverMessage, setDiscoverMessage] = useState('')
  const [activeSection, setActiveSection] = useState('top')
  const [toast, setToast] = useState('')
  const [profile, setProfile] = useState<Profile>(readProfile)
  const [activeWorld, setActiveWorld] = useState<WorldId | null>(null)
  const [activeTarget, setActiveTarget] = useState<string>()
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const updateProfile = (change: (current: Profile) => Profile) => setProfile(current => {
    const next = change(current)
    try { localStorage.setItem('paradigm.profile.v1', JSON.stringify(next)) } catch { /* storage can be disabled; current-session progress still works */ }
    return next
  })

  useEffect(() => { const timer = window.setTimeout(() => setIntro(false), 1500); return () => window.clearTimeout(timer) }, [])
  useEffect(() => {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) setActiveSection(entry.target.id) }), { rootMargin: '-35% 0px -55% 0px' })
    document.querySelectorAll('main section[id], #top').forEach(section => observer.observe(section))
    return () => observer.disconnect()
  }, [])
  useEffect(() => { if (!toast) return; const timer = window.setTimeout(() => setToast(''), 2600); return () => window.clearTimeout(timer) }, [toast])
  useEffect(() => {
    if (!activeWorld) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previousOverflow }
  }, [activeWorld])
  useEffect(() => {
    if (!searchOpen) return
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setSearchOpen(false) }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [searchOpen])
  useEffect(() => {
    const shortcuts = (event: KeyboardEvent) => {
      if (event.key === '/' && !activeWorld && !(event.target instanceof HTMLInputElement) && !(event.target instanceof HTMLTextAreaElement)) { event.preventDefault(); setSearchOpen(true) }
      if (event.key === 'Escape' && activeWorld) { setActiveWorld(null); setActiveTarget(undefined) }
    }
    window.addEventListener('keydown', shortcuts)
    return () => window.removeEventListener('keydown', shortcuts)
  }, [activeWorld])

  const searchResults = useMemo(() => {
    const items: SearchResult[] = [
      ...worlds.map(world => ({ world: world.id, id: world.id, title: world.name, description: world.preview, kind: 'WORLD' })),
      ...activityIndex.map(item => ({ world: item.world, id: item.id, title: item.title, description: item.description, kind: 'EXPERIMENT' })),
      ...discoveries.map(item => ({ world: 'observatory' as const, id: item.id, title: item.title, description: item.summary, kind: item.category.toUpperCase() })),
      ...mysteryCases.map(item => ({ world: 'case-zero' as const, id: item.id, title: item.title, description: item.brief, kind: 'CASE FILE' })),
    ]
    const query = searchQuery.trim().toLowerCase()
    const filtered = query ? items.filter(item => `${item.title} ${item.description} ${item.kind}`.toLowerCase().includes(query)) : items
    return filtered.slice(0, 9)
  }, [searchQuery])

  const explore = (world: World) => { setSelected(world); setMenuOpen(false); document.getElementById(world.id)?.scrollIntoView({ behavior: 'smooth' }); setToast(`${world.name} added to your field notes.`) }
  const discover = () => { const options = worlds.filter(w => w.id !== selected.id); const next = options[Math.floor(Math.random() * options.length)]; setSelected(next); setDiscoverMessage(`A note from ${next.name.toLowerCase()}: ${next.question}`); document.getElementById('atlas')?.scrollIntoView({ behavior: 'smooth', block: 'center' }) }
  const addRecent = (world: WorldId, title: string) => updateProfile(current => ({ ...current, recent: [{ world, title }, ...current.recent.filter(item => !(item.world === world && item.title === title))].slice(0, 6) }))
  const enterWorld = (id: WorldId, target?: string) => {
    const world = worlds.find(item => item.id === id) ?? worlds[0]
    setSelected(world); setActiveWorld(id); setActiveTarget(target); setMenuOpen(false); setSearchOpen(false); setSearchQuery(''); addRecent(id, world.name)
  }
  const completeExperience = (world: WorldId, id: string, points: number, badge?: string) => {
    const worldName = worlds.find(item => item.id === world)?.name ?? world
    setToast(`${worldName} · ${id.split('-').join(' ')} recorded · ${points} points`)
    updateProfile(current => {
    const previous = current.completed[world] ?? []
    return { ...current, completed: { ...current.completed, [world]: previous.includes(id) ? previous : [...previous, id] }, scores: { ...current.scores, [world]: Math.max(current.scores[world] ?? 0, points) }, badges: badge && !current.badges.includes(badge) ? [...current.badges, badge] : current.badges }
    })
  }
  const saveDiscovery = (id: string) => updateProfile(current => {
    const saved = current.saved.includes(id) ? current.saved.filter(item => item !== id) : [...current.saved, id]
    const badges = saved.length >= 3 && !current.badges.includes('POCKET ASTRONOMER') ? [...current.badges, 'POCKET ASTRONOMER'] : current.badges
    return { ...current, saved, badges }
  })
  const allCompleted = Object.values(profile.completed).flat().length
  return <div className={`site-shell ${selected.id}`} style={{ '--world': selected.accent } as React.CSSProperties}>
    <div className={`intro-curtain ${intro ? 'is-visible' : ''}`} aria-hidden={!intro}><div className="intro-mark"><span>P</span><i>•</i></div><div className="intro-word">PARADIGM</div><div className="intro-rule"/><small>AN ATLAS FOR THE CURIOUS</small></div>
    <header className="topbar"><Logo/><nav className="desktop-nav" aria-label="Main navigation"><a className={activeSection === 'top' ? 'nav-active' : ''} href="#top">The atlas</a><a className={activeSection === 'worlds' ? 'nav-active' : ''} href="#worlds">Four worlds</a><a href="#field-notes">Your field notes <b className="nav-count">{allCompleted}</b></a><button onClick={discover}>Surprise me <span>↗</span></button><button className="search-trigger" onClick={() => setSearchOpen(true)} aria-label="Search all worlds"><span>⌕</span> Search</button></nav><button className="mobile-search" onClick={() => setSearchOpen(true)} aria-label="Search all worlds">⌕</button><button className={`menu-toggle ${menuOpen ? 'open' : ''}`} aria-expanded={menuOpen} aria-controls="mobile-menu" onClick={() => setMenuOpen(!menuOpen)}><span>{menuOpen ? 'CLOSE' : 'MENU'}</span><i/><i/></button>
      {menuOpen && <div className="mobile-menu" id="mobile-menu"><p className="eyebrow">CHOOSE A DIRECTION</p>{worlds.map(w => <a href={`#${w.id}`} key={w.id} onClick={() => { setSelected(w); setMenuOpen(false) }} style={{ '--world': w.accent } as React.CSSProperties}><span>{w.number}</span>{w.name}<i>↗</i></a>)}<button onClick={discover}>✳ Find me something strange</button></div>}
    </header>
    <main>
      <section className="hero" id="top"><div className="hero-meta"><span>VOL. 01&nbsp;&nbsp; / &nbsp;&nbsp;THE UNFAMILIAR</span><span className="availability"><i/> OPEN FOR EXPLORATION</span></div>
        <div className="hero-heading"><p className="hero-overline">A FIELD GUIDE TO WHAT-IF</p><h1>Curiosity changes<br/><i>everything.</i></h1><p className="hero-subtitle">Four curious worlds. Countless ways to get wonderfully lost.<br/><span>Come in with a question. Leave with a better one.</span></p></div>
        <div className="hero-atlas-wrap" id="atlas"><Atlas selected={selected} onSelect={setSelected}/><aside className="preview-panel" key={selected.id} style={{ '--world': selected.accent } as React.CSSProperties}><div className="preview-top"><span>{selected.number} / SELECTED WORLD</span><span className="live-dot"/></div><h2>{selected.name}</h2><p>{selected.question}</p><button onClick={() => explore(selected)}>Explore this world <span>↗</span></button><small>{selected.location}</small></aside></div>
        <div className={`discovery-note ${discoverMessage ? 'show' : ''}`} aria-live="polite"><span>✳</span>{discoverMessage || 'A little curiosity goes a long way.'}<button onClick={() => setDiscoverMessage('')} aria-label="Dismiss discovery note">×</button></div>
        <a className="scroll-cue" href="#worlds"><span>SCROLL TO WANDER</span><i>↓</i></a><span className="hero-side-note">A SMALL UNIVERSE, MADE FOR BIG QUESTIONS</span>
      </section>
      <section className="index-section" id="worlds"><div className="index-heading"><div><p className="eyebrow">THE FIELD GUIDE / CONTENTS</p><h2>Choose your <i>curiosity.</i></h2></div><p>Different doors. Different rules.<br/>The same invitation to look closer.</p></div><div className="world-index">{worlds.map(world => <button key={world.id} className={`index-entry ${selected.id === world.id ? 'selected' : ''}`} onClick={() => { setSelected(world); document.getElementById(world.id)?.scrollIntoView({ behavior: 'smooth' }) }} style={{ '--world': world.accent } as React.CSSProperties}><span className="index-number">{world.number}</span><span className="index-name">{world.name}</span><span className="index-kind">{world.kind}</span><span className="index-arrow">↗</span></button>)}</div><button className="random-discovery" onClick={discover}><span>✳</span><span>NOT SURE WHERE TO BEGIN?<b>Let the atlas decide</b></span><i>↗</i></button></section>
      <section className="field-notes" id="field-notes"><div className="notes-intro"><p className="eyebrow">YOUR LOCAL FIELD NOTES</p><h2>Some things<br/><i>stay with you.</i></h2><p>What you solve and save lives here on this device.</p><button onClick={() => setSearchOpen(true)}>Search the universe <span>⌕</span></button></div><div className="notes-dashboard"><div className="progress-overview"><span>WORLDS IN PROGRESS</span>{worlds.map(world => { const count = world.id === 'observatory' ? profile.saved.length : (profile.completed[world.id] ?? []).length; const target = world.id === 'case-zero' ? 2 : world.id === 'mind-lab' ? 9 : world.id === 'cyberlab' ? 3 : discoveries.length; return <button key={world.id} onClick={() => enterWorld(world.id)}><span>{world.number}</span><b>{world.name}</b><i>{String(Math.min(100, Math.round(count / target * 100)))}%</i><small><em style={{ width: `${Math.min(100, count / target * 100)}%` }}/></small></button>})}</div><div className="recent-notes"><div><span>RECENTLY EXPLORED</span><a href="#worlds">EXPLORE ALL ↗</a></div>{profile.recent.length ? profile.recent.slice(0, 3).map((item, index) => <button key={`${item.world}-${item.title}`} onClick={() => enterWorld(item.world)}><span>0{index + 1}</span><b>{item.title}</b><i>{worlds.find(world => world.id === item.world)?.name}</i>↗</button>) : <p>Nothing pinned in your memory yet. Open a world and leave a trace.</p>}</div><div className="badge-shelf"><span>BADGES / {profile.badges.length}</span>{profile.badges.length ? profile.badges.map(badge => <b key={badge}>✳ {badge}</b>) : <p>Your first solved challenge will leave a mark here.</p>}</div></div></section>
      {worlds.map((world, index) => <WorldChapter key={world.id} world={world} index={index} onExplore={() => enterWorld(world.id)}/>)}
      <section className="closing-note"><p className="eyebrow">END OF THE KNOWN MAP</p><h2>Keep the<br/><i>question.</i></h2><p>There’s always another way to look.</p><a href="#top">Back to the beginning <span>↑</span></a></section>
    </main>
    <footer className="footer"><Logo/><div><span>MADE FOR THE BEAUTIFUL BUSINESS OF WONDERING.</span><span>PARADIGM — MADE BY DEE DEE.</span></div><a href="#top" aria-label="Back to top">↑</a></footer>
    <div className={`toast ${toast ? 'visible' : ''}`} role="status">{toast}<button onClick={() => setToast('')} aria-label="Dismiss notification">×</button></div>
    {searchOpen && <div className="search-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setSearchOpen(false) }}><section className="search-dialog" role="dialog" aria-modal="true" aria-label="Search the Paradigm universe"><div className="search-dialog-top"><span>FIELD GUIDE / SEARCH</span><button onClick={() => setSearchOpen(false)} aria-label="Close search">×</button></div><label className="search-input-wrap"><span>⌕</span><input autoFocus value={searchQuery} onChange={event => setSearchQuery(event.target.value)} placeholder="Try ‘Venus’, ‘memory’ or ‘evidence’…" aria-label="Search worlds and activities"/><kbd>ESC</kbd></label><div className="search-results" aria-live="polite">{searchResults.length ? searchResults.map(result => <button key={`${result.world}-${result.id}`} onClick={() => enterWorld(result.world, result.id)}><span>{result.kind}</span><div><b>{result.title}</b><small>{result.description}</small></div><i>↗</i></button>) : <div className="search-empty"><b>NOTHING HERE YET.</b><p>Try another phrase, or take the long way around.</p></div>}</div><div className="search-dialog-foot"><span>{searchResults.length} RESULTS / ALL WORLDS</span><span>YOUR SEARCH STAYS HERE</span></div></section></div>}
    {activeWorld && <WorldExperience key={activeWorld} world={worlds.find(world => world.id === activeWorld)!} completed={activeWorld === 'observatory' ? profile.saved.map(id => `saved-${id}`) : profile.completed[activeWorld] ?? []} saved={profile.saved} initialTarget={activeTarget} onClose={() => { setActiveWorld(null); setActiveTarget(undefined) }} onSwitch={id => enterWorld(id)} onComplete={completeExperience} onSave={saveDiscovery} onRecent={title => addRecent(activeWorld, title)}/>}
  </div>
}

export default App
