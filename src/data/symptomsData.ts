import { SymptomEntryDef } from './types';

export const SYMPTOM_ENTRIES: SymptomEntryDef[] = [
  {
    id: 'sym-rotator-pain',
    tag: '#肩袖偶发疼痛',
    title: '卧推 / 推举 / 侧平举时肩前外侧刺痛弹响',
    summary:
      '90% 并非肩袖本身脆弱，而是「胸曲过直 + 胸小肌/背阔肌锁死 + 90° 架肘或倒水内旋」导致肩胛骨无法后倾与上回旋让位，肱骨头反复顶撞肩峰下冈上肌肌腱。',
    mechanismChain: [
      '底层根源：肋骨外翻与扁平胸椎破坏了肩胛骨贴合导轨，使肩峰起始位即前倾下压。',
      '动作诱因：卧推 90° T 字架肘、侧平举内旋倒水、或推举时死死下压锁死肩胛骨阻碍 2:1 肩肱节律。',
    ],
    coreJump: {
      moduleId: 'core',
      hotspotId: 'thoracic-scapula',
      label: '查看底层：胸曲变直破坏肩胛滑行轨道',
    },
    ironDangers: [
      {
        splitId: 'chest',
        exerciseId: 'chest-flat-bench',
        dangerTitle: '平板卧推（90° 架肘顶肋代偿）',
        reason: '大臂外展 90° 合并肱骨头前滚，肩峰下净空间隙骤降至 <4mm 高危撞击区。',
      },
      {
        splitId: 'shoulder',
        exerciseId: 'shoulder-scap-press',
        dangerTitle: '坐姿推举（0° 冠状面死卡上回旋）',
        reason: '未进入 30° 肩胛平面且人为锁死肩胛骨，冈上肌在抬臂过 90° 时遭受剪切挤压。',
      },
    ],
    interventionIds: ['rel-pec-minor', 'br-quad-thoracic', 'act-serratus-slide', 'act-ytwl-lowertrap'],
  },
  {
    id: 'sym-flat-thoracic',
    tag: '#胸曲过直',
    title: '军姿挺胸导致中上背扁平僵直、翼状肩与肩胛缝常年酸痛',
    summary:
      '误把“掰直中胸椎 + 折胸腰段”当成好体态：微凸的胸廓后壁一旦变平，微凹的肩胛骨瞬间失去曲面贴合支点而翼状悬空，引发肩袖与中上背连锁崩溃。',
    mechanismChain: [
      '底层根源：前侧肋骨外翻伴随后纵隔进气通道关闭，气体只往胸口前上方跑，后背塌陷如平板。',
      '动作后果：所有推类动作失去肩胛稳定底座，所有拉类动作因肩胛悬空而被上斜方肌全面接管。',
    ],
    coreJump: {
      moduleId: 'core',
      hotspotId: 'thoracic-scapula',
      label: '查看底层：中段胸椎曲度与肩胛贴合床',
    },
    ironDangers: [
      {
        splitId: 'back',
        exerciseId: 'back-wide-chest-row',
        dangerTitle: '宽距划船（军姿反弓离开胸垫）',
        reason: '胸椎过伸令肩胛内缘翼状翘起卡死，越用力夹背肩胛缝筋膜越被异常拉扯刺痛。',
      },
      {
        splitId: 'chest',
        exerciseId: 'chest-pushup-plus',
        dangerTitle: '俯卧撑 / 卧推（前锯肌失活翼状突出）',
        reason: '前锯肌失去弧形肋骨支点，无法将肩胛骨锚定在胸壁上。',
      },
    ],
    interventionIds: ['rel-lats', 'br-quad-thoracic', 'act-serratus-slide'],
  },
  {
    id: 'sym-empty-upperback',
    tag: '#上背偏空',
    title: '背阔练出一点宽，但两肩胛骨之间中上背空洞扁平、练背只酸脖子和二头',
    summary:
      '两大成因叠加：① 动作选择偏科（只做贴体拉背阔，缺少 60°+ 开肘水平外展带动肩胛大幅滑行）；② 胸廓过伸锁死导致肩胛骨滑不动，上斜方与肱二头肌全盘抢戏。',
    mechanismChain: [
      '解剖铁律：中下斜方肌与菱形肌根本不连肱骨，只连肩胛骨！肩胛骨不在饱满胸廓上做大幅前引→后缩，它们就零刺激。',
      '神经抑制：上斜方肌高张力耸肩会反射性抑制下斜方肌募集。',
    ],
    coreJump: {
      moduleId: 'core',
      hotspotId: 'diaphragm-zoa',
      label: '查看底层：耸肩浅胸呼吸如何锁死上斜方',
    },
    ironDangers: [
      {
        splitId: 'back',
        exerciseId: 'back-wide-chest-row',
        dangerTitle: '宽距胸支撑划船（填补上背中缝核心）',
        reason: '检视是否因挺腰反弓或没放开肩胛前引，把上背厚度王牌做成了耸肩弯举。',
      },
      {
        splitId: 'back',
        exerciseId: 'back-high-facepull',
        dangerTitle: '高位绳索面拉（下斜方与外旋缺失）',
        reason: '若内旋位硬拽（手腕在胸前手肘在后）会彻底漏掉下斜方与后肩立体衔接区。',
      },
    ],
    interventionIds: ['rel-upper-trap', 'br-quad-thoracic', 'act-ytwl-lowertrap'],
  },
  {
    id: 'sym-no-upperchest',
    tag: '#上胸无感',
    title: '上斜卧推做完只有三角肌前束酸痛，锁骨下方上胸永远扁平不充血',
    summary:
      '上胸（锁骨束）极度依赖「下肋内收锁定的胸骨倾角 + 由下向前上方的肩屈内收轨迹」。一旦顶肋骨塌腰或胸小肌过紧扣肩，上斜推瞬间退化为伤肩的平板前束推。',
    mechanismChain: [
      '几何偷换：30° 上斜凳上如果把肋骨外翻顶起 25°、下腰悬空反弓，你的胸骨实际已经仰平变成了平板卧推！',
      '支点丢失：胸小肌过紧在推起末端把肩峰往前拽（圆肩送肩），前束瞬间接管锁骨束张力。',
    ],
    coreJump: {
      moduleId: 'core',
      hotspotId: 'diaphragm-zoa',
      label: '查看底层：肋骨外翻如何毁掉胸廓发力支点',
    },
    ironDangers: [
      {
        splitId: 'chest',
        exerciseId: 'chest-incline-db',
        dangerTitle: '30° 上斜哑铃卧推（顶肋塌腰变平板）',
        reason: '必须锁死下肋、微夹肘 50° 沿斜向锁骨轨迹推起，才能精准命中锁骨束。',
      },
      {
        splitId: 'chest',
        exerciseId: 'chest-cable-fly',
        dangerTitle: '夹胸系动作（圆肩扣肩前束抢戏）',
        reason: '合拢时胸口塌陷送肩会让上中胸内侧短缩张力瞬间归零。',
      },
    ],
    interventionIds: ['rel-pec-minor', 'br-9090-wall', 'act-serratus-slide'],
  },
  {
    id: 'sym-apt-pelvis',
    tag: '#骨盆前倾',
    title: '假翘臀真塌腰、瘦子也有小肚腩、逛街久站与深蹲硬拉下腰必酸',
    summary:
      '典型「开放剪刀综合征」下半环：髂腰肌与竖脊肌高张力把骨盆向前下方掀倒，腹内压向前下腹泄压突出，同时提前耗尽髋关节伸髋与屈髋空间。',
    mechanismChain: [
      '日常固化：步态蹬离期因髋前侧被前倾骨盆卡死（真伸髋 <5°），每走一步都在靠塌腰反弓强化错误程序。',
      '铁馆放大：深蹲与 RDL 起杠前习惯性“抬头挺胸撅屁股”，让几百斤负荷化作 L4-S1 椎间盘前向剪切力。',
    ],
    coreJump: {
      moduleId: 'gait',
      hotspotId: 'hip-extension-limit',
      label: '查看步态：骨盆前倾如何锁死每一步真伸髋',
    },
    ironDangers: [
      {
        splitId: 'leg',
        exerciseId: 'leg-highbar-squat',
        dangerTitle: '高杠深蹲（起杠假挺胸泄压 + 底部眨眼）',
        reason: '胸盆开口导致 360° 腹内压失效，蹲至半程髋臼提前撞击引发折腰与 L4-S1 高压。',
      },
      {
        splitId: 'leg',
        exerciseId: 'leg-hip-thrust',
        dangerTitle: '杠铃臀推（仰头顶肋用折腰冒充推臀）',
        reason: '未收肋微后倾骨盆，推到顶全靠腰椎过伸硬扛。',
      },
    ],
    interventionIds: ['rel-iliopsoas', 'br-9090-wall', 'act-deadbug', 'act-glute-bridge'],
  },
];
