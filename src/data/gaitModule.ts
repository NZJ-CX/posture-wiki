import { CORE_MODULE } from './coreModule';
import { GaitPhaseInfo, ModuleDefinition } from './types';

export const GAIT_PHASES: GaitPhaseInfo[] = [
  {
    id: 'heel-strike',
    label: '脚跟着地',
    range: [0, 0.2],
    neutralNote: '跟骨外侧轻柔触地，核心微收稳住骨盆，臀大肌与腘绳肌离心准备承重。',
    compensatedNote: '肋骨外翻未收，步幅过大导致前脚跟砸地，胫骨前肌与下腰背提前紧绷。',
  },
  {
    id: 'mid-stance',
    label: '承重支撑',
    range: [0.2, 0.5],
    neutralNote: '重心平稳滚过足弓，臀中肌锁住骨盆水平，胸廓开始产生小幅反向对旋。',
    compensatedNote: '骨盆侧倾合并股骨内旋，支撑侧膝关节出现微内扣（动态膝外翻应力）。',
  },
  {
    id: 'toe-off',
    label: '蹬伸推离',
    range: [0.5, 0.78],
    neutralNote: '髋关节充分后伸 15°~20°，臀部发力推进，足底滚至第一跖趾关节（大脚趾）蹬离。',
    compensatedNote: '骨盆前倾锁死髋前侧，真伸髋不足 5°，被迫靠腰椎反弓塌腰与小腿后甩“假蹬地”。',
  },
  {
    id: 'swing',
    label: '摆动期',
    range: [0.78, 1.0],
    neutralNote: '髂腰肌在稳定骨盆上轻盈提腿前摆，腰椎曲度保持安静无摇摆。',
    compensatedNote: '髂腰肌牵拉未锁定的腰椎前拽，骨盆随摆腿大幅摇晃，持续固化塌腰体态。',
  },
];

export const GAIT_MODULE: ModuleDefinition = {
  id: 'gait',
  badge: '模块 02 · 日常动态',
  title: '步态周期联动',
  subtitle: '每天 8000 步如何自下而上重塑或固化你的体态',
  diagramTitle: '蹬伸期髋伸展角度与腰椎剪切力矢量对比',
  diagramSubtitle: '真伸髋推进 vs 骨盆前倾锁死下的腰椎反弓代偿与剪力分布',
  neutralPresetLabel: '正确步态（真伸髋 + 胸盆对旋）',
  compensatedPresetLabel: '代偿步态（塌腰锁髋 + 膝微内扣）',
  cameraPresets: [
    {
      id: 'side',
      label: '侧面观（伸髋与腰曲）',
      description: '聚焦支撑腿蹬离期的真伸髋角度 vs 塌腰反弓代偿',
      position: [3.15, 0.94, 0.12],
      target: [0, 0.88, 0],
    },
    {
      id: 'back',
      label: '背面观（对旋与膝轴）',
      description: '聚焦胸廓-骨盆反向对旋、骨盆侧倾与支撑膝微内扣',
      position: [0.02, 1.0, -3.1],
      target: [0, 0.88, 0],
    },
    {
      id: 'oblique',
      label: '斜侧全景',
      description: '综合观察摆臂-胸廓旋转-下肢推进三维运动链',
      position: [2.35, 1.1, 2.3],
      target: [0, 0.88, 0],
    },
  ],
  problemOverview: {
    neutralSummary:
      '步态是人体最高频的全身螺旋运动：支撑末期髋关节真正向后伸展 15°~20°，臀大肌驱动重心前移；同时胸廓与骨盆做柔和反向水平对旋抵消角动量，腰椎始终稳定在中立区。',
    compensatedSummary:
      '若带着骨盆前倾与肋骨外翻走路，髋臼前缘提前卡死股骨，真伸髋丧失；每迈一步只能靠「下腰椎反弓塌腰 + 股骨内旋膝微内扣 + 小腿后甩」借力，每天数千步都在给下腰背与膝内侧强化错误程序。',
    alertBanner: '步态代偿预警：蹬伸期真伸髋受限（<5°），腰椎 L4-S1 剪切力激增并伴随支撑侧膝微内扣',
  },
  hotspots: [
    {
      id: 'hip-extension-limit',
      moduleId: 'gait',
      title: '髋关节后伸通道（支撑蹬离期）',
      anatomicalTag: 'Hip Extension & Iliofemoral',
      anchorKey: 'hipExtension',
      severityInCompensated: 'high',
      mechanismTitle: '骨盆前倾锁死伸髋储备（假后迈腿）',
      mechanismSummary:
        '人体正常步态蹬离期需要股骨相对骨盆真正后伸 15°~20°。当骨盆本身已前倾 15°+，髋关节在站立静止时就已经用掉了伸髋空间，髂腰肌与髂股韧带提前绷紧。',
      mechanismBullets: [
        '当腿向后迈时，股骨无法在髋臼内继续后伸，只能连带把整个骨盆一起向前下方拽倒。',
        '由于缺乏真伸髋角度，臀大肌无法达到最佳初长度-张力区间，走路越久臀部越扁平无感，大腿前侧与小腿肚子却越走越粗。',
      ],
      neutralStateText: '骨盆维持中立水平，股骨向后顺畅划过垂线 18°，臀大肌下束紧实收缩推送躯干前进。',
      compensatedStateText: '看似腿在机身后面，实则是骨盆前倾叠加塌腰制造的假象，髋关节真实后伸角不足 5°。',
    },
    {
      id: 'lumbar-shear-gait',
      moduleId: 'gait',
      title: '下腰椎（L4-L5 / L5-S1）抗剪枢轴',
      anatomicalTag: 'L4-S1 Anterior Shear',
      anchorKey: 'lumbarShear',
      severityInCompensated: 'high',
      mechanismTitle: '以腰代髋 + 胸椎失旋引发的双向腰椎磨损',
      mechanismSummary:
        '腰椎小关节突呈矢状位排列，天生擅长稳定承重而不擅长大幅后伸与旋转。步态中一旦上方胸廓僵直不转、下方髋关节锁死不伸，所有动作需求都会倾泻在 L4-S1。',
      mechanismBullets: [
        '每一步蹬地都伴随一次下腰椎过伸折弯与前向剪切力（Anterior Shear）冲击，久走或逛街半小时即出现腰眼酸胀。',
        '背面观可见胸廓与骨盆失去丝滑反向对旋，变成骨盆左右摇摆拉扯腰方肌。',
      ],
      neutralStateText: '胸廓右旋时骨盆微左旋（反向对旋缓冲），腰椎柱体保持沉稳中立，剪切矢量极低。',
      compensatedStateText: '蹬离瞬间腰椎剧烈前凸反弓，L4-S1 承受高幅周期性前向剪切与单侧挤压脉冲。',
    },
    {
      id: 'knee-valgus-chain',
      moduleId: 'gait',
      title: '支撑侧膝关节力线（背面观）',
      anatomicalTag: 'Medial Knee & Femoral IR',
      anchorKey: 'kneeValgus',
      severityInCompensated: 'medium',
      mechanismTitle: '伸髋受限触发的「股骨内旋-膝微内扣」绕路代偿',
      mechanismSummary:
        '当矢状面伸髋通道被骨盆前倾堵死，身体为了把重心移过支撑脚，会在水平面与额状面寻找“绕路空间”。',
      mechanismBullets: [
        '骨盆向摆动侧跌落（臀中肌失守），支撑腿股骨被迫内收内旋，导致膝盖向内侧偏移（动态膝内扣），小腿向外甩出（Whip Gait）。',
        '髌股关节外侧高压摩擦、鹅足腱与内侧副韧带受牵拉，跑步或下楼梯时极易诱发膝前内侧不适。',
      ],
      neutralStateText: '背面观髋-膝-第二脚趾呈笔直垂直力线，承重期髌骨朝向正前方。',
      compensatedStateText: '承重至蹬离期膝关节向中线内陷，小腿在摆动初段出现轻微外撇画圈。',
    },
    {
      id: 'foot-tripod-roll',
      moduleId: 'gait',
      title: '足底滚动轴（跟骨 → 第一跖趾）',
      anatomicalTag: 'Hallux Windlass Mechanism',
      anchorKey: 'footTripod',
      severityInCompensated: 'medium',
      mechanismTitle: '大脚趾背屈绞盘机制（Windlass）与臀肌联动',
      mechanismSummary:
        '健康的推进力终点必须滚过第一跖趾关节（大脚趾根部）。大脚趾背屈 50°~60° 时收紧足底筋膜提起足弓，通过神经反射同步激活同侧臀大肌。',
      mechanismBullets: [
        '代偿步态中因膝内扣与足弓塌陷，推离点常偏离大脚趾正中（或未等滚到大脚趾就靠屈膝甩小腿提脚），切断了足-臀动力链。',
      ],
      neutralStateText: '脚跟外侧着地 → 足弓弹性承重 → 大脚趾球部扎实蹬离地面。',
      compensatedStateText: '步幅过猛砸脚跟，推离期脚掌匆忙撩起、小腿腓肠肌紧绷代偿，臀部毫无收缩感。',
    },
  ],
  practicalCues: [
    {
      title: '日常行走核心口令：微收前肋，让地面被你“推向身后”',
      cueText:
        '起步前轻呼半口气让下肋骨微收、身高向上拔长 1 厘米；迈步时不要想“把前腿跨多远”，而是把注意力放在留在后面的支撑脚——感受脚跟顺滑滚动到大脚趾根部，把地面向身后推开，让身体像被轻推一样自然前移。',
      targetFeeling: '后腿离开地面前一刻，臀部下缘有清晰的轻推紧实感，下腰背全程安静无反弓挤压。',
      wrongSignal: '刻意大步流星向前跨导致脚跟重重砸地；或者为了找臀感刻意夹紧屁股走成僵硬企鹅步。',
      dosage: '日常通勤随时可练 · 建议每次专注练习 3~5 分钟无负担融入习惯',
    },
    {
      title: '摆臂与胸廓解锁口令：手肘轻向后摆，释放胸盆反向螺旋',
      cueText:
        '放下手机双手自然下垂，走路时不要刻意往前甩手，而是让一侧手肘随对侧迈步轻轻“向后荡”一点点，带动胸口产生微小的左右轻松旋转。',
      targetFeeling: '上背与肋间像弹簧一样轻快蓄能释放，步态变轻盈，久走腰不酸、肩颈不僵。',
      wrongSignal: '耸着肩膀甩前臂（二头肌紧张但胸椎纹丝不动），或大幅扭腰晃胯。',
      dosage: '久坐办公起身后步行 200 米极佳动态松解方案',
    },
  ],
};

export const M1_MODULES: Record<'core' | 'gait', ModuleDefinition> = {
  core: CORE_MODULE,
  gait: GAIT_MODULE,
};
