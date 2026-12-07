import React from 'react';

export interface HotspotPinItem {
  id: string;
  num: number;
  x: number;
  y: number;
}

export const DiagramArrowDefs: React.FC = () => (
  <defs>
    <marker id="arrow-cyan" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
      <polygon points="0 0, 7 3.5, 0 7" fill="#22d3ee" />
    </marker>
    <marker id="arrow-emerald" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
      <polygon points="0 0, 7 3.5, 0 7" fill="#10b981" />
    </marker>
    <marker id="arrow-amber" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
      <polygon points="0 0, 7 3.5, 0 7" fill="#f59e0b" />
    </marker>
    <marker id="arrow-red" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
      <polygon points="0 0, 7 3.5, 0 7" fill="#ef4444" />
    </marker>
  </defs>
);

export const DiagramHotspotPins: React.FC<{
  pins: HotspotPinItem[];
  activeId: string;
  onSelect: (id: string) => void;
}> = ({ pins, activeId, onSelect }) => (
  <>
    {pins.map((pin) => {
      const active = pin.id === activeId;
      return (
        <g
          key={pin.id}
          transform={`translate(${pin.x}, ${pin.y})`}
          onClick={() => onSelect(pin.id)}
          className="cursor-pointer"
        >
          <circle
            r={active ? 12.5 : 9.5}
            fill={active ? '#06b6d4' : '#0f172a'}
            stroke="#22d3ee"
            strokeWidth={active ? 2.4 : 1.5}
          />
          <text
            textAnchor="middle"
            dy="3.8"
            fill={active ? '#082f49' : '#e2e8f0'}
            fontSize="10.5"
            fontWeight="700"
          >
            {pin.num}
          </text>
        </g>
      );
    })}
  </>
);

export function sampleGaitMetrics(p: number, isComp: boolean) {
  let hipFlex = 0;
  let valgus = 0;
  if (p < 0.2) {
    const t = p / 0.2;
    hipFlex = (1 - t) * 24 + t * 12;
  } else if (p < 0.5) {
    const t = (p - 0.2) / 0.3;
    hipFlex = (1 - t) * 12 + t * (isComp ? -2 : -10);
    valgus = isComp ? Math.sin(t * Math.PI) * 11 : 1;
  } else if (p < 0.78) {
    const t = (p - 0.5) / 0.28;
    const peak = isComp ? -4 : -19;
    hipFlex =
      t < 0.55
        ? peak * (0.5 + 0.5 * (t / 0.55))
        : peak * (1 - (t - 0.55) / 0.45) + 6 * ((t - 0.55) / 0.45);
    valgus = isComp ? (1 - t) * 10 : 1;
  } else {
    const t = (p - 0.78) / 0.22;
    hipFlex = 6 + Math.sin(t * Math.PI * 0.65) * 20;
  }

  const trueExt = Math.max(0, -hipFlex);
  const pushEffort = p >= 0.42 && p <= 0.78 ? Math.sin(((p - 0.42) / 0.36) * Math.PI) : 0.15;
  const shear = isComp ? Math.round(42 + pushEffort * 52) : Math.round(14 + pushEffort * 11);

  return { hipFlex, trueExt: Math.round(trueExt), shear, valgus: Math.round(valgus) };
}
