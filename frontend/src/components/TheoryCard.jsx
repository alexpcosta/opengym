import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore.js'
import { effectiveRoutine } from '../lib/history.js'
import { todayISO } from '../lib/format.js'
import { pickLesson, doneToday, isDue, trackOf } from '../lib/learn.js'
import { t } from '../lib/i18n.js'
import Icon from './Icon.jsx'

// Today's lesson as one row — the same shape as the workout row, so the two halves of
// training read as a pair. `always` keeps offering the next lesson after today's is done.
export default function TheoryCard({ always = false }) {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const today = todayISO()
  const lesson = pickLesson(S, { training: !!effectiveRoutine(S, today), today })
  const done = !lesson || (!always && doneToday(S, today))
  const tr = lesson && trackOf(lesson)
  return <button className="card th-card" onClick={() => nav(done ? '/theory' : '/theory/' + lesson.id)}>
    <span className="lrow-i" style={{ background: done ? 'var(--acc)' : tr.tint }}><Icon name={done ? 'check' : tr.icon} /></span>
    <span className="th-m">
      <span className="lbl2">{t('Theory')}{!done && ' · ' + t(tr.title)}</span>
      <span className="ttl">{done ? t('Done for today') : t(lesson.title)}</span>
    </span>
    {done ? <Icon name="chevronRight" className="chev" />
      : <span className="tag acc">{t(isDue(S, lesson.id, today) ? 'Review' : 'Learn')}</span>}
  </button>
}
