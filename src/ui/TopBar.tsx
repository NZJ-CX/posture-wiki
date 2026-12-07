import React from 'react';
import { Activity, Box, Columns2, Layers, Stethoscope } from 'lucide-react';
import { UI_TEXT } from '../data/coreModule';
import { M1_MODULES } from '../data/gaitModule';
import { SYMPTOM_ENTRIES } from '../data/symptomsData';
import { ModuleId, PostureMode, ViewLayout } from '../data/types';

interface TopBarProps {
  activeModule: ModuleId;
  onSelectModule: (id: ModuleId) => void;
  viewLayout: ViewLayout;
  onChangeViewLayout: (layout: ViewLayout) => void;
  mode: PostureMode;
  activeSymptomId: string | null;
  onSelectSymptom: (id: string) => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeModule,
  onSelectModule,
  viewLayout,
  onChangeViewLayout,
  mode,
  activeSymptomId,
  onSelectSymptom,
}) => {
  const navItems: { id: ModuleId; num: string; title: string }[] = [
    { id: 'core', num: '01', title: M1_MODULES.core.title },
    { id: 'gait', num: '02', title: M1_MODULES.gait.title },
    { id: 'iron', num: '03', title: UI_TEXT.ironModuleTitle },
    { id: 'toolbox', num: '04', title: UI_TEXT.toolboxModuleTitle },
  ];

  const viewOptions: { id: ViewLayout; label: string; icon: React.ReactNode }[] = [
    { id: 'dual', label: UI_TEXT.views.dual, icon: <Columns2 className="h-3.5 w-3.5" /> },
    { id: '3d', label: UI_TEXT.views['3d'], icon: <Box className="h-3.5 w-3.5" /> },
    { id: '2d', label: UI_TEXT.views['2d'], icon: <Layers className="h-3.5 w-3.5" /> },
  ];

  return (
    <header className="shrink-0 border-b border-slate-800/90 bg-[#0b111d]/95 backdrop-blur">
      {/* Row 1: Brand + 4 Module Tabs + View Mode Switcher */}
      <div className="flex h-13 items-center justify-between px-4 py-2">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-500/40 bg-cyan-500/15 text-cyan-300 shadow-[0_0_15px_rgba(34,211,238,0.18)]">
            <Activity className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold tracking-wider text-slate-100">
                {UI_TEXT.appTitle}
              </span>
              <span className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-[10px] font-semibold text-cyan-400">
                {UI_TEXT.labBadge}
              </span>
            </div>
            <p className="text-[11px] text-slate-400">{UI_TEXT.appSubtitle}</p>
          </div>
        </div>

        <nav className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950/80 p-1">
          {navItems.map((item) => {
            const isActive = item.id === activeModule;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectModule(item.id)}
                className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-all ${
                  isActive
                    ? 'border-cyan-500/40 bg-cyan-500/20 text-cyan-200 shadow-sm'
                    : 'border-transparent text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                }`}
              >
                <span className="text-[10px] uppercase tracking-wider text-cyan-400/90">
                  {item.num}
                </span>
                <span>{item.title}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          {activeModule !== 'toolbox' && (
            <div
              className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold 2xl:flex ${
                mode === 'neutral'
                  ? 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300'
                  : 'border-red-500/40 bg-red-500/15 text-red-300'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  mode === 'neutral' ? 'bg-cyan-400' : 'animate-pulse bg-red-500'
                }`}
              />
              <span>{mode === 'neutral' ? '中立共轴模式' : '代偿预警模式'}</span>
            </div>
          )}

          <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950/80 p-1">
            {viewOptions.map((opt) => {
              const active = viewLayout === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeViewLayout(opt.id)}
                  className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-all ${
                    active
                      ? 'bg-slate-800 text-cyan-300 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {opt.icon}
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Row 2: Symptom Quick-Lookup Bar (#肩袖偶发疼痛 #胸曲过直 #上背偏空 #上胸无感 #骨盆前倾) */}
      <div className="flex flex-wrap items-center gap-2 border-t border-slate-800/70 bg-slate-950/75 px-4 py-1.5">
        <span className="flex items-center gap-1 text-[11px] font-semibold text-cyan-400">
          <Stethoscope className="h-3.5 w-3.5" />
          <span>{UI_TEXT.symptomBarLabel}</span>
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          {SYMPTOM_ENTRIES.map((sym) => {
            const active = activeSymptomId === sym.id;
            return (
              <button
                key={sym.id}
                type="button"
                onClick={() => onSelectSymptom(sym.id)}
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-all ${
                  active
                    ? 'border-cyan-400 bg-cyan-500/25 text-cyan-100'
                    : 'border-slate-800 bg-slate-900/90 text-slate-300 hover:border-cyan-500/50 hover:text-cyan-200'
                }`}
              >
                {sym.tag}
              </button>
            );
          })}
        </div>
        <span className="ml-auto hidden text-[10px] text-slate-500 lg:inline">
          点击任意症状标签，一键聚合底层根因、铁馆雷区与三步纠正处方
        </span>
      </div>
    </header>
  );
};
