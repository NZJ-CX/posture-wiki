import { ModuleDefinition } from './types';

export const UI_TEXT = {
  appTitle: 'POSTURE WIKI',
  appSubtitle: '交互式生物力学与健身百科',
  labBadge: 'BIOMECHANICS LAB · v1.0',
  ironModuleTitle: '铁馆四分化映射',
  toolboxModuleTitle: '干预工具箱',
  symptomBarLabel: '症状快查：',
  views: {
    dual: '双屏联动',
    '3d': '3D 宏观解剖',
    '2d': '2D 精密剖面',
  },
  hud: {
    canvasTitle: '3D 程序化解剖人偶（7.5 头身 · 实时运动学）',
    canvasHint: '左键旋转 / 滚轮缩放 / 点击编号查看机制',
    legendNeutral: '共轴中立对位',
    legendScissor: '剪刀错位偏移',
    legendAlert: '压力超载红灯',
  },
  stageHeaders: {
    stage1: '01 · 动态问题演示',
    stage2: '02 · 硬核原理拆解',
    stage3: '03 · 通俗实操方案',
  },
  guideToggles: {
    shell: '半透明磨砂体表',
    plumbLine: '重力垂线 (耳-肩-髋-踝)',
    rings: '胸盆平行对位双环',
    alerts: '关节压力红灯预警',
  },
  sliders: {
    chainLink: '运动链联动（剪刀式代偿耦合）',
    chainLinkHint: '开启后调节任一环节将自动触发上下游代偿连锁',
    pelvicTilt: '骨盆前倾角',
    ribFlare: '肋骨外翻角',
    thoracicFlat: '胸曲变直度',
  },
  gaitControls: {
    play: '循环播放',
    pause: '暂停定格',
    normalSpeed: '1.0x 常速',
    slowSpeed: '0.25x 慢放',
    phaseLabel: '步态周期相位',
  },
} as const;

export const CORE_MODULE: ModuleDefinition = {
  id: 'core',
  badge: '模块 01 · 底层引擎',
  title: '呼吸与核心缸体',
  subtitle: '胸廓-骨盆共轴对位（ZOA）与 360° 腹内压机制',
  diagramTitle: '胸腹矢状面动态呼吸剖面',
  diagramSubtitle: '膈肌-盆底肌双活塞平行度与 IAP 腹内压矢量实时映射',
  neutralPresetLabel: '理想中立位（双环共轴）',
  compensatedPresetLabel: '代偿模式（剪刀式开口）',
  cameraPresets: [
    {
      id: 'side',
      label: '矢状侧面观',
      description: '观察耳-肩-髋-踝垂线与胸盆剪刀开口',
      position: [3.1, 0.94, 0.08],
      target: [0, 0.88, 0],
    },
    {
      id: 'oblique',
      label: '斜前 45° 观',
      description: '立体观察肋弓外翻与骨盆前倾双环倾角',
      position: [2.35, 1.08, 2.25],
      target: [0, 0.88, 0],
    },
    {
      id: 'back',
      label: '背侧胸胛观',
      description: '观察胸曲变直导致的肩胛骨贴合度下降与翼状趋势',
      position: [-0.45, 1.18, -2.75],
      target: [0, 1.05, 0],
    },
  ],
  problemOverview: {
    neutralSummary:
      '胸廓下口与骨盆上口上下平行正对，膈肌穹顶维持最佳贴合区（ZOA）。吸气时膈肌下沉推挤脏器，盆底肌与腹横肌离心承接，形成 360° 均匀液压柱支撑脊柱。',
    compensatedSummary:
      '骨盆前倾 + 肋骨外翻 + 胸曲变直构成经典「开放剪刀综合征（Open Scissors）」。膈肌被拉平失去机械优势，腹内压向前侧泄压，胸腰结合部（T12-L2）被迫过伸锁死充当假核心。',
    alertBanner: '检测到胸盆剪刀式错位：胸腰段（T12-L2）过伸锁定与肩颈代偿性浅胸呼吸已触发',
  },
  hotspots: [
    {
      id: 'diaphragm-zoa',
      moduleId: 'core',
      title: '膈肌贴合区（ZOA）与肋弓下口',
      anatomicalTag: 'Diaphragm & Costal Arch',
      anchorKey: 'diaphragmZoa',
      severityInCompensated: 'high',
      mechanismTitle: 'ZOA（Zone of Apposition）丧失与肋骨外翻泄压',
      mechanismSummary:
        '膈肌并非单纯的一块扁平隔板，其周缘垂直贴附于下段肋骨内壁形成圆筒状「贴合区（ZOA）」。只有肋骨下沉内收时，膈肌穹顶才能维持张力并向下做活塞运动。',
      mechanismBullets: [
        '肋骨外翻时，下胸廓呈喇叭口张开，膈肌纤维由垂直变水平，收缩时不再向下推压腹腔，而是把下肋进一步向前上方拽起。',
        '腹横肌与腹内斜肌被拉长失活，气体无法进入后侧胸廓（后纵隔），被迫启动胸锁乳突肌与斜角肌进行「耸肩式浅胸呼吸」。',
      ],
      neutralStateText: '肋弓角约 75°~85°，呼气末肋骨自然下沉，吸气时下胸廓向两侧与后背均匀桶柄式扩张。',
      compensatedStateText: '下肋向前顶出呈喇叭状，吸气时锁骨与肩膀上提，腹壁前凸泄压，后背僵硬无扩张感。',
    },
    {
      id: 'thoracolumbar-lock',
      moduleId: 'core',
      title: '胸腰结合部（T12-L2）枢轴',
      anatomicalTag: 'Thoracolumbar Junction',
      anchorKey: 'thoracolumbar',
      severityInCompensated: 'high',
      mechanismTitle: '腹内压失效后的「骨性过伸锁定」假稳定',
      mechanismSummary:
        '当胸盆剪刀开口导致 360° 腹内压（IAP）液压缸泄压，中枢神经为防止躯干失稳，会募集竖脊肌与腰方肌强行收紧，把 T12-L2 椎体推入过伸挤压位。',
      mechanismBullets: [
        '小关节突（Facet Joints）在过伸位发生骨性嵌合锁死，用被动韧带与关节囊挤压替代主动深层核心稳定。',
        '这也是许多训练者「越挺胸收背、下腰背越酸胀僵硬」的根源——把胸腰段反弓误当成了挺胸。',
      ],
      neutralStateText: '胸椎柔和后凸自然过渡至腰椎轻度前凸，竖脊肌张力温和，腹腔前后壁均衡承重。',
      compensatedStateText: 'T12-L2 折角锐利凹陷，棘突间隙受压触发红色预警，竖脊肌呈条索状持续高张力。',
    },
    {
      id: 'thoracic-scapula',
      moduleId: 'core',
      title: '中段胸椎曲度与肩胛贴合床',
      anatomicalTag: 'T4-T8 Kyphosis & Scapula',
      anchorKey: 'thoracicScapula',
      severityInCompensated: 'medium',
      mechanismTitle: '胸曲变直（Flat Thoracic）破坏肩胛骨滑行轨道',
      mechanismSummary:
        '微凸的生理性胸椎后曲（约 25°~35°）是微凹肩胛骨赖以贴合滑动的「球面导轨」。刻意军姿挺胸把胸椎掰直后，曲面匹配彻底失效。',
      mechanismBullets: [
        '胸廓后壁变平甚至反弓后，肩胛骨内侧缘悬空翘起（假性翼状肩），前锯肌失去将肩胛骨锚定在肋骨上的支点。',
        '后续进行卧推、划船或推举时，肩胛骨无法顺畅上回旋与后缩，压力直接转嫁至盂肱关节前侧与肩袖肌群。',
      ],
      neutralStateText: '胸椎保有饱满生理后曲，吸气时上背部微鼓，双侧肩胛骨平顺贴附于胸廓外后侧约 30° 平面。',
      compensatedStateText: '中胸段扁平塌陷，两肩胛骨内缘向后突兀顶出，上背发空、肩胛缝常年酸痛。',
    },
    {
      id: 'pelvic-floor-ring',
      moduleId: 'core',
      title: '骨盆环与盆底承接面',
      anatomicalTag: 'Pelvic Ring & Pelvic Floor',
      anchorKey: 'pelvicFloor',
      severityInCompensated: 'medium',
      mechanismTitle: '骨盆前倾打破核心缸体底座对齐',
      mechanismSummary:
        '核心缸体像一罐未开封的气泡水：顶盖是膈肌，底盖是盆底肌，侧壁是腹横肌与多裂肌。骨盆过度前倾会让底盖向后上方掀斜。',
      mechanismBullets: [
        '吸气下传的腹腔压力无法垂直落在盆底肌上弹性回弹，而是砸向前下方耻骨联合与下腹壁，造成「瘦子也有小肚子」。',
        '同时坐骨结节后移拉长腘绳肌（被动紧绷但无力），髋关节提前处于相对屈曲位，为步态与深蹲埋下伸髋受限隐患。',
      ],
      neutralStateText: '髂前上棘（ASIS）与耻骨联合大致位于同一垂直面，盆底肌正对膈肌穹顶。',
      compensatedStateText: '骨盆环向前下方倾倒，腰骶角增大，下腹前凸泄压而臀大肌处于被拉长休眠态。',
    },
  ],
  practicalCues: [
    {
      title: '靠墙 90-90 呼气下沉肋骨（重建 ZOA 共轴）',
      cueText:
        '仰卧双脚踩墙，髋膝各呈 90°。脚跟轻向下搓墙微卷尾骨（后腰轻贴地面但臀部不离地）；经嘴像吹蜡烛一样缓慢呼气 6~8 秒，感受前侧肋骨向裤腰方向融化下沉，屏息 2 秒后闭嘴经鼻安静吸气，保持前肋不弹起。',
      targetFeeling: '呼气末两侧侧腹（腹内斜肌/腹横肌）深层酸胀收紧，吸气时后腰与下背部贴地膨胀。',
      wrongSignal: '脖子前侧青筋暴起用力、用力把整个屁股抬离地面、或吸气一瞬间肋骨又猛地向前顶起。',
      dosage: '每次 5 个深呼吸为 1 组 × 2~3 组 · 铁馆大重量训练前必做热身重置',
    },
    {
      title: '四足猫式胸椎后侧扩张呼吸（解开扁平胸椎）',
      cueText:
        '双手双膝撑地，手掌轻推地面把「胸口推离地板」让上背微圆（想象把心口窝藏进肩胛骨之间），低头看膝盖之间；保持前侧肋骨收住，经鼻慢吸气，想象把空气精准吹进两侧肩胛骨中间的背心里。',
      targetFeeling: '吸气时上背正中与腋下前锯肌有饱满撑开感，下腰背完全放松无挤压。',
      wrongSignal: '耸肩缩脖子把斜方肌顶到耳朵边，或者腰椎过度拱起变成“折腰”而中胸段依然僵直。',
      dosage: '每组 6 次呼吸 × 2 组 · 胸曲过直、练背无感或卧推前首选干预',
    },
  ],
};
