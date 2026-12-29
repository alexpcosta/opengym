import { useEffect, useRef, useState } from 'react'
import { trackOf, capstanRatio } from '../lib/learn.js'
import { buildQuiz, POSES } from '../lib/practice.js'
import { t } from '../lib/i18n.js'
import KnotDiagram from './KnotDiagram.jsx'
import SignalFigure from './SignalFigure.jsx'
import { Button } from './ui.jsx'

const ASK = {
  cross: 'Does the striped strand go over or under here?',
  pose: 'What is this signal?',
  wraps: 'One wrap holds about 7×. What do two wraps hold?',
  chain: 'Tap the moves in order',
}

// How much one unit of pull holds, by number of wraps. The answer bar stays hidden until
// answered, because the size of the surprise is the lesson.
function WrapBars({ shown }) {
  const bars = [0, 1, 2].map(w => capstanRatio(w, 0.3))
  return <svg className="sg" viewBox="0 0 240 200" role="img" aria-label={t('Load held with zero, one and two wraps')}>
    {bars.map((v, w) => {
      const h = Math.max(3, v * 3.4), hide = w === 2 && !shown
      return <g key={w}>
        <rect className={hide ? 'rc-hide' : 'rc-bar'} x={20 + w * 74} y={170 - (hide ? 148 : h)} width="52" height={hide ? 148 : h} rx="4" />
        <text x={46 + w * 74} y={hide ? 102 : 162 - h} textAnchor="middle">{hide ? '?' : Math.round(v) + '×'}</text>
        <text x={46 + w * 74} y="190" textAnchor="middle">{w === 1 ? t('1 wrap') : t('{0} wraps', w)}</text>
      </g>
    })}
  </svg>
}

function Chain({ q, onDone }) {
  const [n, setN] = useState(0)
  const [wrong, setWrong] = useState(null)
  const [missed, setMissed] = useState(false)
  const tap = o => {
    if (o !== q.answer[n]) { setWrong(o); setMissed(true); return }
    setWrong(null); setN(n + 1)
    if (n + 1 === q.answer.length) onDone(!missed)
  }
  return <>
    <ChainPath chain={q.answer} upTo={n} />
    <div className="rc-opts">{q.options.map(o => {
      const used = q.answer.indexOf(o) < n
      return <button key={o} className={'rc-opt' + (wrong === o ? ' bad' : '')} disabled={used} onClick={() => tap(o)}>{t(o)}</button>
    })}</div>
    <div className="small muted rc-say" aria-live="polite">{wrong ? t('Not yet. What has to happen first?') : ''}</div>
  </>
}

export function ChainPath({ chain, upTo = chain.length }) {
  return <ol className="rc-chain">{chain.map((c, i) =>
    <li key={c} className={i < upTo ? 'on' : ''}><span>{i < upTo ? t(c) : ''}</span></li>)}</ol>
}

function Question({ q, lesson, onDone }) {
  const [pick, setPick] = useState(null)
  if (q.kind === 'chain') return <Chain q={q} onDone={onDone} />
  const choose = o => { if (pick === null) { setPick(o); onDone(o === q.answer) } }
  return <>
    {q.kind === 'cross' && <KnotDiagram id={lesson.id} step={q.step} mask={pick === null ? q.crossing : -1} label={t('One crossing is hidden. The striped strand is making this move: {0}', t(lesson.steps[q.step]))} />}
    {q.kind === 'pose' && <SignalFigure pose={q.pose} label={t(POSES[q.pose].looks)} />}
    {q.kind === 'wraps' && <WrapBars shown={pick !== null} />}
    <div className="rc-opts two">{q.options.map(o =>
      <button key={o} disabled={pick !== null} onClick={() => choose(o)}
        className={'rc-opt' + (pick === null ? '' : o === q.answer ? ' good' : o === pick ? ' bad' : '')}>{t(o)}</button>)}</div>
    <div className="small muted rc-say" aria-live="polite">{pick === null ? '' : pick === q.answer ? t('Right.') : t('It was: {0}', t(q.answer))}</div>
  </>
}

// Round one uses the screen, round two takes it away, round three leaves one phrase.
// `children` are the grade buttons, held back until the end.
export default function Practice({ lesson, children }) {
  const [quiz] = useState(() => buildQuiz(lesson))
  const [i, setI] = useState(0)
  const [answered, setAnswered] = useState(false)
  const [right, setRight] = useState(0)
  const [round, setRound] = useState(0)
  const tr = trackOf(lesson)
  const q = quiz[i]
  // the button that moved us on is gone by now; without this, keyboard and screen-reader
  // users are dropped back at the top of the page after every question
  const head = useRef(null)
  const first = useRef(true)
  useEffect(() => { if (first.current) first.current = false; else head.current?.focus() }, [i, round])

  return <div className={'card rc' + (round === 1 ? ' dark' : '')}>
    <div className="rc-rounds">{['See it', 'Picture it', 'Carry it'].map((r, k) =>
      <span key={r} className={k === round ? 'on' : ''} aria-current={k === round ? 'step' : undefined}>{t(r)}</span>)}</div>

    {round === 0 && <>
      <div className="row between rc-ask"><span className="t-head" ref={head} tabIndex={-1}>{t(ASK[q.kind])}</span><span className="small muted rc-n">{i + 1} / {quiz.length}</span></div>
      <Question key={i} q={q} lesson={lesson} onDone={ok => { setAnswered(true); if (ok) setRight(right + 1) }} />
      {answered && <Button variant="primary" onClick={() => { setAnswered(false); i + 1 < quiz.length ? setI(i + 1) : setRound(1) }}>
        {t(i + 1 < quiz.length ? 'Next' : 'Now without the screen')}</Button>}
    </>}

    {round === 1 && <div className="rc-blank">
      <div className="t-head" ref={head} tabIndex={-1}>{t('Phone down. Eyes closed if it is safe.')}</div>
      <p>{t(tr.picture)}</p>
      {lesson.chain && <p>{t('{0} moves. Say each one as you make it.', lesson.chain.length)}</p>}
      <Button variant="tinted" onClick={() => setRound(2)}>{t('I ran it')}</Button>
    </div>}

    {round === 2 && <>
      <div className="rc-cue" ref={head} tabIndex={-1}>{t(lesson.cue)}</div>
      {lesson.chain && <ChainPath chain={lesson.chain} />}
      {lesson.poses && <PoseRow poses={lesson.poses} />}
      <div className="t-head">{t(lesson.q)}</div>
      <div className="t-callout" style={{ margin: '4px 0 14px' }}>{t(lesson.a)}</div>
      <div className="rc-spot">{t(tr.spot)}</div>
      <div className="small muted" style={{ marginBottom: 10 }}>{t('Quiz: {0} of {1}. Grade the run you did without the screen.', right, quiz.length)}</div>
      {children}
    </>}
  </div>
}

export const PoseRow = ({ poses }) => <div className="rc-poses">{poses.map(p =>
  <figure key={p}><SignalFigure pose={p} label={t(POSES[p].name)} /><figcaption>{t(POSES[p].name)}</figcaption></figure>)}</div>
