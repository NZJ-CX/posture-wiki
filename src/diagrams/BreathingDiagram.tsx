import React, { useEffect, useState } from 'react';
import { BREATHING_DIAGRAM_TEXT } from '../data/diagramLabels';
import { CoreParams } from '../data/types';
import { DiagramArrowDefs, DiagramHotspotPins } from './DiagramPrimitives';

interface BreathingDiagramProps {
  coreParams: CoreParams;
  activeHotspotId: string;
  onSelectHotspot: (id: string) => void;
}

export const BreathingDiagram: React.FC<BreathingDiagramProps> = ({
  coreParams,
  activeHotspotId,
  onSelectHotspot,
}) => {
  const [breathWave, setBreathWave] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const start = performance.now();
    const loop = (now: number) => {
      setBreathWave(Math.sin(((now - start) / 1000) * 1.9));
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const inhale01 = (breathWave + 1) * 0.5;
  const { pelvicTilt, ribFlare, thoracicFlat } = coreParams;
  const scissorDeg = Math.round(Math.max(0, pelvicTilt) + Math.max(0, ribFlare));
  const isScissor = scissorDeg >= 16 || thoracicFlat >= 45;

  const kyphosisPull = (1 - thoracicFlat / 100) * 26;
  const tlPinchX = 185 + (pelvicTilt + ribFlare) * 0.62;
  const ribTipX = 312 + ribFlare * 1.45 + inhale01 * (8 + ribFlare * 0.35);
  const ribTipY = 196 - ribFlare * 0.85 - inhale01 * (ribFlare * 0.32);
  const shrugY = ribFlare > 8 ? inhale01 * (ribFlare * 0.42) : 0;

  const pistonDrop = isScissor ? inhale01 * 7 : inhale01 * 20;
  const domeHeight = Math.max(10, 38 - ribFlare * 1.1 - inhale01 * 8);
  const diaphBackX = tlPinchX + 10;
  const diaphBackY = 224 + pistonDrop * 0.55;
  const diaphFrontX = ribTipX - 8;
  const diaphFrontY = ribTipY + 6 + pistonDrop * (isScissor ? 0.25 : 0.85);
  const diaphCtrlX = (diaphBackX + diaphFrontX) * 0.5;
  const diaphCtrlY = (diaphBackY + diaphFrontY) * 0.5 - domeHeight;

  const pfBackX = 184;
  const pfBackY = 344 - pelvicTilt * 0.65;
  const pfFrontX = 296 + pelvicTilt * 0.5;
  const pfFrontY = 348 + pelvicTilt * 0.85;

  const bellyCtrlX = isScissor
    ? 334 + pelvicTilt * 0.95 + inhale01 * 16
    : 312 + inhale01 * 11;
  const postBackX = 156 - kyphosisPull - (isScissor ? 0 : inhale01 * 10);

  const mainAccent = isScissor ? '#f59e0b' : '#22d3ee';
  const iapFill = isScissor ? 'rgba(245, 158, 11, 0.14)' : 'rgba(16, 185, 129, 0.17)';

  const hotspotPins = [
    { id: 'diaphragm-zoa', num: 1, x: ribTipX - 6, y: ribTipY - 4 },
    { id: 'thoracolumbar-lock', num: 2, x: tlPinchX - 10, y: 235 },
    { id: 'thoracic-scapula', num: 3, x: postBackX + 6, y: 145 },
    { id: 'pelvic-floor-ring', num: 4, x: (pfBackX + pfFrontX) * 0.5, y: (pfBackY + pfFrontY) * 0.5 + 8 },
  ];

  return (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-xl border border-slate-800/90 bg-[#0b111d]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-slate-950/60 px-3.5 py-2">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-semibold tracking-wider text-cyan-400">
            {BREATHING_DIAGRAM_TEXT.headerBadge}
          </span>
          <span
            className={`rounded border px-2 py-0.5 text-[11px] font-medium ${
              isScissor
                ? 'border-amber-500/30 bg-amber-500/15 text-amber-300'
                : 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300'
            }`}
          >
            {isScissor ? BREATHING_DIAGRAM_TEXT.compensatedTag : BREATHING_DIAGRAM_TEXT.neutralTag}
          </span>
        </div>
        <div className="flex items-center gap-2 text-[11px] text-slate-300">
          <span className="text-slate-400">
            {breathWave >= 0 ? BREATHING_DIAGRAM_TEXT.breathIn : BREATHING_DIAGRAM_TEXT.breathOut}
          </span>
          <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-cyan-400 transition-all duration-75"
              style={{ width: `${Math.round(inhale01 * 100)}%` }}
            />
          </div>
        </div>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center p-3">
        <svg viewBox="0 0 520 430" className="max-h-full w-full select-none">
          <DiagramArrowDefs />

          <line x1="240" y1="20" x2="240" y2="410" stroke="#1e293b" strokeDasharray="4 4" />
          <text x="80" y="34" fill="#64748b" fontSize="11">{BREATHING_DIAGRAM_TEXT.posteriorSide}</text>
          <text x="365" y="34" fill="#64748b" fontSize="11">{BREATHING_DIAGRAM_TEXT.anteriorSide}</text>

          <path
            d={`M 205 ${52 - shrugY * 0.4} C 205 26, 255 24, 260 52 C 264 70, 248 82, 234 84 L 222 102`}
            fill="none"
            stroke="#475569"
            strokeWidth="2.2"
          />

          <path
            d={`M 212 96 Q ${postBackX} 148 ${tlPinchX} 222 L ${diaphFrontX} ${ribTipY} Q ${304 + ribFlare * 0.7} ${132 - shrugY} 248 ${96 - shrugY}`}
            fill="rgba(56, 189, 248, 0.08)"
            stroke="#334155"
            strokeWidth="1.8"
          />

          <path
            d={`M ${diaphBackX} ${diaphBackY} Q ${diaphCtrlX} ${diaphCtrlY} ${diaphFrontX} ${diaphFrontY} Q ${bellyCtrlX} 285 ${pfFrontX} ${pfFrontY} L ${pfBackX} ${pfBackY} Q ${tlPinchX + 6} 285 ${diaphBackX} ${diaphBackY}`}
            fill={iapFill}
            stroke={mainAccent}
            strokeWidth="1.5"
            strokeDasharray={isScissor ? '5 4' : 'none'}
          />

          <path
            d={`M 212 88 Q ${postBackX} 150 ${tlPinchX} 228 Q ${tlPinchX + 10 + pelvicTilt * 0.45} 288 ${pfBackX} ${pfBackY} L 166 376`}
            fill="none"
            stroke="#cbd5e1"
            strokeWidth="9"
            strokeLinecap="round"
          />
          <path
            d={`M 212 88 Q ${postBackX} 150 ${tlPinchX} 228 Q ${tlPinchX + 10 + pelvicTilt * 0.45} 288 ${pfBackX} ${pfBackY}`}
            fill="none"
            stroke="#0f172a"
            strokeWidth="3"
            strokeDasharray="2 9"
          />

          <path
            d={`M 252 ${96 - shrugY} L ${ribTipX} ${ribTipY}`}
            stroke={ribFlare > 10 ? '#f59e0b' : '#bae6fd'}
            strokeWidth="5.5"
            strokeLinecap="round"
          />

          <path
            d={`M ${diaphBackX} ${diaphBackY} Q ${diaphCtrlX} ${diaphCtrlY} ${diaphFrontX} ${diaphFrontY}`}
            fill="none"
            stroke={isScissor ? '#f59e0b' : '#10b981'}
            strokeWidth="5"
            strokeLinecap="round"
          />

          <path
            d={`M ${pfBackX} ${pfBackY} Q ${(pfBackX + pfFrontX) * 0.5} ${(pfBackY + pfFrontY) * 0.5 + 12} ${pfFrontX} ${pfFrontY}`}
            fill="none"
            stroke={pelvicTilt > 10 ? '#f59e0b' : '#10b981'}
            strokeWidth="5"
            strokeLinecap="round"
          />

          <line x1={diaphBackX - 12} y1={diaphBackY} x2={diaphFrontX + 36} y2={diaphFrontY} stroke={mainAccent} strokeWidth="1.4" strokeDasharray="4 3" />
          <line x1={pfBackX - 12} y1={pfBackY} x2={pfFrontX + 38} y2={pfFrontY} stroke={mainAccent} strokeWidth="1.4" strokeDasharray="4 3" />

          {!isScissor ? (
            <g>
              <line x1="246" y1="252" x2="246" y2="322" stroke="#10b981" strokeWidth="2.2" markerEnd="url(#arrow-emerald)" />
              <line x1="246" y1="282" x2={296 + inhale01 * 10} y2="282" stroke="#10b981" strokeWidth="2.2" markerEnd="url(#arrow-emerald)" />
              <line x1="246" y1="282" x2="204" y2="282" stroke="#10b981" strokeWidth="2.2" markerEnd="url(#arrow-emerald)" />
              <line x1="196" y1="148" x2={postBackX - 14} y2="148" stroke="#22d3ee" strokeWidth="2.2" markerEnd="url(#arrow-cyan)" />
              <text x="16" y="132" fill="#38bdf8" fontSize="11" fontWeight="600">{BREATHING_DIAGRAM_TEXT.labels.posteriorExpansion}</text>
              <text x="336" y="286" fill="#34d399" fontSize="11.5" fontWeight="600">{BREATHING_DIAGRAM_TEXT.labels.iap360}</text>
              <text x="275" y="76" fill="#94a3b8" fontSize="11">{BREATHING_DIAGRAM_TEXT.labels.accessoryRelaxed}</text>
            </g>
          ) : (
            <g>
              <circle cx={tlPinchX - 6} cy="232" r={14 + inhale01 * 5} fill="rgba(239, 68, 68, 0.24)" stroke="#ef4444" strokeWidth="1.6" />
              <text x="16" y="236" fill="#f87171" fontSize="11.5" fontWeight="700">{BREATHING_DIAGRAM_TEXT.labels.tlJunctionAlert}</text>
              <line x1="258" y1={96 - shrugY} x2="244" y2={58 - shrugY} stroke="#f59e0b" strokeWidth="2.4" markerEnd="url(#arrow-amber)" />
              <text x="274" y="68" fill="#fbbf24" fontSize="11" fontWeight="600">{BREATHING_DIAGRAM_TEXT.labels.accessoryNeck}</text>
              <line x1={ribTipX - 4} y1={ribTipY} x2={ribTipX + 26} y2={ribTipY - 16} stroke="#f59e0b" strokeWidth="2.4" markerEnd="url(#arrow-amber)" />
              <line x1="255" y1="274" x2={bellyCtrlX + 12} y2="306" stroke="#ef4444" strokeWidth="2.4" markerEnd="url(#arrow-red)" />
              <text x="336" y="182" fill="#fbbf24" fontSize="11" fontWeight="600">{BREATHING_DIAGRAM_TEXT.labels.ribFlareAlert}</text>
              <text x="342" y="316" fill="#f87171" fontSize="11" fontWeight="600">{BREATHING_DIAGRAM_TEXT.labels.iapLeak}</text>
              {thoracicFlat >= 40 && (
                <text x="16" y="132" fill="#fbbf24" fontSize="11">{BREATHING_DIAGRAM_TEXT.labels.posteriorCollapsed}</text>
              )}
            </g>
          )}

          <text x={diaphCtrlX - 42} y={diaphCtrlY - 8} fill="#e2e8f0" fontSize="11" fontWeight="600">{BREATHING_DIAGRAM_TEXT.labels.diaphragm}</text>
          <text x={pfBackX + 18} y={pfFrontY + 28} fill="#cbd5e1" fontSize="11">{BREATHING_DIAGRAM_TEXT.labels.pelvicFloor}</text>

          <g transform="translate(352, 368)">
            <rect width="152" height="44" rx="8" fill="#0f172a" stroke="#1e293b" />
            <text x="12" y="18" fill="#94a3b8" fontSize="10.5">{BREATHING_DIAGRAM_TEXT.labels.scissorAngle}</text>
            <text x="12" y="36" fill={isScissor ? '#fbbf24' : '#34d399'} fontSize="14" fontWeight="700">
              {scissorDeg}° {isScissor ? '（开口失稳）' : '（平行共轴）'}
            </text>
          </g>

          <DiagramHotspotPins pins={hotspotPins} activeId={activeHotspotId} onSelect={onSelectHotspot} />
        </svg>
      </div>
    </div>
  );
};
