// A figure giving one crane hand signal. The signalling arm is in the accent colour, motion
// is an arrow, and the hand is drawn large because the hand is what tells signals apart.
const ARM = {
  stop:  { arm: 'M144 96H206', hand: 'M206 96h22', flat: true, move: 'M196 124q17 9 34 0' },
  hoist: { arm: 'M144 96H182V60', hand: 'M182 60V36', loop: [182, 24] },
  lower: { arm: 'M144 96L170 150', hand: 'M170 150L172 176', loop: [172, 190] },
  swing: { arm: 'M144 96H200', hand: 'M200 96h30' },
  boomup: { arm: 'M144 96H202', hand: 'M206 94V68', fist: [206, 96] },
  boomdown: { arm: 'M144 96H202', hand: 'M206 98v26', fist: [206, 96] },
  dog: { arm: 'M144 96L158 130L128 150', hand: '', fist: [122, 150] },
}

function Arm({ p }) {
  return <>
    <path className="sg-arm" d={p.arm} />
    {p.hand && <path className={'sg-hand' + (p.flat ? ' flat' : '')} d={p.hand} />}
    {p.fist && <circle className="sg-fist" cx={p.fist[0]} cy={p.fist[1]} r="10" />}
    {p.move && <path className="sg-move" d={p.move} markerStart="url(#sg-a)" markerEnd="url(#sg-a)" />}
    {p.loop && <path className="sg-move" d={`M${p.loop[0] + 9} ${p.loop[1] - 5}a16 6 0 1 0 6 6`} markerEnd="url(#sg-a)" />}
  </>
}

export default function SignalFigure({ pose, label }) {
  const both = pose === 'estop' || pose === 'dog'
  const p = ARM[pose === 'estop' ? 'stop' : pose]
  return <svg className="sg" viewBox="0 0 240 250" role="img" aria-label={label}>
    <defs><marker id="sg-a" viewBox="0 0 8 8" refX="5" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L8 4L0 8z" /></marker></defs>
    <path className="sg-body" d="M120 100V166M120 166L102 238M120 166L138 238M98 96H142" />
    <circle className="sg-head" cx="120" cy="56" r="19" />
    <path className="sg-hat" d="M97 50a23 21 0 0 1 46 0z" />
    {!both && <path className="sg-body" d="M97 96L84 154" />}
    {both && <g transform="matrix(-1 0 0 1 240 0)"><Arm p={p} /></g>}
    <Arm p={p} />
  </svg>
}
