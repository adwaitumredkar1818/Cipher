import React from 'react';
import { motion } from 'motion/react';
import { Building2, CheckCircle2, Circle, Monitor, Shield, Users } from 'lucide-react';
import { EASE, MonoTag, StickyChapter, TrustNote } from '../primitives';

const DEPTS = [
  { name: 'Local police station', sub: 'Pune Railway Station area', icon: Shield, pos: { x: 16, y: 18 }, active: true, task: 'Preliminary review' },
  { name: 'Cybercrime cell', sub: 'Device & IMEI tracing', icon: Monitor, pos: { x: 84, y: 18 }, active: true, task: 'IMEI block request' },
  { name: 'Women & child safety', sub: 'Not applicable to this report', icon: Users, pos: { x: 16, y: 82 }, active: false, task: '' },
  { name: 'Transport administration', sub: 'Public bus shelter', icon: Building2, pos: { x: 84, y: 82 }, active: true, task: 'CCTV footage request' },
];

const CHECKS = ['Jurisdiction', 'Category policy', 'Consent & privacy'];

// Accurate geographic outline of India (lon, lat) projected into a 128×100 SVG space.
const INDIA_OUTLINE: [number, number][] = [
  [68.4, 23.6], [69.1, 22.4], [70.2, 21.0], [71.2, 20.8], [72.6, 21.2], [72.8, 20.2], [72.85, 19.0], [73.2, 17.5],
  [73.7, 15.9], [74.3, 14.6], [74.8, 13.0], [75.4, 11.7], [76.0, 10.4], [76.5, 9.2], [77.2, 8.3], [77.6, 8.1],
  [78.2, 8.9], [78.9, 9.4], [79.3, 10.3], [79.85, 10.4], [79.85, 11.9], [80.3, 13.2], [80.2, 15.0], [80.9, 15.8],
  [81.6, 16.3], [82.4, 16.8], [83.4, 17.8], [84.6, 19.0], [85.6, 19.8], [86.6, 20.4], [87.0, 21.4], [87.9, 21.7],
  [88.8, 21.6], [89.0, 22.6], [88.7, 23.6], [88.2, 24.4], [88.6, 25.4], [88.3, 26.4], [89.8, 26.0], [90.6, 25.2],
  [92.0, 25.1], [92.3, 23.7], [92.6, 22.0], [93.2, 22.3], [93.4, 23.8], [94.2, 24.2], [94.7, 25.4], [95.2, 26.6],
  [96.2, 27.3], [97.2, 27.9], [96.3, 28.8], [95.3, 29.2], [94.2, 29.3], [93.0, 28.6], [92.0, 27.9], [90.2, 26.9],
  [89.6, 26.8], [88.9, 27.2], [88.9, 27.9], [88.1, 27.9], [88.0, 26.8], [87.0, 26.4], [85.6, 26.9], [84.6, 27.3],
  [83.3, 27.4], [82.0, 27.9], [80.9, 28.6], [80.1, 28.8], [81.0, 30.2], [79.6, 30.9], [78.8, 31.6], [78.6, 32.6],
  [79.4, 33.4], [78.9, 34.3], [80.0, 35.3], [78.0, 35.5], [76.5, 35.8], [75.4, 36.9], [74.0, 36.9], [72.8, 35.8],
  [73.2, 34.4], [74.0, 33.2], [74.6, 32.5], [74.8, 31.8], [74.5, 31.0], [73.9, 30.2], [73.3, 29.4], [72.4, 28.5],
  [71.0, 27.8], [70.2, 27.4], [69.6, 26.7], [70.1, 25.7], [70.8, 25.0], [71.0, 24.4], [69.8, 24.2], [68.8, 24.0],
];

const projX = (lon: number) => 64 + (lon - 82.5) * 2.55 * 0.924;
const projY = (lat: number) => 50 - (lat - 22.5) * 2.55;

const INDIA_PATH =
  INDIA_OUTLINE.map(([lo, la], i) => `${i === 0 ? 'M' : 'L'} ${projX(lo).toFixed(2)} ${projY(la).toFixed(2)}`).join(' ') + ' Z';

const INDIA_HUBS: Record<string, [number, number]> = {
  delhi: [77.2, 28.6], mumbai: [72.88, 19.08], pune: [73.86, 18.52], bengaluru: [77.59, 12.97],
  chennai: [80.27, 13.08], kolkata: [88.36, 22.57], hyderabad: [78.49, 17.39], ahmedabad: [72.57, 23.02],
  lucknow: [80.95, 26.85], guwahati: [91.74, 26.14], bhopal: [77.41, 23.26], jaipur: [75.79, 26.91],
  bhubaneswar: [85.82, 20.3], kochi: [76.27, 9.93], chandigarh: [76.78, 30.73], patna: [85.14, 25.59], nagpur: [79.09, 21.15],
};

const INDIA_LINKS: [string, string][] = [
  ['delhi', 'jaipur'], ['delhi', 'lucknow'], ['delhi', 'chandigarh'], ['jaipur', 'ahmedabad'],
  ['ahmedabad', 'mumbai'], ['mumbai', 'pune'], ['pune', 'hyderabad'], ['pune', 'nagpur'],
  ['nagpur', 'bhopal'], ['bhopal', 'delhi'], ['hyderabad', 'bengaluru'], ['bengaluru', 'chennai'],
  ['bengaluru', 'kochi'], ['hyderabad', 'chennai'], ['nagpur', 'bhubaneswar'], ['bhubaneswar', 'kolkata'],
  ['kolkata', 'patna'], ['patna', 'lucknow'], ['kolkata', 'guwahati'],
];

export const RoutingChapter: React.FC = () => (
  <StickyChapter
    id="routing"
    num="06"
    label="The connection"
    headline="From individual reports to coordinated action."
    body="CIPHER helps route grievances to the appropriate authorised departments, coordinate multi-department workflows and keep actions traceable."
    steps={['The map rises from the surface', 'Network nodes illuminate', 'A grievance enters the network', 'Departmental pathways activate', 'Responsibility is coordinated']}
    footnote={
      <div className="space-y-4">
        <p className="font-heading text-[19px] font-bold text-[#17283E]">Connected workflows. Clear responsibility. Traceable actions.</p>
        <TrustNote>CIPHER supports routing and coordination. Authority and decisions remain with the responsible departments under their established procedures.</TrustNote>
      </div>
    }
  >
    {({ step }) => {
      const fs = [0, 0, 1, 2, 3][step] ?? 3;
      return (
      <div className="mx-auto w-full max-w-[660px]">
        <div className="relative hidden sm:block aspect-[1.28/1] rounded-[24px] border border-[#E8E4DC] bg-white shadow-[0_24px_56px_-30px_rgba(23,40,62,0.25)] overflow-hidden">
          {/* Refined 2D administrative network map */}
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 128 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
            <defs>
              <pattern id="dots" width="3.5" height="3.5" patternUnits="userSpaceOnUse">
                <circle cx="1.75" cy="1.75" r="0.2" fill="#17283E" fillOpacity="0.14" />
              </pattern>
            </defs>
            <rect width="128" height="100" fill="url(#dots)" />
            {/* Accurate India administrative outline & illustrative hub network */}
            <path
              d={INDIA_PATH}
              fill="#F6F1E7"
              stroke="#B38B52"
              strokeOpacity="0.65"
              strokeWidth="0.65"
              strokeLinejoin="round"
            />
            {INDIA_LINKS.map(([a, b]) => {
              const [la, loA] = INDIA_HUBS[a];
              const [lb, loB] = INDIA_HUBS[b];
              return (
                <line
                  key={`${a}-${b}`}
                  x1={projX(la)}
                  y1={projY(loA)}
                  x2={projX(lb)}
                  y2={projY(loB)}
                  stroke="#B38B52"
                  strokeOpacity="0.28"
                  strokeWidth="0.35"
                />
              );
            })}
            {Object.entries(INDIA_HUBS).map(([k, [lo, la]]) => (
              <circle
                key={k}
                cx={projX(lo)}
                cy={projY(la)}
                r={k === 'pune' ? 1.15 : 0.65}
                fill={k === 'pune' ? '#17283E' : '#B38B52'}
                fillOpacity={k === 'pune' ? 0.85 : 0.55}
              />
            ))}
          </svg>
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {/* Incoming grievance */}
            <motion.path d="M -2 50 L 50 50" stroke="#B38B52" strokeWidth="1.4" strokeDasharray="3 3" fill="none" vectorEffect="non-scaling-stroke" initial={false} animate={{ pathLength: fs >= 0 ? 1 : 0 }} transition={{ duration: 0.9, ease: EASE }} />
            {DEPTS.map((d) => (
              <g key={d.name}>
                <line x1="50" y1="50" x2={d.pos.x} y2={d.pos.y} stroke="#E8E4DC" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                <motion.line
                  x1="50" y1="50" x2={d.pos.x} y2={d.pos.y}
                  stroke={d.active ? '#B38B52' : '#E8E4DC'}
                  strokeWidth="1.5"
                  vectorEffect="non-scaling-stroke"
                  initial={false}
                  animate={{ pathLength: fs >= 2 && d.active ? 1 : 0 }}
                  transition={{ duration: 0.8, ease: EASE }}
                />
              </g>
            ))}
          </svg>

          {/* Central grievance node */}
          <motion.div
            className="absolute left-1/2 top-1/2 z-10 w-[200px] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-[#17283E] bg-[#17283E] p-3.5 text-white shadow-[0_24px_50px_-20px_rgba(23,40,62,0.6)]"
            initial={false}
            animate={{ scale: fs >= 0 ? 1 : 0.8 }}
          >
            <p className="font-mono text-[10px] tracking-wider text-[#D8BD91]">GRIEVANCE</p>
            <p className="mt-1 font-mono text-[13px] font-semibold">CIP-2026-00125</p>
            <p className="mt-0.5 text-[11.5px] text-white/70">Mobile phone theft · Pune</p>
            <div className="mt-2.5 space-y-1">
              {CHECKS.map((c, i) => (
                <motion.p
                  key={c}
                  initial={false}
                  animate={{ opacity: fs >= 1 ? 1 : 0.3 }}
                  transition={{ delay: fs >= 1 ? i * 0.15 : 0, duration: 0.4 }}
                  className="flex items-center gap-1.5 text-[11px]"
                >
                  {fs >= 1 ? <CheckCircle2 className="h-3 w-3 text-[#D8BD91]" /> : <Circle className="h-3 w-3 text-white/40" />}
                  {c}
                </motion.p>
              ))}
            </div>
          </motion.div>

          {DEPTS.map((d, i) => {
            const Icon = d.icon;
            const on = fs >= 2 && d.active;
            return (
              <motion.div
                key={d.name}
                style={{ left: `${d.pos.x}%`, top: `${d.pos.y}%` }}
                className="absolute w-[168px] -translate-x-1/2 -translate-y-1/2"
                initial={false}
                animate={{ opacity: fs >= 2 && !d.active ? 0.5 : 1, scale: on ? 1 : 0.97 }}
                transition={{ delay: on ? i * 0.12 : 0, duration: 0.5, ease: EASE }}
              >
                <div className={`rounded-2xl border bg-white p-3 transition-colors duration-500 ${on ? 'border-[#B38B52]' : 'border-[#E8E4DC]'}`}>
                  <div className="flex items-center gap-2">
                    <span className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors duration-500 ${on ? 'bg-[#F6F1E7] text-[#8A6836]' : 'bg-[#F8F7F3] text-[#697586]'}`}>
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <div>
                      <p className="text-[11.5px] font-semibold leading-tight text-[#17283E]">{d.name}</p>
                      <p className="text-[10px] text-[#697586]">{d.sub}</p>
                    </div>
                  </div>
                  {d.active && (
                    <motion.div initial={false} animate={{ opacity: fs >= 3 ? 1 : 0, height: fs >= 3 ? 'auto' : 0 }} className="overflow-hidden">
                      <div className="mt-2 flex items-center justify-between rounded-lg bg-[#F8F7F3] px-2 py-1.5">
                        <span className="text-[10.5px] text-[#17283E]">{d.task}</span>
                        <MonoTag tone={i === 0 ? 'teal' : 'brass'}>{i === 0 ? 'IN PROGRESS' : 'QUEUED'}</MonoTag>
                      </div>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Mobile: parent incident with linked tasks */}
        <div className="sm:hidden rounded-[24px] border border-[#E8E4DC] bg-white p-4">
          <div className="rounded-2xl bg-[#17283E] p-4 text-white">
            <p className="font-mono text-[10px] text-[#D8BD91]">PARENT GRIEVANCE</p>
            <p className="mt-1 font-mono text-[14px] font-semibold">CIP-2026-00125</p>
            <p className="mt-1 text-[11.5px] text-white/70">{CHECKS.join(' · ')} checked</p>
          </div>
          <ul className="mt-3 space-y-2 border-l border-[#D8BD91] pl-4">
            {DEPTS.filter((d) => d.active).map((d) => (
              <li key={d.name} className="rounded-xl border border-[#E8E4DC] bg-[#F8F7F3] p-3">
                <p className="text-[12.5px] font-semibold text-[#17283E]">{d.name}</p>
                <p className="text-[11.5px] text-[#697586]">{d.task}</p>
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-2.5 text-center text-[11px] text-[#697586]">Illustrative administrative hubs only — no private complaint locations are shown.</p>
      </div>
      );
    }}
  </StickyChapter>
);
