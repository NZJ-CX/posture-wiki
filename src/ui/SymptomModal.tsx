import React from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Compass,
  Dumbbell,
  Hash,
  Stethoscope,
  X,
} from 'lucide-react';
import { SYMPTOM_ENTRIES } from '../data/symptomsData';
import { INTERVENTION_CARDS } from '../data/toolboxData';
import { SplitDayId } from '../data/types';

interface SymptomModalProps {
  activeSymptomId: string | null;
  onSelectSymptom: (id: string | null) => void;
  onJumpToCore: (moduleId: 'core' | 'gait', hotspotId: string) => void;
  onJumpToIron: (splitId: SplitDayId, exerciseId: string, forceCompensated: boolean) => void;
  onJumpToToolbox: (cardId: string) => void;
}

export const SymptomModal: React.FC<SymptomModalProps> = ({
  activeSymptomId,
  onSelectSymptom,
  onJumpToCore,
  onJumpToIron,
  onJumpToToolbox,
}) => {
  if (!activeSymptomId) return null;

  const symptom =
    SYMPTOM_ENTRIES.find((s) => s.id === activeSymptomId) ?? SYMPTOM_ENTRIES[0];

  const linkedCards = symptom.interventionIds
    .map((id) => INTERVENTION_CARDS.find((c) => c.id === id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
      onClick={() => onSelectSymptom(null)}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-cyan-500/35 bg-[#0c1322] shadow-[0_0_50px_rgba(8,145,178,0.22)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header & Symptom Tag Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-950/90 px-5 py-3.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 flex items-center gap-1.5 text-xs font-bold text-cyan-400">
              <Stethoscope className="h-4 w-4" />
              <span>症状全景溯源索引</span>
            </span>
            {SYMPTOM_ENTRIES.map((item) => {
              const active = item.id === symptom.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSymptom(item.id)}
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-all ${
                    active
                      ? 'border-cyan-400 bg-cyan-500/25 text-cyan-100 shadow-sm'
                      : 'border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  {item.tag}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => onSelectSymptom(null)}
            className="rounded-lg border border-slate-800 bg-slate-900 p-1.5 text-slate-400 hover:border-slate-700 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable 3-Part Diagnostic & Deep-Link Body */}
        <div className="space-y-4 overflow-y-auto p-5">
          {/* Headline Overview */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
            <div className="flex items-center gap-1.5 text-xs font-bold text-cyan-400">
              <Hash className="h-3.5 w-3.5" />
              <span>{symptom.tag.replace('#', '')} · 临床与铁馆典型表现</span>
            </div>
            <h2 className="mt-1 text-base font-bold text-slate-100">{symptom.title}</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{symptom.summary}</p>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {/* Part 1: Root Biomechanical Mechanism */}
            <div className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950/70 p-4">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-cyan-400">
                  <Compass className="h-3.5 w-3.5" />
                  <span>01 · 底层生物力学根因链</span>
                </div>
                <ul className="mt-2.5 space-y-2">
                  {symptom.mechanismChain.map((line, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs leading-relaxed text-slate-300">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() =>
                  onJumpToCore(symptom.coreJump.moduleId, symptom.coreJump.hotspotId)
                }
                className="mt-3.5 flex w-full items-center justify-between rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25"
              >
                <span>{symptom.coreJump.label}</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" />
              </button>
            </div>

            {/* Part 2: Iron Split Danger Movements */}
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-400">
                <Dumbbell className="h-3.5 w-3.5" />
                <span>02 · 铁馆重灾区与动作雷区</span>
              </div>
              <div className="mt-2.5 space-y-2.5">
                {symptom.ironDangers.map((d, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg border border-amber-500/25 bg-amber-500/10 p-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1 text-xs font-bold text-amber-200">
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                        {d.dangerTitle}
                      </span>
                      <button
                        type="button"
                        onClick={() => onJumpToIron(d.splitId, d.exerciseId, true)}
                        className="inline-flex shrink-0 items-center gap-0.5 rounded border border-amber-400/40 bg-slate-950/70 px-2 py-0.5 text-[10px] font-semibold text-amber-200 hover:bg-amber-500/20"
                      >
                        <span>看代偿演示</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </button>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                      {d.reason}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Part 3: 3-Step Targeted Intervention Prescription */}
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/15 p-4">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-300">
                03 · 靶向三步纠正处方（按顺序执行：松解 → 呼吸 → 激活）
              </span>
              <span className="text-[11px] text-slate-400">点击任意卡片直达工具箱跟练</span>
            </div>
            <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
              {linkedCards.map((card) => (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => onJumpToToolbox(card.id)}
                  className="flex flex-col justify-between rounded-lg border border-slate-800 bg-slate-950/85 p-3 text-left transition-all hover:border-emerald-400/60 hover:bg-slate-900"
                >
                  <div>
                    <span className="text-[10px] font-bold text-emerald-400">
                      {card.stageBadge}
                    </span>
                    <div className="mt-0.5 text-xs font-bold text-slate-100">
                      {card.title}
                    </div>
                    <p className="mt-1 line-clamp-2 text-[11px] text-slate-400">
                      体感：{card.correctFeeling}
                    </p>
                  </div>
                  <div className="mt-2 flex items-center justify-between border-t border-slate-800/80 pt-1.5 text-[10px] font-semibold text-cyan-300">
                    <span>{card.dosageAndTiming.split('·')[0]}</span>
                    <span className="inline-flex items-center gap-0.5">
                      直达处方 <ArrowUpRight className="h-3 w-3" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
