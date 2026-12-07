import React from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Eye,
  Sliders,
} from 'lucide-react';
import { UI_TEXT } from '../data/coreModule';
import {
  CameraPresetId,
  CoreParams,
  ModuleDefinition,
  PostureMode,
} from '../data/types';
import { GuideVisibility } from '../scene/BiomechCanvas';
import { ModuleParamControls } from './ModuleParamControls';

interface ControlPanelProps {
  module: ModuleDefinition;
  mode: PostureMode;
  onSelectMode: (mode: PostureMode) => void;
  coreParams: CoreParams;
  onUpdateCoreParam: (key: 'pelvicTilt' | 'ribFlare' | 'thoracicFlat', val: number) => void;
  onToggleChainLinked: () => void;
  gaitPhase: number;
  onScrubGaitPhase: (phase: number) => void;
  gaitPlaying: boolean;
  onToggleGaitPlay: () => void;
  gaitSlow: boolean;
  onToggleGaitSlow: () => void;
  ironControlsNode?: React.ReactNode;
  toolboxControlsNode?: React.ReactNode;
  activeCameraId: CameraPresetId;
  onSelectCamera: (id: CameraPresetId) => void;
  guides: GuideVisibility;
  onToggleGuide: (key: keyof GuideVisibility) => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  module,
  mode,
  onSelectMode,
  coreParams,
  onUpdateCoreParam,
  onToggleChainLinked,
  gaitPhase,
  onScrubGaitPhase,
  gaitPlaying,
  onToggleGaitPlay,
  gaitSlow,
  onToggleGaitSlow,
  ironControlsNode,
  toolboxControlsNode,
  activeCameraId,
  onSelectCamera,
  guides,
  onToggleGuide,
}) => {
  return (
    <aside className="flex h-full w-72 shrink-0 flex-col gap-3.5 overflow-y-auto border-r border-slate-800/90 bg-[#0c1322] p-3.5 xl:w-80">
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
        <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
          {module.badge}
        </span>
        <h1 className="mt-0.5 text-base font-bold text-slate-100">{module.title}</h1>
        <p className="mt-1 text-xs leading-relaxed text-slate-400">{module.subtitle}</p>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-3">
        <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-200">
          <Sliders className="h-3.5 w-3.5 text-cyan-400" />
          <span>{module.id === 'toolbox' ? '3D 动作正误对比' : '姿态模式一键对比'}</span>
        </div>
        <div className="grid grid-cols-1 gap-2">
          <button
            type="button"
            onClick={() => onSelectMode('neutral')}
            className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-all ${
              mode === 'neutral'
                ? 'border-cyan-400/70 bg-cyan-500/15 text-cyan-200 shadow-[0_0_15px_rgba(34,211,238,0.15)]'
                : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
            }`}
          >
            <span>{module.neutralPresetLabel}</span>
            <CheckCircle2 className="h-4 w-4 shrink-0 text-cyan-400" />
          </button>

          <button
            type="button"
            onClick={() => onSelectMode('compensated')}
            className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-all ${
              mode === 'compensated'
                ? 'border-red-500/70 bg-red-500/15 text-red-200 shadow-[0_0_15px_rgba(239,68,68,0.18)]'
                : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
            }`}
          >
            <span>{module.compensatedPresetLabel}</span>
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
          </button>
        </div>
      </div>

      {module.id === 'toolbox' && toolboxControlsNode ? (
        toolboxControlsNode
      ) : module.id === 'iron' && ironControlsNode ? (
        ironControlsNode
      ) : (
        <ModuleParamControls
          moduleId={module.id}
          mode={mode}
          coreParams={coreParams}
          onUpdateCoreParam={onUpdateCoreParam}
          onToggleChainLinked={onToggleChainLinked}
          gaitPhase={gaitPhase}
          onScrubGaitPhase={onScrubGaitPhase}
          gaitPlaying={gaitPlaying}
          onToggleGaitPlay={onToggleGaitPlay}
          gaitSlow={gaitSlow}
          onToggleGaitSlow={onToggleGaitSlow}
        />
      )}

      <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-3">
        <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-200">
          <Camera className="h-3.5 w-3.5 text-cyan-400" />
          <span>解剖观察机位</span>
        </div>
        <div className="space-y-1.5">
          {module.cameraPresets.map((cam) => {
            const active = cam.id === activeCameraId;
            return (
              <button
                key={cam.id}
                type="button"
                onClick={() => onSelectCamera(cam.id)}
                className={`w-full rounded-lg border px-2.5 py-1.5 text-left transition-all ${
                  active
                    ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-200'
                    : 'border-slate-800 bg-slate-950/50 text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="text-xs font-semibold">{cam.label}</div>
                <div className="text-[10px] opacity-80">{cam.description}</div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-3">
        <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-200">
          <Eye className="h-3.5 w-3.5 text-cyan-400" />
          <span>3D 辅助视觉元素</span>
        </div>
        <div className="space-y-1.5">
          {(Object.keys(UI_TEXT.guideToggles) as (keyof GuideVisibility)[]).map((key) => (
            <label
              key={key}
              className="flex cursor-pointer items-center justify-between rounded-md px-1.5 py-1 text-xs text-slate-300 hover:bg-slate-800/40"
            >
              <span>{UI_TEXT.guideToggles[key]}</span>
              <input
                type="checkbox"
                checked={guides[key]}
                onChange={() => onToggleGuide(key)}
                className="h-3.5 w-3.5 rounded accent-cyan-400"
              />
            </label>
          ))}
        </div>
      </div>
    </aside>
  );
};
