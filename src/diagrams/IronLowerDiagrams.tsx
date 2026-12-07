import React from 'react';
import { IronExerciseDef } from '../data/types';

export const ShoulderRhythmSvg: React.FC<{
  w: number;
  isComp: boolean;
}> = ({ w, isComp }) => {
  const totalArmDeg = Math.round(30 + w * 120);
  const scapRotDeg = isComp ? Math.round(8 + w * 12) : Math.round(totalArmDeg / 3);
  const ghDeg = totalArmDeg - scapRotDeg;

  return (
    <g>
      <text x="24" y="28" fill="#94a3b8" fontSize="11">
        后视图：2:1 肩肱节律（抬臂 {totalArmDeg}° = 盂肱 {ghDeg}° + 肩胛上回旋 {scapRotDeg}°）
      </text>
      <line x1="150" y1="62" x2="150" y2="330" stroke="#475569" strokeWidth="8" strokeLinecap="round" />

      <g transform={`translate(195, 155) rotate(${-scapRotDeg * 0.85})`}>
        <polygon
          points="-28,-36 38,-28 -10,54"
          fill="rgba(56,189,248,0.18)"
          stroke={isComp ? '#f59e0b' : '#10b981'}
          strokeWidth="3"
        />
        <line
          x1="36"
          y1="-26"
          x2={36 + Math.cos(((totalArmDeg - 90) * Math.PI) / 180) * 96}
          y2={-26 - Math.sin(((totalArmDeg - 90) * Math.PI) / 180) * 96}
          stroke="#e2e8f0"
          strokeWidth="8"
          strokeLinecap="round"
        />
        {isComp && <circle cx="38" cy="-32" r="14" fill="rgba(239,68,68,0.35)" stroke="#ef4444" />}
      </g>

      <text x="48" y="352" fill={isComp ? '#f87171' : '#34d399'} fontSize="12" fontWeight="700">
        {isComp
          ? `上回旋卡死仅 ${scapRotDeg}°！肩峰未上扬让位，触发肩袖挤压`
          : `肩胛同步上旋 ${scapRotDeg}°，肩峰自动上扬腾出无痛空间`}
      </text>

      <g transform="translate(324, 58)">
        <rect width="174" height="210" rx="10" fill="#0f172a" stroke="#1e293b" />
        <text x="12" y="24" fill="#e2e8f0" fontSize="11" fontWeight="700">俯视：30° 肩胛骨平面</text>
        <ellipse cx="64" cy="116" rx="38" ry="26" fill="#1e293b" stroke="#475569" strokeWidth="2" />
        <line x1="96" y1="116" x2="160" y2="116" stroke={isComp ? '#ef4444' : '#334155'} strokeWidth={isComp ? 3.5 : 1.5} strokeDasharray="3 3" />
        <line x1="96" y1="116" x2="154" y2="82" stroke={!isComp ? '#10b981' : '#334155'} strokeWidth={!isComp ? 4 : 1.5} />
        <text x="14" y="172" fill="#34d399" fontSize="10.5">绿线：前收 30° 关节囊零扭绞</text>
        <text x="14" y="192" fill="#f87171" fontSize="10.5">红虚线：0° 纯侧面易撞击</text>
      </g>
    </g>
  );
};

export const LegAxialShearSvg: React.FC<{
  exercise: IronExerciseDef;
  w: number;
  isComp: boolean;
}> = ({ exercise, w, isComp }) => {
  const hinge = w * 36;
  const bow = isComp ? 26 + w * 14 : 5;
  const shearPct = isComp ? Math.round(58 + w * 36) : Math.round(16 + w * 8);

  return (
    <g>
      <text x="24" y="28" fill="#94a3b8" fontSize="11">
        矢状面负重传导：{exercise.name} · L4-S1 剪切监测
      </text>
      <line x1="210" y1="242" x2={258 + w * 18} y2="296" stroke="#cbd5e1" strokeWidth="10" strokeLinecap="round" />
      <line x1={258 + w * 18} y1="296" x2="232" y2="362" stroke="#94a3b8" strokeWidth="9" strokeLinecap="round" />

      <g transform={`translate(210, 242) rotate(${hinge})`}>
        <rect
          x="-6"
          y="-128"
          width="58"
          height="112"
          rx="14"
          fill={isComp ? 'rgba(245,158,11,0.12)' : 'rgba(16,185,129,0.2)'}
          stroke={isComp ? '#f59e0b' : '#10b981'}
          strokeDasharray={isComp ? '5 3' : 'none'}
        />
        <path
          d={`M 0 -142 Q ${bow} -68 0 0`}
          fill="none"
          stroke={isComp ? '#fca5a5' : '#e2e8f0'}
          strokeWidth="11"
          strokeLinecap="round"
        />
        <circle cx="12" cy="-148" r="11" fill="#0ea5e9" />
        <line x1="12" y1="-134" x2="12" y2="-86" stroke="#38bdf8" strokeWidth="2.5" markerEnd="url(#arrow-cyan)" />
        {isComp && (
          <g>
            <circle cx={bow * 0.7} cy="-46" r="16" fill="rgba(239,68,68,0.3)" stroke="#ef4444" />
            <line x1="0" y1="-46" x2="48" y2="-46" stroke="#ef4444" strokeWidth="3" markerEnd="url(#arrow-red)" />
          </g>
        )}
      </g>

      <g transform="translate(322, 82)">
        <rect width="176" height="168" rx="10" fill="#0f172a" stroke="#1e293b" />
        <text x="14" y="26" fill="#94a3b8" fontSize="11">L4-S1 腰椎前向剪切载荷</text>
        <text x="14" y="58" fill={isComp ? '#f87171' : '#34d399'} fontSize="24" fontWeight="700">
          {shearPct}%
        </text>
        <text x="14" y="88" fill="#cbd5e1" fontSize="11">
          {isComp ? '腹内压气缸开口泄压' : '360° 腹内压分担 38% 负荷'}
        </text>
        <text x="14" y="112" fill={isComp ? '#fbbf24' : '#34d399'} fontSize="10.5">
          {isComp ? '风险：小关节挤压 + 底部眨眼' : '状态：胸盆平行，髋膝顺畅铰链'}
        </text>
      </g>
    </g>
  );
};
