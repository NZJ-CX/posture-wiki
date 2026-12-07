import { BodyMapRegionDef, InterventionStage } from './types';

export const INTERVENTION_STAGES: {
  id: 'all' | InterventionStage;
  stepNum: string;
  label: string;
  shortDesc: string;
}[] = [
  { id: 'all', stepNum: 'ALL', label: '全部动作 (11)', shortDesc: '松解 → 呼吸 → 激活' },
  { id: 'release', stepNum: '01', label: '松解降张力', shortDesc: '先松开代偿紧肌' },
  { id: 'breath', stepNum: '02', label: '呼吸重对位', shortDesc: '摆正胸廓与骨盆' },
  { id: 'activate', stepNum: '03', label: '激活建模式', shortDesc: '唤醒深层稳定肌' },
];

export const TOOLBOX_PROTOCOL_NOTE =
  '黄金顺序：先松解紧肌 → 再呼吸回正 → 最后激活弱肌（跳过前两步直接练激活必代偿）。';

export const BODY_MAP_REGIONS: BodyMapRegionDef[] = [
  {
    id: 'pec_minor',
    name: '胸小肌（第3-5肋 → 肩胛喙突）',
    shortName: '胸小肌',
    side: 'front',
    stage: 'release',
    roleTag: '过紧会把肩胛骨往前拽，引发圆肩与卧推撞击',
    svgPath: 'M 94 84 L 68 74 L 74 108 L 96 104 Z M 126 84 L 152 74 L 146 108 L 124 104 Z',
    anchorKey: 'subacromial',
  },
  {
    id: 'iliopsoas',
    name: '髂腰肌（腰椎 L1-L5 → 股骨小转子）',
    shortName: '髂腰肌',
    side: 'front',
    stage: 'release',
    roleTag: '久坐变紧直接把骨盆拉向前倾、锁死伸髋',
    svgPath: 'M 102 146 L 94 146 L 82 198 L 93 200 Z M 118 146 L 126 146 L 138 198 L 127 200 Z',
    anchorKey: 'hipExtension',
  },
  {
    id: 'zoa_core_front',
    name: '下肋 ZOA 膈肌 & 360° 腹横肌环',
    shortName: '腹压核心环',
    side: 'front',
    stage: 'breath',
    roleTag: '呼气沉肋锁住腹内压，防止塌腰泄力',
    svgPath: 'M 82 114 L 138 114 L 134 158 L 86 158 Z',
    anchorKey: 'diaphragmZoa',
  },
  {
    id: 'serratus_ant',
    name: '前锯肌（腋下第1-8肋侧壁）',
    shortName: '前锯肌',
    side: 'front',
    stage: 'activate',
    roleTag: '把肩胛骨贴紧胸廓并推动上回旋防撞击',
    svgPath: 'M 72 106 L 82 114 L 80 144 L 68 136 Z M 148 106 L 138 114 L 140 144 L 152 136 Z',
    anchorKey: 'sternocostal',
  },
  {
    id: 'upper_trap',
    name: '上斜方肌（颈枕部 → 锁骨肩峰）',
    shortName: '上斜方肌',
    side: 'back',
    stage: 'release',
    roleTag: '耸肩呼吸与拉背借力的头号代偿肌',
    svgPath: 'M 104 54 L 68 72 L 94 78 L 106 66 Z M 116 54 L 152 72 L 126 78 L 114 66 Z',
    anchorKey: 'subacromial',
  },
  {
    id: 'lats_fascia',
    name: '背阔肌 & 胸腰筋膜（腋下 → 髂嵴）',
    shortName: '背阔肌',
    side: 'back',
    stage: 'release',
    roleTag: '过紧时抬手必顶肋塌腰，卡死过顶推举',
    svgPath: 'M 70 106 L 94 114 L 98 164 L 78 152 Z M 150 106 L 126 114 L 122 164 L 142 152 Z',
    anchorKey: 'latInsertion',
  },
  {
    id: 'posterior_thorax',
    name: '中胸椎后侧扩张区（T4-T9）',
    shortName: '后胸廓腔',
    side: 'back',
    stage: 'breath',
    roleTag: '把气吸进后背，撑开扁平胸曲恢复肩胛滑轨',
    svgPath: 'M 94 78 L 126 78 L 124 112 L 96 112 Z',
    anchorKey: 'thoracicScapula',
  },
  {
    id: 'lower_trap_cuff',
    name: '下斜方肌 & 冈下/小圆外旋袖',
    shortName: '下斜方与肩袖',
    side: 'back',
    stage: 'activate',
    roleTag: '沉肩后倾锚点 + 压住肱骨头不撞肩峰',
    svgPath: 'M 108 112 L 88 104 L 108 152 Z M 112 112 L 132 104 L 112 152 Z M 68 78 L 88 82 L 84 98 L 64 94 Z M 152 78 L 132 82 L 136 98 L 156 94 Z',
    anchorKey: 'scapulaGlide',
  },
  {
    id: 'glute_posterior',
    name: '臀大肌 & 臀中肌（伸髋稳髋引擎）',
    shortName: '臀肌群',
    side: 'back',
    stage: 'activate',
    roleTag: '主导真伸髋推进，替下腰椎卸掉反弓压力',
    svgPath: 'M 80 168 L 108 168 L 106 204 L 76 198 Z M 140 168 L 112 168 L 114 204 L 144 198 Z',
    anchorKey: 'hipExtension',
  },
];
