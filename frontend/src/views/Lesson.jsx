import { useState } from 'react'
import { useNavigate, useParams, Navigate } from 'react-router-dom'
import { useStore } from '../store/useStore.js'
import { lessonById, trackOf, reviewCard, capstanRatio, INTERVALS } from '../lib/learn.js'
import { todayISO, fmtNum } from '../lib/format.js'
import { KNOTS } from '../lib/knots.js'
import { t } from '../lib/i18n.js'
import Icon from '../components/Icon.jsx'
import KnotDiagram from '../components/KnotDiagram.jsx'
import Practice, { PoseRow } from '../components/Practice.jsx'
import { Button, Slider } from '../components/ui.jsx'

// Diagram and steps in one card: tap a step, or walk through with the arrows.
function KnotSteps({ lesson }) {
  const [i, setI] = useState(0)
  const n = lesson.steps.length
  return <div className="card">
    <KnotDiagram id={lesson.id} step={i} label={t('{0}, step {1} of {2}', t(lesson.title), i + 1, n)} />
    <div className="row between" style={{ margin: '8px 0' }}>
      <button className="iconbtn kn-nav" disabled={!i} onClick={() => setI(i - 1)} aria-label={t('Previous step')}><Icon name="chevronLeft" /></button>
      <span className="small muted">{t('Step {0} of {1}', i + 1, n)}</span>
      <button className="iconbtn kn-nav" disabled={i === n - 1} onClick={() => setI(i + 1)} aria-label={t('Next step')}><Icon name="chevronRight" /></button>
    </div>
    <ol className="th-steps tap">{lesson.steps.map((s, k) =>
      <li key={k} className={k === i ? 'on' : ''}><button onClick={() => setI(k)} aria-current={k === i ? 'step' : undefined}>{t(s)}</button></li>)}</ol>
  </div>
}

function Capstan() {
  const [wraps, setWraps] = useState(1)
  const [mu, setMu] = useState(0.3)
  return <div className="card">
    <h2>{t('Try it')}</h2>
    <div className="big">{fmtNum(capstanRatio(wraps, mu))}×</div>
    <div className="muted small" style={{ marginBottom: 12 }}>{t('Load held per unit of pull on the free end')}</div>
    <div className="row between small"><span>{t('Wraps')}</span><span>{fmtNum(wraps)}</span></div>
    <Slider value={wraps} min={0} max={4} step={0.5} onChange={setWraps} />
    <div className="row between small" style={{ marginTop: 8 }}><span>{t('Friction (μ)')}</span><span>{mu.toFixed(2)}</span></div>
    <Slider value={mu} min={0.1} max={0.5} step={0.05} onChange={setMu} />
  </div>
}

// Keyed by id, so going straight from one lesson to another never keeps the last one's quiz.
export default function Lesson() {
  const { id } = useParams()
  return <LessonPage key={id} id={id} />
}

function LessonPage({ id }) {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const l = lessonById(id)
  const known = !!S.learn?.[id]
  const [open, setOpen] = useState(!known)
  const [started, setStarted] = useState(known)
  if (!l) return <Navigate to="/theory" replace />

  const card = S.learn?.[l.id]
  const today = todayISO()
  const grade = g => {
    update(s => { s.learn = { ...s.learn, [l.id]: reviewCard(s.learn?.[l.id], g, today) } })
    nav('/theory')
  }
  // each answer says when the lesson comes back, so the choice has a visible consequence
  const Grade = ({ g, label, variant }) =>
    <button className={'btn th-g ' + variant} onClick={() => grade(g)}>
      <span>{t(label)}</span><small>{t('{0} d', INTERVALS[reviewCard(card, g, today).box])}</small>
    </button>

  return <div className="narrow">
    <div className="hdr">
      <div className="row"><button className="iconbtn" onClick={() => nav('/theory')} aria-label={t('Back')}><Icon name="chevronLeft" /></button>
        <div><h1 className="t-title">{t(l.title)}</h1><div className="sub">{t(trackOf(l).title)}</div></div></div>
    </div>
    {!started && <p className="th-why">{t(l.why)}</p>}
    {l.safety && <div className="th-safe"><Icon name="shield" /><span>{t(l.safety)}</span></div>}
    {started && <Practice lesson={l}>
        <div className="row" style={{ gap: 8 }}>
          <Grade g="again" label="Forgot" variant="danger" />
          <Grade g="hard" label="Hard" variant="" />
          <Grade g="good" label="Got it" variant="primary" />
        </div>
      </Practice>}
    {/* on a review the lesson stays folded: looking it up first would answer the quiz */}
    {!open ? <div style={{ marginBottom: 12 }}><Button variant="" onClick={() => setOpen(true)}>{t('Show the lesson again')}</Button></div> : <>
      {l.poses && <div className="card"><PoseRow poses={l.poses} /></div>}
      {KNOTS[l.id] ? <KnotSteps lesson={l} /> : <div className="card">
        <ol className="th-steps">{l.steps.map((s, i) => <li key={i}>{t(s)}</li>)}</ol>
      </div>}
      {l.demo === 'capstan' && <Capstan />}
      <div className="card"><h2>{t('Drill')}</h2><div className="t-callout">{t(l.drill)}</div></div>
    </>}
    {!started && <Button variant="primary" onClick={() => { setOpen(false); setStarted(true); window.scrollTo(0, 0) }}>{t('Test yourself')}</Button>}
  </div>
}
