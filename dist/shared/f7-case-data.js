window.FF7_CASE = Object.freeze({
  states: {
    off: {
      step: '01 / 04',
      title: '未开启',
      description: '状态文案与灰色方向盘图标确认辅助驾驶关闭，常规驾驶信息维持稳定位置。',
      image: '/projects/f7/assets/adas/cluster-off.png',
      alt: '原始 ADAS 页面中的辅助驾驶未开启仪表界面'
    },
    active: {
      step: '02 / 04',
      title: '已激活',
      description: '激活状态提高车道与探测波的可见性，帮助驾驶者确认当前辅助范围。',
      image: '/projects/f7/assets/adas/cluster-active.png',
      alt: '原始 ADAS 页面中的辅助驾驶已激活仪表界面'
    },
    risk: {
      step: '03 / 04',
      title: '风险预警',
      description: '当侧后方来车进入关注区域，红色道路区域与提示文案共同提升风险可见性。',
      image: '/projects/f7/assets/adas/cluster-takeover.png',
      alt: '原始 ADAS 页面中的侧后方来车风险预警仪表界面'
    },
    takeover: {
      step: '04 / 04',
      title: '接管提醒',
      description: '接管场景突出方向盘操作与驾驶者责任，使用原稿中的独立场景图说明视觉反馈。',
      image: '/projects/f7/assets/adas/takeover.png',
      alt: '原始 ADAS 页面中的驾驶接管提醒场景图'
    }
  },
  voice: {
    before: {
      tag: 'BEFORE / 原有技能库',
      title: '技能被塞进四列列表',
      description: '原有页面在同一屏内堆叠多个类别与指令，图标和文案的层级不够鲜明。',
      image: '/projects/f7/assets/voice-before-original.jpg',
      alt: '原始作品集中的旧版语音技能库'
    },
    after: {
      tag: 'AFTER / 卡片化方案',
      title: '高频语音任务先被看见',
      description: '以更明确的卡片插画和短句展示常用技能，减少用户在驾驶时的文字扫描。',
      image: '/projects/f7/assets/original/voice-card-b.png',
      alt: '原始作品集中的新版语音技能卡片'
    }
  }
});
