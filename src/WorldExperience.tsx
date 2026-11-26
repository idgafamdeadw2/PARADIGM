import { useEffect, useMemo, useState } from 'react'
import { discoveries, mysteryCases, worlds, type Discovery, type World, type WorldId } from './worldData'

type Completion = (world: WorldId, id: string, points: number, badge?: string) => void

type Props = {
  world: World
  completed: string[]
  saved: string[]
  initialTarget?: string
  onClose: () => void
  onSwitch: (id: WorldId) => void
  onComplete: Completion
  onSave: (id: string) => void
  onRecent: (title: string) => void
}

const mindSymbols = ['✳', '◉', '◇', '◒']
const patternRounds = [
  { prompt: '2 · 4 · 8 · 16 · ?', options: ['24', '30', '32', '36'], answer: '32', reason: 'Each term doubles. The hidden rule is ×2.' },
  { prompt: '1 · 1 · 2 · 3 · 5 · ?', options: ['6', '7', '8', '10'], answer: '8', reason: 'Each number is the sum of the two before it.' },
  { prompt: 'A · C · F · J · O · ?', options: ['S', 'T', 'U', 'V'], answer: 'U', reason: 'The jumps grow by one letter each time: +2, +3, +4, +5, then +6.' },
]

function StudioHeader({ world, completed, onClose, onSwitch }: Pick<Props, 'world' | 'completed' | 'onClose' | 'onSwitch'>) {
  const progress = Math.min(100, Math.round(completed.length / (world.id === 'case-zero' ? 2 : world.id === 'mind-lab' ? 9 : world.id === 'cyberlab' ? 3 : 8) * 100))
  return <header className="studio-header">
    <button className="studio-back" onClick={onClose}><span>←</span> FIELD GUIDE</button>
    <div className="studio-brand"><span className="studio-brand-mark">P<span>•</span></span><span>PARADIGM / {world.location}</span></div>
    <div className="studio-header-right"><label htmlFor="world-jump">MOVE BETWEEN WORLDS</label><select id="world-jump" value={world.id} onChange={e => onSwitch(e.target.value as WorldId)} aria-label="Switch world">{(['case-zero','mind-lab','cyberlab','observatory'] as const).map(id => <option value={id} key={id}>{id.replace('-', ' ').toUpperCase()}</option>)}</select><div className="studio-progress" aria-label={`${progress}% of this world explored`}><span style={{ width: `${progress}%` }}/></div></div>
  </header>
}

function CaseZero({ completed, onComplete, onRecent, initialTarget }: Pick<Props, 'completed' | 'onComplete' | 'onRecent' | 'initialTarget'>) {
  const [caseId, setCaseId] = useState(() => mysteryCases.some(item => item.id === initialTarget) ? initialTarget! : mysteryCases[0].id)
  const [revealed, setRevealed] = useState<string[]>([])
  const [pinned, setPinned] = useState<string[]>([])
  const [suspect, setSuspect] = useState('')
  const [method, setMethod] = useState('')
  const [result, setResult] = useState<{ score: number; correct: boolean; text: string } | null>(null)
  const current = mysteryCases.find(item => item.id === caseId) ?? mysteryCases[0]
  const caseComplete = completed.includes(`case-${current.id}`)
  const solvedFirst = completed.includes(`case-${mysteryCases[0].id}`)
  const methods = current.id === 'last-chime'
    ? [current.method, 'He borrowed the night guard’s logbook.', 'He hid the miniature inside a display label.']
    : [current.method, 'Ari reached through the mirror and opened the locked case.', 'The technician swapped the bird for a painted replica.']
  const openClue = (id: string, title: string) => { setRevealed(list => list.includes(id) ? list : [...list, id]); onRecent(`${current.title} / ${title}`) }
  const pinClue = (id: string) => setPinned(list => list.includes(id) ? list.filter(item => item !== id) : [...list, id])
  const submit = () => {
    if (!suspect || !method) { setResult({ score: 0, correct: false, text: 'Choose a suspect and a theory before filing your conclusion.' }); return }
    const correct = suspect === current.culprit && method === current.method
    const score = correct ? Math.min(100, Math.max(60, 100 - Math.max(0, 4 - revealed.length) * 10 + Math.min(20, pinned.length * 5))) : suspect === current.culprit || method === current.method ? 35 : 10
    setResult({ score, correct, text: correct ? current.explanation : `The record doesn’t support that theory yet. ${current.explanation}` })
    if (correct) onComplete('case-zero', `case-${current.id}`, score, current.id === 'last-chime' ? 'KEY SLEUTH' : 'ARCHIVE KEEPER')
  }

  return <div className="case-workspace">
    <div className="studio-eyebrow"><span>INVESTIGATION ARCHIVE</span><span>FILES 02 / {completed.filter(id => id.startsWith('case-')).length} SOLVED</span></div>
    <div className="case-heading"><div><p>CASE ZERO / ACTIVE DOSSIER</p><h1>Every clue leaves<br/><i>a trace.</i></h1></div><div className="case-stamp">EVIDENCE<br/>IS A STORY</div></div>
    <div className="case-layout">
      <aside className="case-rail"><div className="rail-heading">CASE FILES <span>02</span></div>{mysteryCases.map((item, index) => {
        const locked = index > 0 && !solvedFirst
        return <button key={item.id} className={`case-file ${caseId === item.id ? 'current' : ''} ${locked ? 'locked' : ''}`} disabled={locked} onClick={() => { setCaseId(item.id); setRevealed([]); setPinned([]); setSuspect(''); setMethod(''); setResult(null); onRecent(item.title) }}><span className="file-code">CASE / 0{index + 1}</span><b>{item.title}</b><span>{item.difficulty} · {locked ? 'LOCKED' : completed.includes(`case-${item.id}`) ? 'CLOSED' : 'OPEN'}</span></button>
      })}<div className="rail-note"><span>ARCHIVE NOTE</span><p>Second file opens when the first theory holds up.</p></div></aside>
      <article className="case-dossier"><div className="dossier-top"><div><span>{current.subtitle}</span><h2>{current.title}</h2></div><span className="difficulty">{current.difficulty}</span></div><p className="case-brief">{current.brief}</p>
        <div className="case-toolbar"><span>THE EVIDENCE TABLE <b>{revealed.length}/{current.clues.length} EXAMINED</b></span><span>{pinned.length} PINNED</span></div>
        <div className="evidence-grid">{current.clues.map((clue, index) => {
          const isRevealed = revealed.includes(clue.id)
          const isPinned = pinned.includes(clue.id)
          return <article className={`evidence-file ${isRevealed ? 'examined' : ''} ${isPinned ? 'pinned' : ''}`} key={clue.id}>
            <button className="evidence-open" onClick={() => openClue(clue.id, clue.title)} aria-expanded={isRevealed}><span className="evidence-no">EVIDENCE 0{index + 1}</span><span className="evidence-pin" aria-hidden="true">{isPinned ? '●' : '＋'}</span><h3>{clue.title}</h3><p>{clue.note}</p><span className="evidence-time">{clue.time} / LOGGED</span></button>
            {isRevealed && <div className="evidence-detail"><p>{clue.detail}</p><button onClick={() => pinClue(clue.id)}>{isPinned ? 'Unpin from board −' : 'Pin to board ＋'}</button></div>}
          </article>
        })}</div>
        <div className="case-board"><div className="board-title"><span>01 / WORKING BOARD</span><span>CLICK CLUES TO EXAMINE · PIN TO CONNECT</span></div><div className="board-content">
          <div className="board-thread" aria-hidden="true"><svg viewBox="0 0 600 110"><path d="M80 34 C200 5 255 105 360 50 S495 10 535 72"/></svg></div>
          {pinned.length === 0 ? <p className="board-empty">Your board is clear. Examine a clue and pin it here to start connecting the evidence.</p> : <div className="pinned-clues">{current.clues.filter(clue => pinned.includes(clue.id)).map(clue => <button key={clue.id} className="pinned-note" onClick={() => pinClue(clue.id)}><span>{clue.time}</span><b>{clue.title}</b><i>×</i></button>)}</div>}
        </div></div>
        <div className="timeline"><div className="board-title"><span>02 / RECONSTRUCT THE EVENING</span><span>ORDER BY RECORDED TIME</span></div><div className="timeline-track">{[...current.clues].sort((a,b) => a.time.localeCompare(b.time)).map(clue => <div key={clue.id} className={`timeline-point ${revealed.includes(clue.id) ? 'seen' : ''}`}><b>{clue.time}</b><span/><small>{clue.title}</small></div>)}</div></div>
        <div className="suspect-grid"><div className="board-title"><span>03 / PERSONS OF INTEREST</span><span>SELECT TO REVIEW</span></div>{current.suspects.map(person => <button className={`suspect-note ${suspect === person.name ? 'selected' : ''}`} key={person.name} onClick={() => { setSuspect(person.name); onRecent(`${current.title} / ${person.name}`) }}><span>{suspect === person.name ? 'UNDER REVIEW' : 'PERSON OF INTEREST'}</span><b>{person.name}</b><i>{person.role}</i><p>{person.note}</p></button>)}</div>
        <section className="theory-form"><div className="board-title"><span>04 / FILE YOUR THEORY</span><span>DEDUCTION REQUIRED</span></div><label>Who is responsible?<select value={suspect} onChange={event => setSuspect(event.target.value)}><option value="">Choose a person…</option>{current.suspects.map(person => <option key={person.name}>{person.name}</option>)}</select></label><fieldset><legend>Which explanation fits the evidence?</legend>{methods.map(choice => <label className={`theory-option ${method === choice ? 'picked' : ''}`} key={choice}><input type="radio" name="case-method" checked={method === choice} onChange={() => setMethod(choice)}/><span>{choice}</span></label>)}</fieldset><button className="file-theory" onClick={submit} disabled={!!result?.correct}>File final theory <span>↗</span></button>{result && <div className={`theory-result ${result.correct ? 'right' : 'wrong'}`} role="status"><div><b>{result.correct ? 'CASE CLOSED' : 'THEORY REVIEW'}</b><span>{result.score} / 100 DEDUCTION SCORE</span></div><p>{result.text}</p>{result.correct && caseComplete && <small>This file is in your archive. Your best result is saved on this device.</small>}</div>}</section>
      </article>
    </div>
  </div>
}

function MindLab({ completed, onComplete, initialTarget }: Pick<Props, 'completed' | 'onComplete' | 'initialTarget'>) {
  const [activity, setActivity] = useState(['patterns','logic','attention'].includes(initialTarget ?? '') ? initialTarget! : 'memory')
  const [memoryPhase, setMemoryPhase] = useState<'study' | 'recall' | 'result' | null>(null)
  const [memoryInput, setMemoryInput] = useState<number[]>([])
  const [memoryMessage, setMemoryMessage] = useState('')
  const [patternChoice, setPatternChoice] = useState('')
  const [patternMessage, setPatternMessage] = useState('')
  const [logicChoice, setLogicChoice] = useState('')
  const [logicMessage, setLogicMessage] = useState('')
  const [attentionFound, setAttentionFound] = useState(false)
  const [reactionPhase, setReactionPhase] = useState<'ready' | 'wait' | 'go' | 'result' | 'early'>('ready')
  const [reactionStart, setReactionStart] = useState(0)
  const [reactionElapsed, setReactionElapsed] = useState<number | null>(null)
  const memoryLevel = completed.filter(id => id.startsWith('memory-')).length + 1
  const patternLevel = completed.filter(id => id.startsWith('patterns-')).length
  const round = patternRounds[patternLevel % patternRounds.length]
  const sequence = useMemo(() => Array.from({ length: Math.min(3 + memoryLevel, 7) }, (_, i) => (i * 3 + memoryLevel) % 4), [memoryLevel])
  const activities = [
    { id: 'memory', number: '01', title: 'Echo memory', sub: 'WORKING MEMORY' },
    { id: 'patterns', number: '02', title: 'Pattern language', sub: 'SEQUENCE / 03' },
    { id: 'logic', number: '03', title: 'Two switches', sub: 'LOGIC GATE' },
    { id: 'attention', number: '04', title: 'Attention field', sub: 'VISUAL SEARCH' },
    { id: 'reaction', number: '05', title: 'Signal reflex', sub: 'REACTION TIME' },
  ]
  useEffect(() => {
    if (reactionPhase !== 'wait') return
    const timer = window.setTimeout(() => { setReactionStart(performance.now()); setReactionPhase('go') }, 1100 + Math.random() * 1300)
    return () => window.clearTimeout(timer)
  }, [reactionPhase])
  const submitPattern = () => {
    const correct = patternChoice === round.answer
    setPatternMessage(correct ? `Level ${patternLevel + 1} complete. ${round.reason}` : `Try another pattern. Hint: ${round.reason}`)
    if (correct) onComplete('mind-lab', `patterns-${patternLevel + 1}`, 85 + Math.max(0, 3 - patternLevel) * 5, 'PATTERN EYE')
  }
  const submitLogic = () => {
    const correct = logicChoice === 'ON'
    setLogicMessage(correct ? 'Correct. XOR is true when exactly one input is true.' : 'Not quite. XOR means “exclusive OR”: exactly one input must be true.')
    if (correct) onComplete('mind-lab', 'logic-switches', 90, 'LOGIC LANTERN')
  }

  return <div className="mind-workspace">
    <div className="studio-eyebrow"><span>COGNITIVE PLAYGROUND</span><span>TEST YOUR ASSUMPTIONS</span></div><div className="mind-heading"><p>CONTROLLED EXPERIMENT / YOU ARE THE SUBJECT</p><h1>Notice what<br/><i>notices you.</i></h1><div className="mind-orbit-ornament" aria-hidden="true">◎</div></div>
    <div className="mind-split"><nav className="activity-index" aria-label="Mind Lab activities"><p className="index-label">CHOOSE AN EXPERIMENT</p>{activities.map(item => <button key={item.id} className={activity === item.id ? 'active' : ''} onClick={() => setActivity(item.id)}><span>{item.number}</span><b>{item.title}</b><small>{item.sub}</small><i>↗</i></button>)}<div className="mind-level"><span>YOUR CURRENT STREAK</span><b>{Math.min(4, completed.filter(id => ['logic-switches','attention-field'].includes(id) || id.startsWith('memory-') || id.startsWith('patterns-')).length)} <small>EXPERIMENTS</small></b><div className="level-track"><i style={{ width: `${Math.min(100, completed.length * 14)}%` }}/></div></div></nav>
      <div className="experiment-stage">
        <div className="experiment-meta"><span>MIND LAB / {activities.find(item => item.id === activity)?.sub}</span><span>LEVEL {activity === 'memory' ? String(Math.min(memoryLevel, 7)).padStart(2, '0') : String(Math.min(patternLevel + 1, 3)).padStart(2, '0')}</span></div>
        {activity === 'memory' && <section className="experiment memory-experiment"><div className="experiment-title"><span>01 / ECHO MEMORY</span><h2>Hold the rhythm.</h2><p>A sequence appears. When it’s gone, repeat it in the same order.</p></div><div className={`memory-sequence ${memoryPhase === 'study' ? 'studying' : ''}`}>{memoryPhase === 'study' ? sequence.map((symbol, i) => <span key={i} style={{ animationDelay: `${i * .2}s` }}>{mindSymbols[symbol]}</span>) : <span className="memory-question">{memoryPhase === 'result' ? '✳' : '•••'}</span>}</div>{memoryPhase === 'study' ? <><p className="experiment-hint">Take a moment to remember the sequence.</p><button className="experiment-cta" onClick={() => { setMemoryPhase('recall'); setMemoryInput([]) }}>Hide &amp; begin recall <span>↗</span></button></> : memoryPhase === 'recall' ? <><p className="experiment-hint">Your recall: {memoryInput.length} / {sequence.length}</p><div className="memory-pads">{mindSymbols.map((symbol, i) => <button key={symbol} onClick={() => { const next = [...memoryInput, i]; setMemoryInput(next); if (next.length === sequence.length) { const correct = next.every((value, index) => value === sequence[index]); setMemoryPhase('result'); setMemoryMessage(correct ? `Exactly right. Level ${memoryLevel} complete.` : `The sequence was ${sequence.map(value => mindSymbols[value]).join(' ')}. Reset and try again.`); if (correct) onComplete('mind-lab', `memory-${memoryLevel}`, 80 + memoryLevel * 5, 'ECHO KEEPER') } }} aria-label={`Choose symbol ${i + 1}`}>{symbol}</button>)}</div><button className="reset-experiment" onClick={() => { setMemoryPhase(null); setMemoryInput([]); setMemoryMessage('') }}>Reset experiment</button><p className="experiment-feedback" aria-live="polite">{memoryMessage}</p></> : memoryPhase === 'result' ? <><p className="experiment-feedback" role="status">{memoryMessage}</p><button className="experiment-cta" onClick={() => { setMemoryPhase(memoryMessage.startsWith('Exactly') ? 'study' : null); setMemoryInput([]); setMemoryMessage('') }}>{memoryMessage.startsWith('Exactly') ? `Begin level ${memoryLevel} · harder` : 'Try this level again'} <span>↗</span></button></> : <button className="experiment-cta" onClick={() => { setMemoryPhase('study'); setMemoryMessage('') }}>Begin level {memoryLevel} <span>↗</span></button>}</section>}
        {activity === 'patterns' && <section className="experiment pattern-experiment"><div className="experiment-title"><span>02 / PATTERN LANGUAGE</span><h2>The rule is hiding.</h2><p>Which value completes the sequence? Look for the operation, not the shape.</p></div><div className="pattern-sequence">{round.prompt.split(' · ').map((value, i) => <span key={i}>{value}</span>)}</div><div className="answer-options">{round.options.map(choice => <button className={patternChoice === choice ? 'selected' : ''} key={choice} onClick={() => setPatternChoice(choice)}>{choice}</button>)}</div><button className="experiment-cta" onClick={submitPattern}>Check the pattern <span>↗</span></button><p className="experiment-feedback" aria-live="polite">{patternMessage}</p></section>}
        {activity === 'logic' && <section className="experiment logic-experiment"><div className="experiment-title"><span>03 / LOGIC GATE</span><h2>Two switches.</h2><p>The lamp lights when exactly one switch is up. What happens when A is up and B is down?</p></div><div className="logic-circuit"><div className="switch-symbol on">A <i>ON</i></div><div className="logic-gate">XOR</div><div className="switch-symbol">B <i>OFF</i></div><div className="circuit-lamp">◉</div></div><div className="answer-options logic-options">{['ON', 'OFF'].map(choice => <button className={logicChoice === choice ? 'selected' : ''} key={choice} onClick={() => setLogicChoice(choice)}>{choice}</button>)}</div><button className="experiment-cta" onClick={submitLogic}>Test the circuit <span>↗</span></button><p className="experiment-feedback" aria-live="polite">{logicMessage}</p></section>}
        {activity === 'attention' && <section className="experiment attention-experiment"><div className="experiment-title"><span>04 / VISUAL SEARCH</span><h2>Find the interruption.</h2><p>One symbol breaks the field. Find the diamond. There is no timer; look carefully.</p></div><div className="attention-field">{Array.from({ length: 36 }, (_, i) => <button key={i} className={i === 22 ? 'target-symbol' : ''} aria-label={`Symbol ${i + 1}${i === 22 ? ', the diamond target' : ''}`} onClick={() => { if (i === 22) { setAttentionFound(true); onComplete('mind-lab', 'attention-field', 100, 'FOCUS FINDER') } else setAttentionFound(false) }}>{i === 22 ? '◇' : '◈'}</button>)}</div><p className="experiment-feedback" aria-live="polite">{attentionFound ? 'Found. The diamond was the single break in a field of similar forms.' : 'Select the one diamond.'}</p></section>}
        {activity === 'reaction' && <section className="experiment reaction-experiment"><div className="experiment-title"><span>05 / REACTION WINDOW</span><h2>Wait for the signal.</h2><p>Let the field settle. Tap once it turns coral. A false start simply resets the trial.</p></div><button className={`reaction-field phase-${reactionPhase}`} onClick={() => { if (reactionPhase === 'ready' || reactionPhase === 'result' || reactionPhase === 'early') { setReactionElapsed(null); setReactionPhase('wait') } else if (reactionPhase === 'wait') { setReactionPhase('early') } else { const elapsed = Math.round(performance.now() - reactionStart); setReactionElapsed(elapsed); setReactionPhase('result'); onComplete('mind-lab', 'reaction-window', Math.max(60, 100 - Math.round(elapsed / 18)), 'QUICK SIGNAL') } }} aria-live="polite">{reactionPhase === 'ready' ? 'BEGIN TRIAL' : reactionPhase === 'wait' ? 'WAIT FOR IT…' : reactionPhase === 'go' ? 'TAP NOW' : reactionPhase === 'early' ? 'TOO EARLY — RESET' : `${reactionElapsed} MS`}<span>✳</span></button><p className="experiment-feedback">{reactionPhase === 'result' ? `Your response: ${reactionElapsed} milliseconds. Reaction time changes with context, practice, and attention.` : reactionPhase === 'early' ? 'The signal had not appeared yet. Take a breath and try again.' : 'No score is a measure of intelligence. This is a tiny timing experiment.'}</p></section>}
        <div className="experiment-footnote"><span>YOUR RESULTS STAY ON THIS DEVICE</span><span>NO PERSONALITY LABELS · JUST PATTERNS TO NOTICE</span></div>
      </div>
    </div>
  </div>
}

const missions = [
  { id: 'expression', title: 'Read the expression', level: '01 / CODE READING', question: 'What does this expression return?', code: '2 + 3 * 2', options: ['10', '8', '12'], answer: '8', explanation: 'Multiplication has priority, so 3 × 2 happens first. Then 2 is added.' },
  { id: 'message-check', title: 'A message that feels off', level: '02 / SAFETY SIGNAL', question: 'An urgent email says your account will close. The sender is support@paypa1.com. What is the safest next move?', code: 'FROM: support@paypa1.com\nSUBJECT: ACT NOW — verify today', options: ['Open the link to check quickly', 'Do not click. Visit the known official address yourself', 'Reply and ask if it is real'], answer: 'Do not click. Visit the known official address yourself', explanation: 'A lookalike sender and pressure to act are warning signs. Go to the service using a saved bookmark or address you already know.' },
  { id: 'logic-route', title: 'Route the signal', level: '03 / BOOLEAN LOGIC', question: 'The safe route opens when (A OR B) AND NOT C. A=true, B=false, C=true. Does it open?', code: 'route = (A || B) && !C', options: ['OPEN', 'CLOSED'], answer: 'CLOSED', explanation: 'A OR B is true, but C is true, so NOT C is false. True AND false means the route stays closed.' },
]

function Cyberlab({ completed, onComplete, initialTarget }: Pick<Props, 'completed' | 'onComplete' | 'initialTarget'>) {
  const initialMission = initialTarget === 'message-check' ? 'message-check' : initialTarget === 'logic-route' ? 'logic-route' : 'expression'
  const [missionId, setMissionId] = useState(initialMission)
  const [choice, setChoice] = useState('')
  const [feedback, setFeedback] = useState('')
  const [terminalInput, setTerminalInput] = useState('')
  const [terminalLines, setTerminalLines] = useState(['PARADIGM / SAFE SANDBOX', 'Type help to see the available local commands.'])
  const mission = missions.find(item => item.id === missionId) ?? missions[0]
  const solvedCount = completed.filter(id => id.startsWith('mission-')).length
  const available = (item: typeof missions[number]) => item.id === 'expression' || (item.id === 'message-check' && completed.includes('mission-expression')) || (item.id === 'logic-route' && completed.includes('mission-message-check'))
  const submit = () => {
    const correct = choice === mission.answer
    setFeedback(correct ? mission.explanation : `Not quite. Try again. ${mission.explanation}`)
    if (correct) onComplete('cyberlab', `mission-${mission.id}`, 90, mission.id === 'message-check' ? 'SAFE SIGNAL' : 'NODE NAVIGATOR')
  }
  const runLocalCommand = () => {
    const command = terminalInput.trim().toLowerCase()
    const outputs: Record<string, string> = {
      help: 'Commands: help · status · inspect sample · clear',
      status: 'SANDBOX: local only · no network · no files · all systems safe',
      'inspect sample': 'SAMPLE: unknown sender · urgent request · lookalike domain. Never open a suspicious link.',
      clear: '',
    }
    const response = outputs[command]
    setTerminalLines(command === 'clear' ? ['PARADIGM / SAFE SANDBOX'] : [...terminalLines.slice(-5), `> ${command || '(empty)'}`, response ?? 'Unknown command. Try help for the safe command list.'])
    setTerminalInput('')
  }

  return <div className="cyber-workspace">
    <div className="studio-eyebrow"><span>LOCAL SANDBOX / NO NETWORK ACCESS</span><span>{solvedCount} / 03 MISSIONS PASSED</span></div>
    <div className="cyber-heading"><div><p>THE DIGITAL FRONTIER / SAFE PRACTICE</p><h1>Think in<br/><i>systems.</i></h1></div><div className="signal-status"><span className="signal-indicator"/> SANDBOX ONLINE <small>LOCAL / DISCONNECTED</small></div></div>
    <div className="cyber-layout"><aside className="mission-list"><span>MISSION QUEUE</span>{missions.map((item, index) => {
      const locked = !available(item)
      return <button key={item.id} disabled={locked} className={`${missionId === item.id ? 'active' : ''} ${locked ? 'locked' : ''}`} onClick={() => { setMissionId(item.id); setChoice(''); setFeedback('') }}><span>{locked ? '▧' : completed.includes(`mission-${item.id}`) ? '✓' : `0${index + 1}`}</span><b>{item.title}</b><small>{locked ? 'LOCKED — PASS PRIOR MISSION' : item.level}</small><i>↗</i></button>
    })}<div className="safety-note"><b>SAFE BY DESIGN</b><p>Challenges run in this page only. No real systems, accounts, files, or networks are touched.</p></div></aside>
      <div className="cyber-console"><div className="console-top"><span><i/><i/><i/> PARADIGM / LEARNING NODE</span><span>SIMULATION 1.0</span></div><div className="console-body"><div className="console-breadcrumb">MISSION {mission.level}</div><h2>{mission.title}</h2><p>{mission.question}</p><pre>{mission.code}</pre><div className="console-options">{mission.options.map(option => <button className={choice === option ? 'selected' : ''} key={option} onClick={() => setChoice(option)}><span>{choice === option ? '●' : '○'}</span>{option}</button>)}</div><button className="console-submit" onClick={submit}>Run answer <span>↗</span></button>{feedback && <p className={`console-feedback ${choice === mission.answer ? 'correct' : ''}`} role="status">{feedback}</p>}</div>
        <div className="terminal-window"><div className="terminal-heading"><span>LOCAL TERMINAL</span><span>READ-ONLY SIMULATION</span></div><div className="terminal-lines" aria-live="polite">{terminalLines.map((line, index) => <p key={`${index}-${line}`}>{line}</p>)}</div><form onSubmit={event => { event.preventDefault(); runLocalCommand() }}><label htmlFor="safe-command">$</label><input id="safe-command" value={terminalInput} onChange={event => setTerminalInput(event.target.value)} aria-label="Enter a safe sandbox command" placeholder="type help" autoComplete="off"/><button>RUN</button></form></div>
      </div>
    </div>
  </div>
}

function Observatory({ saved, onSave, onRecent, initialTarget }: Pick<Props, 'saved' | 'onSave' | 'onRecent' | 'initialTarget'>) {
  const [category, setCategory] = useState('All')
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState(initialTarget && discoveries.some(item => item.id === initialTarget) ? initialTarget : discoveries[0].id)
  const [randomMessage, setRandomMessage] = useState('')
  const categories = ['All', ...Array.from(new Set(discoveries.map(item => item.category)))]
  const filtered = useMemo(() => discoveries.filter(item => (category === 'All' || item.category === category) && `${item.title} ${item.summary} ${item.category} ${item.year}`.toLowerCase().includes(query.toLowerCase())), [category, query])
  const selected = filtered.find(item => item.id === selectedId) ?? filtered[0] ?? discoveries[0]
  const openDiscovery = (item: Discovery) => { setSelectedId(item.id); onRecent(item.title); setRandomMessage('') }
  const random = () => { const other = filtered.filter(item => item.id !== selected.id); const next = (other.length ? other : discoveries)[Math.floor(Math.random() * (other.length || discoveries.length))]; openDiscovery(next); setRandomMessage('A new point of light, selected at random.') }
  const related = selected.related.map(id => discoveries.find(item => item.id === id)).filter((item): item is Discovery => !!item)

  return <div className="observatory-workspace">
    <div className="studio-eyebrow"><span>OBSERVATORY / OPEN INDEX</span><span>FIELD NOTES {String(discoveries.length).padStart(2,'0')}</span></div>
    <div className="observatory-heading"><div><p>THE MAP ENDS. THE WONDERING DOESN’T.</p><h1>Out there,<br/><i>and in here.</i></h1></div><div className="star-chart" aria-hidden="true"><svg viewBox="0 0 190 150"><ellipse cx="94" cy="77" rx="77" ry="26" transform="rotate(-25 94 77)"/><ellipse cx="94" cy="77" rx="58" ry="41" transform="rotate(40 94 77)"/><circle cx="94" cy="77" r="14"/><path d="M94 15v124M25 77h138M44 31l100 92"/><circle cx="145" cy="45" r="3"/><circle cx="46" cy="106" r="2"/></svg><span>SECTOR 04 / YOU ARE HERE</span></div></div>
    <div className="observatory-controls"><label className="discovery-search"><span>⌕</span><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search field notes…" aria-label="Search discoveries"/><kbd>/</kbd></label><button className="random-constellation" onClick={random}>✳ Random discovery <span>↗</span></button></div>
    <div className="category-tabs" aria-label="Filter discoveries by category">{categories.map(item => <button key={item} className={category === item ? 'active' : ''} onClick={() => setCategory(item)}>{item}<small>{item === 'All' ? discoveries.length : discoveries.filter(discovery => discovery.category === item).length}</small></button>)}</div>
    <div className="observatory-layout"><nav className="discovery-list" aria-label="Discoveries">{filtered.length ? filtered.map((item, index) => <button className={`discovery-row ${selectedId === item.id ? 'active' : ''}`} key={item.id} onClick={() => openDiscovery(item)}><span>{String(index + 1).padStart(2,'0')}</span><div><small>{item.category} / {item.year}</small><b>{item.title}</b><p>{item.summary}</p></div><i>↗</i></button>) : <div className="discovery-empty"><span>NO STARS IN THIS PATCH</span><p>Try another word or category. The sky is larger than the filter.</p><button onClick={() => { setQuery(''); setCategory('All') }}>Reset the index</button></div>}</nav>
      {filtered.length > 0 && <article className="discovery-detail" key={selected.id}><div className="discovery-illustration" aria-hidden="true"><svg viewBox="0 0 440 230"><defs><radialGradient id="deepstar"><stop stopColor="#f4d7a4"/><stop offset="1" stopColor="#d68c78"/></radialGradient></defs><path d="M20 116 C110 8 320 14 418 116"/><path d="M22 159C130 231 326 228 417 80"/><path d="M32 70C143 109 310 95 405 176"/><circle cx="224" cy="116" r="51" fill="url(#deepstar)"/><ellipse cx="224" cy="116" rx="83" ry="24" transform="rotate(-23 224 116)"/><circle cx="69" cy="76" r="2"/><circle cx="350" cy="51" r="2"/><circle cx="375" cy="179" r="2"/><circle cx="101" cy="184" r="1.5"/></svg><span>{selected.distance}</span></div><div className="discovery-detail-meta"><span>{selected.category} / {selected.year}</span><button className={saved.includes(selected.id) ? 'saved' : ''} onClick={() => onSave(selected.id)} aria-pressed={saved.includes(selected.id)}>{saved.includes(selected.id) ? '★ Saved' : '☆ Save note'}</button></div><h2>{selected.title}</h2><p className="discovery-summary">{selected.summary}</p><p className="discovery-description">{selected.detail}</p><div className="fact-pullquote"><span>A POINT TO KEEP</span><b>{selected.fact}</b></div><div className="related-discoveries"><span>FOLLOW THE THREAD</span>{related.map(item => <button key={item.id} onClick={() => openDiscovery(item)}>{item.title}<i>↗</i></button>)}</div><a className="source-link" href={selected.source} target="_blank" rel="noreferrer">Explore the source <span>↗</span></a></article>}
    </div>{randomMessage && <p className="observatory-random-note" role="status">✳ {randomMessage}</p>}
    <div className="observatory-footnote"><span>COLLECT NOTES WITH ☆</span><span>{saved.length} SAVED TO YOUR POCKET ATLAS</span></div>
  </div>
}

export default function WorldExperience(props: Props) {
  const { world, completed, onClose, onSwitch, onComplete, onSave, onRecent, saved, initialTarget } = props
  const title = world.id === 'case-zero' ? 'THE INVESTIGATION ARCHIVE' : world.id === 'mind-lab' ? 'THE HUMAN MIND' : world.id === 'cyberlab' ? 'THE DIGITAL FRONTIER' : 'BEYOND THE KNOWN'
  return <div className={`world-studio studio-${world.id}`} role="dialog" aria-modal="true" aria-label={`${world.name} experience`}>
    <StudioHeader world={world} completed={completed} onClose={onClose} onSwitch={onSwitch}/>
    <div className="studio-page"><div className="studio-world-title"><span>{world.number} / 04</span><h2>{title}</h2><span>FIELD GUIDE / {world.name}</span></div>
      {world.id === 'case-zero' && <CaseZero completed={completed} onComplete={onComplete} onRecent={onRecent} initialTarget={initialTarget}/>}
      {world.id === 'mind-lab' && <MindLab completed={completed} onComplete={onComplete} initialTarget={initialTarget}/>}
      {world.id === 'cyberlab' && <Cyberlab completed={completed} onComplete={onComplete} initialTarget={initialTarget}/>}
      {world.id === 'observatory' && <Observatory saved={saved} onSave={onSave} onRecent={onRecent} initialTarget={initialTarget}/>}
      <footer className="studio-footer"><span>PARADIGM — MADE BY DEE DEE.</span><button onClick={onClose}>Return to the field guide ↑</button><span>PROGRESS SAVES ON THIS DEVICE</span></footer>
    </div>
    <div className="world-activity-switch" aria-label="Open another world">{worlds.filter(item => item.id !== world.id).map(item => <button key={item.id} onClick={() => onSwitch(item.id)}>{item.name}<span>↗</span></button>)}</div>
  </div>
}
