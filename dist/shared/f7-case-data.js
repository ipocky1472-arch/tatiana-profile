window.FF7_CASE = Object.freeze({
  systemStates: {
    off: {
      label: '未开启',
      image: '/projects/f7/assets/adas/cluster-off.png',
      alt: '辅助驾驶未开启状态的完整仪表界面',
      regions: ['status', 'road'],
      description: '状态文案与灰色方向盘图标共同确认辅助驾驶关闭；速度、导航和车辆信息仍保持稳定位置。'
    },
    active: {
      label: '已激活',
      image: '/projects/f7/assets/adas/cluster-active.png',
      alt: '辅助驾驶已激活状态的完整仪表界面',
      regions: ['status', 'road'],
      description: '激活后，车道、探测波和状态色进入工作态，使驾驶者能够确认系统是否正在提供辅助。'
    }
  },
  scenes: {
    normal: {
      label: '正常行驶',
      risk: '常态反馈',
      image: '/projects/f7/assets/adas/cluster-active.png',
      alt: '辅助驾驶已激活的正常行驶仪表界面',
      focus: 'status',
      regions: ['status', 'road'],
      description: '系统处于已激活状态，车道、主车与探测范围持续可见，不抬高额外风险信息。'
    },
    environment: {
      label: '环境风险',
      risk: '风险关注',
      image: '/projects/f7/assets/original-frames/adas-1-9849.jpg',
      alt: '车道识别与驾驶操作提醒的完整仪表界面',
      focus: 'road',
      regions: ['road', 'context'],
      description: '道路与车辆变化进入关注层级，提示区域强调需要观察的环境方向，同时保留完整驾驶上下文。'
    },
    collision: {
      label: '碰撞预警',
      risk: '高优先级预警',
      image: '/projects/f7/assets/adas/cluster-takeover.png',
      alt: '侧后方来车碰撞风险预警的完整仪表界面',
      focus: 'left',
      regions: ['status', 'risk'],
      description: '风险对象、红色道路区域与短文案共同抬高提示优先级，并明确风险来自车辆左后方。'
    },
    steering: {
      label: '方向盘操作提醒',
      risk: '驾驶员注意提醒',
      image: '/projects/f7/assets/original-frames/adas-1-9645.jpg',
      alt: '请轻转方向盘并注意路况的完整仪表界面',
      focus: 'alert',
      regions: ['status', 'road', 'risk'],
      description: '系统仍保持辅助驾驶，通过“请轻转方向盘”与“注意观察路况”提醒驾驶者操作方向盘并保持注意；画面明确说明辅助驾驶功能不会退出。'
    }
  },
  presets: {
    off: {state: 'off', scene: 'normal', label: '未开启'},
    active: {state: 'active', scene: 'normal', label: '已激活'},
    risk: {state: 'active', scene: 'collision', label: '风险预警'},
    steering: {state: 'active', scene: 'steering', label: '方向盘提醒'}
  },
  voice: {
    before: {
      tag: 'BEFORE / 原有技能库',
      title: '技能被塞进四列列表',
      description: '原有页面以四列内容同时承载类别与指令，图标单一、文字密集，需要持续扫描才能定位某项技能。',
      image: '/projects/f7/assets/voice-before-original.jpg',
      alt: '旧版语音技能库界面'
    },
    after: {
      tag: 'AFTER / 卡片化方案',
      title: '类别、技能与当前选择保持在同一视野',
      description: '抽屉收纳技能内容，左右分栏承载类别与具体指令；选中高亮帮助用户理解当前位置。',
      image: '/projects/f7/assets/original/voice-card-b.png',
      alt: '新版语音技能卡片界面'
    }
  }
});
