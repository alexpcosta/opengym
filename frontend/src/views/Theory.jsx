import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore.js'
import { LESSONS, TRACKS } from '../lib/learn-data.js'
import { trackProgress, isDue } from '../lib/learn.js'
import { todayISO, fmtDate } from '../lib/format.js'
import { t } from '../lib/i18n.js'
import Icon from '../components/Icon.jsx'
import TheoryCard from '../components/TheoryCard.jsx'
import { Section, Row } from '../components/ui.jsx'

export default function Theory() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const today = todayISO()
  const status = l => {
    const c = S.learn?.[l.id]
    return !c ? t('New') : isDue(S, l.id, today) ? t('Due') : fmtDate(c.due)
  }
  return <div className="narrow">
    <div className="hdr">
      <div className="row"><button className="iconbtn" onClick={() => nav('/home')} aria-label={t('Home')}><Icon name="chevronLeft" /></button>
        <h1>{t('Theory')}</h1></div>
    </div>
    <TheoryCard always />
    {TRACKS.map(tr => {
      const p = trackProgress(S, tr.id)
      return <Section key={tr.id} title={`${t(tr.title)} · ${p.started} / ${p.total}`} footer={tr.note && t(tr.note)}>
        {LESSONS.filter(l => l.track === tr.id).map(l =>
          <Row key={l.id} icon={tr.icon} iconTint={tr.tint} title={t(l.title)} value={status(l)}
            accessory="chevron" onClick={() => nav('/theory/' + l.id)} />)}
      </Section>
    })}
  </div>
}
