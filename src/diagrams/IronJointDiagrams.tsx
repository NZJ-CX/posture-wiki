import React from 'react';
import { IRON_DIAGRAM_TEXT } from '../data/diagramLabels';
import { IronExerciseDef, PostureMode, SplitDayDefinition } from '../data/types';
import { DiagramArrowDefs, DiagramHotspotPins } from './DiagramPrimitives';
import { LegAxialShearSvg, ShoulderRhythmSvg } from './IronLowerDiagrams';

interface IronJointDiagramsProps {
  split: SplitDayDefinition;
  exercise: IronExerciseDef;
  mode: PostureMode;
  repPhase: number;
  activeHotspotId: string;
  onSelectHotspot: (id: string) => void;
}

export const IronJointDiagrams: React.FC<IronJointDiagramsProps> = ({
  split,
  exercise,
  mode,
  repPhase,
  activeHotspotId,
  onSelectHotspot,
}) => {
  const isComp = mode === 'compensated';
  const w = 0.5 - 0.5 * Math.cos(repPhase * Math.PI * 2);

  const meta = IRON_DIAGRAM_TEXT[split.id];
  const pins = split.hotspots.map((h, idx) => ({
    id: h.id,
    num: idx + 1,
    x: idx === 0 ? 210 : 350,
    y: idx === 0 ? 150 : 285,
  }));

  return (
    <div className="flex h-full w-full flex-col overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/70 bg-slate-950/40 px-3.5 py-1.5">
        <span className="text-[11px] font-semibold text-cyan-400">{meta.badge}</span>
        <span
          className={`rounded border px-2 py-0.5 text-[11px] font-medium ${
            isComp
              ? 'border-red-500/30 bg-red-500/15 text-red-300'
              : 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300'
          }`}
        >
          {isComp ? meta.compTag : meta.neutralTag}
        </span>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center p-3">
        <svg viewBox="0 0 520 390" className="max-h-full w-full select-none">
          <DiagramArrowDefs />

          {split.id === 'chest' && (() => {
            const pinch = isComp ? (1 - w) * 18 + 8 : (1 - w) * 3;
            const headY = 178 - pinch;
            const headX = 212 + (isComp ? (1 - w) * 14 : 0);
            const gapMm = isComp ? (4.2 - (1 - w) * 1.6).toFixed(1) : (10.4 - (1 - w) * 0.8).toFixed(1);
            const elbowDeg = isComp ? 90 : 55;
            return (
              <g>
                <text x="24" y="30" fill="#94a3b8" fontSize="11">
                  当前动作：{exercise.name} · 肩峰下间隙实时监测
                </text>
                <path d="M 118 112 Q 195 96 254 114 L 246 132 Q 195 120 126 130 Z" fill="#cbd5e1" />
                <text x="155" y="92" fill="#e2e8f0" fontSize="11" fontWeight="600">肩峰弓 (Acromion)</text>

                <path
                  d={`M 95 152 Q 185 ${138 + (isComp ? 4 : 0)} ${headX + 26} ${headY - 22}`}
                  fill="none"
                  stroke={isComp ? '#ef4444' : '#10b981'}
                  strokeWidth={isComp ? 6 : 9}
                  strokeLinecap="round"
                />
                <text x="42" y="172" fill={isComp ? '#f87171' : '#34d399'} fontSize="11" fontWeight="600">
                  冈上肌肌腱 {isComp ? '（受压磨损!）' : '（畅通无压）'}
                </text>

                <path d="M 148 160 Q 162 192 148 225" fill="none" stroke="#94a3b8" strokeWidth="6" strokeLinecap="round" />
                <circle cx={headX} cy={headY} r="36" fill="#1e293b" stroke={isComp ? '#f87171' : '#38bdf8'} strokeWidth="4" />
                <line x1={headX} y1={headY + 34} x2={headX + (isComp ? 26 : 6)} y2="325" stroke="#cbd5e1" strokeWidth="14" strokeLinecap="round" />

                {isComp && (
                  <g>
                    <circle cx={headX - 4} cy={headY - 30} r="18" fill="rgba(239,68,68,0.28)" stroke="#ef4444" />
                    <line x1={headX} y1={headY} x2={headX + 24} y2={headY - 28} stroke="#ef4444" strokeWidth="2.5" markerEnd="url(#arrow-red)" />
                  </g>
                )}

                <g transform="translate(320, 56)">
                  <rect width="176" height="156" rx="10" fill="#0f172a" stroke="#1e293b" />
                  <text x="14" y="24" fill="#94a3b8" fontSize="11">俯视大臂夹肘角</text>
                  <line x1="56" y1="42" x2="56" y2="136" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
                  <line
                    x1="56"
                    y1="72"
                    x2={56 + Math.sin((elbowDeg * Math.PI) / 180) * 72}
                    y2={72 + Math.cos((elbowDeg * Math.PI) / 180) * 72}
                    stroke={isComp ? '#ef4444' : '#10b981'}
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                  <text x="72" y="115" fill={isComp ? '#f87171' : '#34d399'} fontSize="14" fontWeight="700">
                    {elbowDeg}° {isComp ? 'T字危险外展' : '箭头安全夹角'}
                  </text>
                </g>

                <g transform="translate(320, 228)">
                  <rect width="176" height="72" rx="10" fill="#0f172a" stroke="#1e293b" />
                  <text x="14" y="24" fill="#94a3b8" fontSize="11">实时肩峰下净空间隙</text>
                  <text x="14" y="52" fill={isComp ? '#f87171' : '#34d399'} fontSize="20" fontWeight="700">
                    {gapMm} mm <tspan fontSize="11" fill="#64748b">{isComp ? '<5mm 撞击区' : '安全共轴'}</tspan>
                  </text>
                </g>
              </g>
            );
          })()}

          {split.id === 'back' && (() => {
            const flat = isComp ? 22 : 0;
            const glide = w * (isComp ? 6 : 22);
            const wing = isComp ? 18 : 2;
            const planeAngle =
              exercise.kinematicStyle === 'pureExtRow'
                ? 10
                : exercise.kinematicStyle === 'halfExtPull'
                  ? 42
                  : exercise.kinematicStyle === 'frontalLatPull'
                    ? 82
                    : 68;
            return (
              <g>
                <text x="20" y="28" fill="#94a3b8" fontSize="11">
                  左：胸廓横截面（俯视）肩胛滑轨 · 右：背训五大模式力线罗盘
                </text>
                <path
                  d={`M 145 92 C 218 92, 224 ${215 - flat}, 145 ${220 - flat} C 66 ${215 - flat}, 72 92, 145 92`}
                  fill="rgba(56,189,248,0.08)"
                  stroke={isComp ? '#f59e0b' : '#38bdf8'}
                  strokeWidth="3"
                />
                <circle cx="145" cy={216 - flat} r="11" fill="#cbd5e1" />
                <text x="115" y="80" fill="#64748b" fontSize="10.5">前胸骨 (Anterior)</text>
                <text x="108" y="278" fill="#94a3b8" fontSize="10.5">后胸椎 & 双侧肩胛骨</text>

                {[-1, 1].map((s) => {
                  const innerX = 145 + s * (36 - glide * 0.65);
                  const innerY = 222 - flat + wing;
                  const outerX = 145 + s * (86 - glide * 0.35);
                  const outerY = 186 - flat * 0.4;
                  return (
                    <g key={s}>
                      <line x1={innerX} y1={innerY} x2={outerX} y2={outerY} stroke={isComp ? '#ef4444' : '#10b981'} strokeWidth="6" strokeLinecap="round" />
                      {isComp && <circle cx={innerX} cy={innerY} r="9" fill="rgba(239,68,68,0.3)" />}
                    </g>
                  );
                })}
                <text x="42" y="312" fill={isComp ? '#f87171' : '#34d399'} fontSize="11.5" fontWeight="700">
                  {isComp ? '胸曲掰平 → 肩胛内缘翼状悬空卡死' : '饱满后胸廓 → 肩胛紧贴肋骨顺畅滑行'}
                </text>

                <g transform="translate(292, 52)">
                  <rect width="206" height="278" rx="10" fill="#0f172a" stroke="#1e293b" />
                  <text x="14" y="24" fill="#e2e8f0" fontSize="11.5" fontWeight="700">肱骨拉拽平面角：{planeAngle}°</text>
                  <text x="14" y="42" fill="#38bdf8" fontSize="10.5">{exercise.patternBadge}</text>
                  <circle cx="52" cy="96" r="6" fill="#cbd5e1" />
                  {[10, 42, 68, 82].map((deg) => {
                    const active = deg === planeAngle;
                    const rad = (deg * Math.PI) / 180;
                    return (
                      <line
                        key={deg}
                        x1="52"
                        y1="96"
                        x2={52 + Math.sin(rad) * 115}
                        y2={96 + Math.cos(rad) * 115}
                        stroke={active ? '#10b981' : '#334155'}
                        strokeWidth={active ? 3.5 : 1.4}
                        strokeDasharray={active ? 'none' : '3 3'}
                      />
                    );
                  })}
                  <text x="14" y="238" fill="#cbd5e1" fontSize="10.5">主攻：{exercise.primaryMusclesText.slice(0, 18)}</text>
                  <text x="14" y="258" fill="#34d399" fontSize="10.5">
                    {planeAngle <= 45 ? '策略：肱骨驱动为主，勿死夹肩胛' : '策略：配合肩胛充分回旋/后缩滑行'}
                  </text>
                </g>
              </g>
            );
          })()}

          {split.id === 'shoulder' && <ShoulderRhythmSvg w={w} isComp={isComp} />}
          {split.id === 'leg' && <LegAxialShearSvg exercise={exercise} w={w} isComp={isComp} />}

          <DiagramHotspotPins pins={pins} activeId={activeHotspotId} onSelect={onSelectHotspot} />
        </svg>
      </div>
    </div>
  );
};
