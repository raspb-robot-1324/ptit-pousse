/** The six things the display can show, as drawn on the new homepage. */
const I = '#17290c';
const eye = (x: number) => `M${x - 26}-10Q${x}-38 ${x + 26}-10`;
const FACES: [string, string, string, JSX.Element][] = [
  ['Idle', 'Tranquille', '#a4e34f', <><path d={eye(-62) + eye(62)} /><path d="M-30 46Q0 66 30 46" /></>],
  ['Curious', 'Curieux', '#ffcb3a', <><g className="p-blink" fill={I} stroke="none"><ellipse cx="-62" cy="-18" rx="19" ry="25" /><ellipse cx="62" cy="-18" rx="19" ry="25" /></g><path d="M-22 46Q0 56 22 46" /></>],
  ['Sleepy', 'Endormi', '#c4a8ff', <><path d="M-88-10Q-62 16-36-10M36-10Q62 16 88-10" /><path d="M-24 50Q0 38 24 50" /></>],
  ['Happy', 'Content', '#ffb3cf', <><path d="M-90-6Q-62-52-34-6M34-6Q62-52 90-6" /><path d="M-40 40Q0 98 40 40" /></>],
  ['Time', 'Heure', '#fff2da', <>{Array.from({ length: 12 }, (_, i) => <circle key={i} cy="-146" r={i % 3 ? 5 : 10} transform={`rotate(${i * 30})`} fill={I} stroke="none" />)}<path d="M0 0L-52-52" strokeWidth="22" /><path d="M0 0L64-92" strokeWidth="15" /><circle r="14" fill="#ff6a3d" stroke="none" /></>],
  ['Weather', 'Météo', '#86c9ff', <><g stroke="#ffcb3a" fill="#ffcb3a" transform="translate(34 -34)"><circle r="50" stroke="none" />{Array.from({ length: 8 }, (_, i) => <path key={i} d="M0-72V-88" transform={`rotate(${i * 45})`} />)}</g><path d="M-62 86a38 38 0 1 1 6-76a52 52 0 0 1 98 6a36 36 0 1 1 6 70z" fill="#fff" stroke="none" /></>],
];

export default function Faces({ fr }: { fr: boolean }) {
  return (
    <ul className="p-facelist">
      {FACES.map(([en, name, color, art]) => (
        <li key={en}>
          <svg viewBox="-180 -180 360 360" aria-hidden="true" fill="none" stroke={I} strokeWidth="14" strokeLinecap="round"><circle r="180" fill="#0b120a" stroke="none" /><circle r="170" fill={color} stroke="none" />{art}</svg>
          {fr ? name : en}
        </li>
      ))}
    </ul>
  );
}
