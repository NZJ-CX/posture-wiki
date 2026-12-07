import React, { useMemo } from 'react';
import { GAIT_DIAGRAM_TEXT } from '../data/diagramLabels';
import { GAIT_PHASES } from '../data/gaitModule';
import { PostureMode } from '../data/types';
import {
  DiagramArrowDefs,
  DiagramHotspotPins,
  sampleGaitMetrics,
} from './DiagramPrimitives';

interface GaitDiagramProps {
  mode: PostureMode;
  gaitPhase: number;
  activeHotspotId: string;
  onSelectHotspot: (id: string) => void;
}

export const GaitDiagram: React.FC<GaitDiagramProps> = ({
  mode,
  gaitPhase,
  activeHotspotId,
  onSelectHotspot,
}) => {
  const isComp = mode === 'compensated';
  const cur = sampleGaitMetrics(gaitPhase, isComp);

  const { extPath, shearPath } = useMemo(() => {
    const extPts: string[] = [];
    const shearPts: string[] = [];
    for (let i = 0; i <= 40; i++) {
      const p = i / 40;
      const m = sampleGaitMetrics(p, isComp);
      const x = 48 + p * 440;
      const yExt = 398 - (m.trueExt / 24) * 58;
      const yShear = 398 - (m.shear / 100) * 58;
      extPts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${yExt.toFixed(1)}`);
      shearPts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${yShear.toFixed(1)}`);
    }
    return { extPath: extPts.join(' '), shearPath: shearPts.join(' ') };
  }, [isComp]);

  const hipX = 225;
  const hipY = 175;
  const pelvicTiltDeg = isComp ? 20 + (cur.shear > 65 ? 5 : 0) : 5;
  const pelvicRad = (pelvicTiltDeg * Math.PI) / 180;

  const apparentThighRad =
    ((cur.hipFlex - (isComp ? pelvicTiltDeg * 0.65 : 0)) * Math.PI) / 180;
  const kneeX = hipX + Math.sin(apparentThighRad) * 84;
  const kneeY = hipY + Math.cos(apparentThighRad) * 84;

  const kneeBendRad =
    gaitPhase > 0.55
      ? ((isComp ? 42 : 30) * Math.sin(((gaitPhase - 0.55) / 0.45) * Math.PI) * Math.PI) / 180
      : 0.12;
  const shankRad = apparentThighRad - kneeBendRad;
  const ankleX = kneeX + Math.sin(shankRad) * 78;
  const ankleY = Math.min(302, kneeY + Math.cos(shankRad) * 78);
  const toeX = ankleX + 28;
  const toeY = Math.min(306, ankleY + 4);

  const lumbarBow = isComp ? 22 + (cur.shear - 40) * 0.35 : 7;
  const l4X = hipX - 8 + lumbarBow;
  const l4Y = 122;
  const thoraxTopX = hipX - 4 + (isComp ? 8 : 2);
  const thoraxTopY = 58;

  const currentPhaseObj =
    GAIT_PHASES.find((ph) => gaitPhase >= ph.range[0] && gaitPhase <= ph.range[1]) ??
    GAIT_PHASES[0];

  const hotspotPins = [
    { id: 'hip-extension-limit', num: 1, x: hipX + 14, y: hipY + 4 },
    { id: 'lumbar-shear-gait', num: 2, x: l4X - 10, y: l4Y },
    { id: 'knee-valgus-chain', num: 3, x: 432, y: 122 },
    { id: 'foot-tripod-roll', num: 4, x: toeX, y: toeY - 6 },
  ];

  return (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-xl border border-slate-800/90 bg-[#0b111d]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-slate-950/60 px-3.5 py-2">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-semibold tracking-wider text-cyan-400">
            {GAIT_DIAGRAM_TEXT.headerBadge}
          </span>
          <span
            className={`rounded border px-2 py-0.5 text-[11px] font-medium ${
              isComp
                ? 'border-red-500/30 bg-red-500/15 text-red-300'
                : 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300'
            }`}
          >
            {isComp ? GAIT_DIAGRAM_TEXT.compensatedTag : GAIT_DIAGRAM_TEXT.neutralTag}
          </span>
        </div>
        <span className="text-[11px] font-medium text-slate-300">
          当前相位：<strong className="text-cyan-300">{currentPhaseObj.label}</strong>（{Math.round(gaitPhase * 100)}%）
        </span>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center p-3">
        <svg viewBox="0 0 520 430" className="max-h-full w-full select-none">
          <DiagramArrowDefs />

          <line x1="25" y1="308" x2="355" y2="308" stroke="#334155" strokeWidth="2" />
          <line x1={hipX} y1="45" x2={hipX} y2="306" stroke="#1e293b" strokeDasharray="4 4" />
          <text x="32" y="34" fill="#64748b" fontSize="11">{GAIT_DIAGRAM_TEXT.directionHint}</text>

          <path
            d={`M ${thoraxTopX} ${thoraxTopY} Q ${l4X} ${l4Y} ${hipX - 6} ${hipY - 8}`}
            fill="none"
            stroke={isComp && cur.shear > 60 ? '#fca5a5' : '#cbd5e1'}
            strokeWidth="10"
            strokeLinecap="round"
          />

          <g transform={`translate(${hipX}, ${hipY - 4}) rotate(${pelvicTiltDeg})`}>
            <rect x="-32" y="-10" width="64" height="20" rx="9" fill="#1e293b" stroke={isComp ? '#f59e0b' : '#22d3ee'} strokeWidth="2" />
            <line x1="-30" y1="0" x2="34" y2="0" stroke={isComp ? '#fbbf24' : '#38bdf8'} strokeWidth="2.5" />
          </g>

          <line
            x1={hipX}
            y1={hipY}
            x2={hipX - Math.sin(pelvicRad) * 86}
            y2={hipY + Math.cos(pelvicRad) * 86}
            stroke="#475569"
            strokeWidth="1.5"
            strokeDasharray="3 3"
          />

          <line x1={hipX} y1={hipY} x2={kneeX} y2={kneeY} stroke="#e2e8f0" strokeWidth="8" strokeLinecap="round" />
          <line x1={kneeX} y1={kneeY} x2={ankleX} y2={ankleY} stroke="#cbd5e1" strokeWidth="6.5" strokeLinecap="round" />
          <line x1={ankleX - 8} y1={ankleY + 3} x2={toeX} y2={toeY} stroke="#38bdf8" strokeWidth="5" strokeLinecap="round" />
          <circle cx={hipX} cy={hipY} r="6" fill="#22d3ee" />
          <circle cx={kneeX} cy={kneeY} r="5" fill="#e2e8f0" />

          {!isComp ? (
            <g>
              <line x1={hipX - 24} y1={hipY + 8} x2={hipX + 34} y2={hipY + 8} stroke="#10b981" strokeWidth="3" markerEnd="url(#arrow-emerald)" />
              <text x="30" y="114" fill="#34d399" fontSize="11" fontWeight="600">{GAIT_DIAGRAM_TEXT.labels.lumbarColumnNeutral}</text>
              <text x="30" y="196" fill="#34d399" fontSize="11.5" fontWeight="700">
                {GAIT_DIAGRAM_TEXT.labels.gluteDrive}（真伸髋 {cur.trueExt}°）
              </text>
            </g>
          ) : (
            <g>
              <circle cx={l4X} cy={l4Y} r="16" fill="rgba(239, 68, 68, 0.22)" stroke="#ef4444" strokeWidth="1.5" />
              <line x1={l4X - 18} y1={l4Y} x2={l4X + 36} y2={l4Y + 6} stroke="#ef4444" strokeWidth="3.2" markerEnd="url(#arrow-red)" />
              <text x="24" y="102" fill="#f87171" fontSize="11.5" fontWeight="700">{GAIT_DIAGRAM_TEXT.labels.lumbarShearAlert}</text>
              <text x="24" y="198" fill="#fbbf24" fontSize="11" fontWeight="600">
                {GAIT_DIAGRAM_TEXT.labels.pelvisLocked}（真伸髋仅 {cur.trueExt}°）
              </text>
              <line x1={ankleX} y1={ankleY - 12} x2={ankleX - 28} y2={ankleY - 34} stroke="#f59e0b" strokeWidth="2.2" markerEnd="url(#arrow-amber)" />
              <text x="24" y="256" fill="#fbbf24" fontSize="10.5">{GAIT_DIAGRAM_TEXT.labels.gluteInhibited}</text>
            </g>
          )}

          {/* Posterior View Knee Alignment Inset */}
          <g transform="translate(370, 26)">
            <rect width="134" height="168" rx="8" fill="#0f172a" stroke="#1e293b" />
            <text x="10" y="18" fill="#94a3b8" fontSize="10.5" fontWeight="600">{GAIT_DIAGRAM_TEXT.insetTitle}</text>
            <line x1="74" y1="32" x2="74" y2="148" stroke="#334155" strokeDasharray="3 3" />
            <line x1="74" y1="38" x2={74 - cur.valgus * 1.45} y2="94" stroke={cur.valgus > 4 ? '#f87171' : '#34d399'} strokeWidth="5" strokeLinecap="round" />
            <line x1={74 - cur.valgus * 1.45} y1="94" x2="76" y2="144" stroke={cur.valgus > 4 ? '#fca5a5' : '#38bdf8'} strokeWidth="4.5" strokeLinecap="round" />
            <circle cx={74 - cur.valgus * 1.45} cy="94" r="5" fill={cur.valgus > 4 ? '#ef4444' : '#10b981'} />
            <text x="10" y="160" fill={cur.valgus > 4 ? '#f87171' : '#34d399'} fontSize="10.5" fontWeight="600">
              {cur.valgus > 4 ? `膝微内扣偏移 ${cur.valgus}°` : GAIT_DIAGRAM_TEXT.insetNeutral}
            </text>
          </g>

          <g transform="translate(370, 204)">
            <rect width="134" height="46" rx="7" fill="#0f172a" stroke="#1e293b" />
            <text x="10" y="17" fill="#94a3b8" fontSize="10">{GAIT_DIAGRAM_TEXT.labels.trueHipExt}</text>
            <text x="10" y="36" fill={isComp ? '#fbbf24' : '#34d399'} fontSize="15" fontWeight="700">
              {cur.trueExt}° <tspan fontSize="10" fill="#64748b">/ 理想 18°</tspan>
            </text>
          </g>
          <g transform="translate(370, 258)">
            <rect width="134" height="46" rx="7" fill="#0f172a" stroke="#1e293b" />
            <text x="10" y="17" fill="#94a3b8" fontSize="10">{GAIT_DIAGRAM_TEXT.labels.shearIndex}</text>
            <text x="10" y="36" fill={cur.shear > 50 ? '#f87171' : '#38bdf8'} fontSize="15" fontWeight="700">
              {cur.shear}% <tspan fontSize="10" fill="#64748b">{cur.shear > 50 ? '高压预警' : '安全平稳'}</tspan>
            </text>
          </g>

          <g>
            <rect x="28" y="322" width="474" height="94" rx="8" fill="#090e1a" stroke="#1e293b" />
            <text x="42" y="336" fill="#94a3b8" fontSize="10">{GAIT_DIAGRAM_TEXT.labels.chartTitle}</text>
            <path d={extPath} fill="none" stroke="#10b981" strokeWidth="2.2" />
            <path d={shearPath} fill="none" stroke={isComp ? '#ef4444' : '#38bdf8'} strokeWidth="2" strokeDasharray="4 3" />
            <line x1={48 + gaitPhase * 440} y1="340" x2={48 + gaitPhase * 440} y2="402" stroke="#22d3ee" strokeWidth="1.8" />
            {GAIT_PHASES.map((ph) => (
              <text key={ph.id} x={48 + (ph.range[0] + ph.range[1]) * 0.5 * 440} y="411" textAnchor="middle" fill="#64748b" fontSize="9.5">
                {ph.label}
              </text>
            ))}
          </g>

          <DiagramHotspotPins pins={hotspotPins} activeId={activeHotspotId} onSelect={onSelectHotspot} />
        </svg>
      </div>
    </div>
  );
};
