window.FF7_CASE = Object.freeze({
  states: {
    off: {
      step: '01 / 04',
      title: '未开启',
      description: '对应研究发现 1：状态文案与灰色方向盘图标共同确认辅助驾驶关闭，常规驾驶信息维持稳定位置，为“已激活”提供清晰对照。',
      image: '/projects/f7/assets/adas/cluster-off.png',
      alt: '原始 ADAS 页面中的辅助驾驶未开启仪表界面'
    },
    active: {
      step: '02 / 04',
      title: '已激活',
      description: '对应研究发现 1：激活状态提高车道、探测波与状态色的可见性，帮助驾驶者确认系统已进入工作状态及当前辅助范围。',
      image: '/projects/f7/assets/adas/cluster-active.png',
      alt: '原始 ADAS 页面中的辅助驾驶已激活仪表界面'
    },
    risk: {
      step: '03 / 04',
      title: '风险预警',
      description: '对应研究发现 2、3：当侧后方来车进入关注区域，风险对象、红色道路区域与短文案共同抬高提示优先级。',
      image: '/projects/f7/assets/adas/cluster-takeover.png',
      alt: '原始 ADAS 页面中的侧后方来车风险预警仪表界面'
    },
    takeover: {
      step: '04 / 04',
      title: '接管提醒',
      description: '对应最高优先级警示：接管场景突出方向盘操作与驾驶者责任，使用原稿独立场景图说明高优先级视觉反馈。',
      image: '/projects/f7/assets/adas/takeover.png',
      alt: '原始 ADAS 页面中的驾驶接管提醒场景图'
    }
  },
  voice: {
    before: {
      tag: 'BEFORE / 原有技能库',
      title: '技能被塞进四列列表',
      description: '原有页面以四列内容同时承载类别与指令，图标单一、文字密集，需要持续扫描才能定位某项技能。',
      image: '/projects/f7/assets/voice-before-original.jpg',
      alt: '原始作品集中的旧版语音技能库'
    },
    after: {
      tag: 'AFTER / 卡片化方案',
      title: '类别、技能与当前选择保持在同一视野',
      description: '以抽屉收纳、左右分栏和选中高亮组织技能；卡片用图标、短句与个性化插画展示具体指令。',
      image: '/projects/f7/assets/original/voice-card-b.png',
      alt: '原始作品集中的新版语音技能卡片'
    }
  }
});
