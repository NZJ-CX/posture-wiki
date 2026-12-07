export const BREATHING_DIAGRAM_TEXT = {
  headerBadge: '矢状面精密动态剖面 · SAGITTAL IAP CYLINDER',
  breathIn: '吸气相（膈肌收缩下沉）',
  breathOut: '呼气相（弹性回缩下沉肋骨）',
  neutralTag: '共轴闭合缸体 · ZOA 正常',
  compensatedTag: '剪刀开口泄压 · T12-L2 过伸锁死',
  posteriorSide: '背侧 (Posterior)',
  anteriorSide: '腹侧 (Anterior)',
  labels: {
    accessoryNeck: '颈部辅助呼吸肌（斜角肌/胸锁乳突肌）过载上提',
    accessoryRelaxed: '肩颈安静放松（无耸肩代偿）',
    posteriorExpansion: '胸廓后侧饱满扩张（空气进入后纵隔）',
    posteriorCollapsed: '胸曲变直 · 后背塌陷进气受阻',
    diaphragm: '膈肌穹顶 (Diaphragm)',
    ribFlareAlert: '肋骨外翻喇叭口 · ZOA 贴合区丧失',
    ribStacked: '肋弓下沉内收 · ZOA 垂直贴合',
    iap360: '360° 腹内压 (IAP) 均匀液压支撑',
    iapLeak: '腹内压向前下腹泄压（假小肚腩）',
    tlJunctionAlert: 'T12-L2 过伸挤压锁定',
    tlJunctionNeutral: '胸腰段柔和过渡',
    pelvicFloor: '盆底肌承接面 (Pelvic Floor)',
    scissorAngle: '胸盆剪刀夹角',
  },
} as const;

export const GAIT_DIAGRAM_TEXT = {
  headerBadge: '矢状面关节力矩与剪切矢量 · TERMINAL STANCE KINEMATICS',
  neutralTag: '真伸髋推进 · 腰椎零过伸剪切',
  compensatedTag: '骨盆锁死假伸髋 · L4-S1 前向剪切激增',
  directionHint: '行进方向 → (Sagittal Plane)',
  insetTitle: '背面观：支撑侧下肢力线',
  insetNeutral: '髋-膝-踝垂直共线',
  labels: {
    lumbarColumnNeutral: '腰椎中立柱承重（轴向压缩安全）',
    lumbarShearAlert: 'L4-S1 反弓塌腰 · 前向剪切矢量 Fs 激增',
    pelvisNeutral: '骨盆稳定中立',
    pelvisLocked: '骨盆前倾锁死髋臼前缘',
    gluteDrive: '臀大肌主动推进力矩',
    gluteInhibited: '臀肌拉长失活 · 甩小腿代偿',
    trueHipExt: '真实髋后伸角',
    shearIndex: '腰椎剪切载荷指数',
    chartTitle: '全周期双指标实时曲线（实线=伸髋角 · 虚线=腰椎剪切）',
  },
} as const;

export const IRON_DIAGRAM_TEXT = {
  tabs: {
    biomech: '2D 关节精密力学剖面',
    coverage: '课表肌群覆盖热力图',
  },
  repPhaseLabel: '动作周期相位',
  coverage: {
    headerBadge: '目标肌群分区覆盖检测 · HYPERTROPHY COVERAGE AUDIT',
    legendFull: '充分覆盖 (≥100%)',
    legendPartial: '次要协同 (45%~99%)',
    legendGap: '漏练盲区 (<45%)',
    gapTitle: '漏练盲区诊断与补齐建议',
    allCoveredText: '当前所选动作组合已实现该分化全部核心肌群分区的均衡全覆盖！',
    legFrontLabel: '前侧观 (股四头肌群)',
    legBackLabel: '后侧观 (臀与腘绳肌群)',
  },
  chest: {
    badge: '肩峰下间隙动态剖面 · SUBACROMIAL CLEARANCE',
    neutralTag: '55° 安全夹肘 · 冈上肌通道宽裕',
    compTag: '90° 架肘顶肋 · 肱骨前上撞击冈上肌',
  },
  back: {
    badge: '胸廓横截面俯视 & 拉背力线罗盘 · SCAPULOTHORACIC GLIDE',
    neutralTag: '微凸胸廓导轨 · 肩胛贴合滑行与精准轨迹',
    compTag: '胸曲掰平锁死 · 肩胛翼状悬空与耸肩代偿',
  },
  shoulder: {
    badge: '30° 肩胛骨平面 & 2:1 肩肱节律 · SCAPULAR PLANE RHYTHM',
    neutralTag: '30° 安全平面 · 肩胛同步上回旋 60° 让位',
    compTag: '0° 冠状面死卡 · 上回旋受阻撞击合并塌腰',
  },
  leg: {
    badge: '负重脊柱腹内压柱 vs 腰椎剪切矢量 · AXIAL IAP VS LUMBAR SHEAR',
    neutralTag: '360° 液压刚性柱 · 轴向力直传髋腿',
    compTag: '假挺胸泄压 · L4-S1 前向剪切力 Fs 爆表',
  },
} as const;

