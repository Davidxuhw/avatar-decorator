/* 节日头像工作室 — 素材包配置 */
(function (global) {
  'use strict';
  const BASE = 'assets';

  const PACKS = {
    christmas: {
      id: 'christmas', name: '圣诞', hero: BASE + '/hero-2-xmas.webp',
      templates: [
        { id: 'x-classic', name: '经典圣诞', layers: [
          { itemId: 'xmas-frame-wreath' },
          { itemId: 'xmas-santa-hat', x: .51, y: .26, scale: .48, rot: -4 },
          { itemId: 'xmas-badge-merry', x: .77, y: .79, scale: .28, rot: 0 } ] },
        { id: 'x-gold', name: '丝绒星光', layers: [
          { itemId: 'xmas-frame-snowflake-gold' },
          { itemId: 'xmas-velvet-hat', x: .49, y: .26, scale: .48, rot: 3 },
          { itemId: 'xmas-bells', x: .78, y: .78, scale: .25, rot: 8 } ] },
        { id: 'x-deer', name: '暖萌麋鹿', layers: [
          { itemId: 'xmas-frame-lights' },
          { itemId: 'xmas-antlers', x: .5, y: .22, scale: .5, rot: 0 },
          { itemId: 'xmas-gingerbread', x: .78, y: .78, scale: .24, rot: 6 } ] },
        { id: 'x-snow', name: '手绘雪夜', layers: [
          { itemId: 'xmas-overlay-snow' },
          { itemId: 'xmas-hat-doodle', x: .5, y: .25, scale: .46, rot: -3 },
          { itemId: 'xmas-snowman', x: .78, y: .78, scale: .24, rot: 0 } ] }
      ],
      items: [
        { id: 'xmas-hat-doodle', cat: 'hats', src: BASE + '/stickers/xmas-hat-doodle.webp', name: '手绘圣诞帽', x: .5, y: .25, scale: .46 },
        { id: 'xmas-hat-mini-ear', cat: 'hats', src: BASE + '/stickers/xmas-hat-mini-ear.webp', name: '耳尖迷你帽', x: .34, y: .24, scale: .28 },
        { id: 'xmas-antlers-cute', cat: 'hats', src: BASE + '/stickers/xmas-antlers-cute.webp', name: '萌系鹿角', x: .5, y: .22, scale: .48 },
        { id: 'xmas-beanie-knit', cat: 'hats', src: BASE + '/stickers/xmas-beanie-knit.webp', name: '针织帽', x: .5, y: .24, scale: .46 },
        { id: 'xmas-santa-hat', cat: 'hats', src: BASE + '/stickers/xmas-santa-hat.webp', name: '毛绒圣诞帽', x: .51, y: .26, scale: .48 },
        { id: 'xmas-velvet-hat', cat: 'hats', src: BASE + '/stickers/xmas-velvet-hat.webp', name: '丝绒金边帽', x: .49, y: .26, scale: .48 },
        { id: 'xmas-antlers', cat: 'hats', src: BASE + '/stickers/xmas-antlers.webp', name: '毛绒麋鹿角', x: .5, y: .22, scale: .5 },
        { id: 'xmas-rudolph', cat: 'hats', src: BASE + '/stickers/xmas-rudolph.webp', name: '驯鹿红鼻', x: .5, y: .4, scale: .54 },
        { id: 'xmas-holly-clip', cat: 'hats', src: BASE + '/stickers/xmas-holly-clip.webp', name: '冬青发夹', x: .68, y: .3, scale: .28 },
        { id: 'xmas-frame-wreath', cat: 'frames', src: BASE + '/frames/xmas-frame-wreath.svg', name: '松枝花环', isFrame: true },
        { id: 'xmas-frame-snowflake-gold', cat: 'frames', src: BASE + '/frames/xmas-frame-snowflake-gold.svg', name: '金光雪花', isFrame: true },
        { id: 'xmas-frame-candycane', cat: 'frames', src: BASE + '/frames/xmas-frame-candycane.svg', name: '拐杖糖框', isFrame: true },
        { id: 'xmas-frame-lights', cat: 'frames', src: BASE + '/frames/xmas-frame-lights.svg', name: '暖光串灯', isFrame: true },
        { id: 'xmas-overlay-snow', cat: 'frames', src: BASE + '/frames/xmas-overlay-snow.svg', name: '柔光飘雪', isFrame: true },
        { id: 'xmas-badge-merry', cat: 'badges', src: BASE + '/badges/xmas-badge-merry.svg', name: '圣诞快乐牌', x: .77, y: .79, scale: .28 },
        { id: 'xmas-bells', cat: 'badges', src: BASE + '/stickers/xmas-bells.webp', name: '金铃铛', x: .78, y: .26, scale: .25 },
        { id: 'xmas-snowman', cat: 'badges', src: BASE + '/stickers/xmas-snowman.webp', name: '小雪人', x: .78, y: .78, scale: .25 },
        { id: 'xmas-gingerbread', cat: 'badges', src: BASE + '/stickers/xmas-gingerbread.webp', name: '姜饼人', x: .78, y: .78, scale: .24 },
        { id: 'xmas-gift', cat: 'badges', src: BASE + '/stickers/xmas-gift.webp', name: '礼物盒', x: .78, y: .79, scale: .24 },
        { id: 'xmas-tree', cat: 'badges', src: BASE + '/stickers/xmas-tree.webp', name: '迷你圣诞树', x: .24, y: .77, scale: .26 },
        { id: 'xmas-candycane', cat: 'badges', src: BASE + '/stickers/xmas-candycane.webp', name: '拐杖糖', x: .24, y: .77, scale: .25 },
        { id: 'xmas-stocking', cat: 'badges', src: BASE + '/stickers/xmas-stocking.webp', name: '圣诞袜', x: .78, y: .77, scale: .25 }
      ]
    },
    newyear: {
      id: 'newyear', name: '新年', hero: BASE + '/hero-3-newyear.webp',
      templates: [
        { id: 'n-champagne', name: '香槟金 2027', layers: [
          { itemId: 'ny-frame-champagne' },
          { itemId: 'ny-top-hat', x: .5, y: .25, scale: .43, rot: -3 },
          { itemId: 'ny-badge-2027', x: .78, y: .78, scale: .24 } ] },
        { id: 'n-blackgold', name: '黑金尊享', layers: [
          { itemId: 'ny-frame-blackgold' },
          { itemId: 'ny-top-hat', x: .5, y: .25, scale: .43, rot: 2 },
          { itemId: 'ny-fireworks', x: .8, y: .25, scale: .25 } ] },
        { id: 'n-crown', name: '宝石皇冠', layers: [
          { itemId: 'ny-frame-aurora' },
          { itemId: 'ny-crown', x: .5, y: .23, scale: .4 },
          { itemId: 'ny-star-badge', x: .78, y: .78, scale: .24 } ] },
        { id: 'n-cool', name: '日常像素酷', layers: [
          { itemId: 'ny-frame-neon-party' },
          { itemId: 'ny-pixel-glasses', x: .5, y: .53, scale: .44 },
          { itemId: 'ny-badge-vibe', x: .78, y: .78, scale: .23 } ] }
      ],
      items: [
        { id: 'ny-top-hat', cat: 'hats', src: BASE + '/stickers/ny-top-hat.webp', name: '跨年礼帽', x: .5, y: .25, scale: .43 },
        { id: 'ny-crown', cat: 'hats', src: BASE + '/stickers/ny-crown.webp', name: '宝石皇冠', x: .5, y: .23, scale: .4 },
        { id: 'ny-pixel-glasses', cat: 'hats', src: BASE + '/stickers/ny-pixel-glasses.webp', name: '像素墨镜', x: .5, y: .53, scale: .44 },
        { id: 'ny-frame-champagne', cat: 'frames', src: BASE + '/frames/ny-frame-champagne.svg', name: '香槟金框', isFrame: true },
        { id: 'ny-frame-blackgold', cat: 'frames', src: BASE + '/frames/ny-frame-blackgold.svg', name: '黑金圆框', isFrame: true },
        { id: 'ny-frame-aurora', cat: 'frames', src: BASE + '/frames/ny-frame-aurora.svg', name: '银白光环', isFrame: true },
        { id: 'ny-frame-neon-party', cat: 'frames', src: BASE + '/frames/ny-frame-neon-party.svg', name: '彩带派对框', isFrame: true },
        { id: 'ny-overlay-sparkles', cat: 'frames', src: BASE + '/frames/ny-overlay-sparkles.svg', name: '香槟星光', isFrame: true },
        { id: 'ny-party-popper', cat: 'badges', src: BASE + '/stickers/ny-party-popper.webp', name: '拉花礼炮', x: .24, y: .77, scale: .27 },
        { id: 'ny-fireworks', cat: 'badges', src: BASE + '/stickers/ny-fireworks.webp', name: '红金烟花', x: .8, y: .25, scale: .25 },
        { id: 'ny-star-badge', cat: 'badges', src: BASE + '/stickers/ny-star-badge.webp', name: '星光徽章', x: .78, y: .78, scale: .24 },
        { id: 'ny-badge-2027', cat: 'badges', src: BASE + '/badges/ny-badge-2027.svg', name: '新年快乐牌', x: .78, y: .78, scale: .24 },
        { id: 'ny-badge-hello2027', cat: 'badges', src: BASE + '/badges/ny-badge-hello2027.svg', name: '新年问候牌', x: .74, y: .8, scale: .28 },
        { id: 'ny-badge-lucky', cat: 'badges', src: BASE + '/badges/ny-badge-lucky.svg', name: 'LUCKY', x: .78, y: .78, scale: .23 },
        { id: 'ny-badge-vip', cat: 'badges', src: BASE + '/badges/ny-badge-vip.svg', name: 'STAR', x: .78, y: .78, scale: .23 },
        { id: 'ny-badge-vibe', cat: 'badges', src: BASE + '/badges/ny-badge-vibe.svg', name: '2027 暖阳', x: .78, y: .78, scale: .23 }
      ]
    },
    cny: {
      id: 'cny', name: '春节', hero: BASE + '/hero-4-cny.webp',
      templates: [
        { id: 'c-lion', name: '国潮醒狮', layers: [
          { itemId: 'cny-frame-cloud-gold' },
          { itemId: 'cny-lion-hat', x: .5, y: .28, scale: .53, rot: -2 },
          { itemId: 'cny-badge-fu-up', x: .78, y: .79, scale: .24 } ] },
        { id: 'c-goat', name: '丁未小羊', layers: [
          { itemId: 'cny-frame-minimal-gold' },
          { itemId: 'cny-hat-goat-ears', x: .5, y: .22, scale: .46 },
          { itemId: 'cny-goat-2027', x: .77, y: .77, scale: .29 } ] },
        { id: 'c-papercut', name: '窗花新岁', layers: [
          { itemId: 'cny-frame-papercut' },
          { itemId: 'cny-hat-mini-lion', x: .36, y: .24, scale: .3 },
          { itemId: 'cny-hongbao', x: .78, y: .77, scale: .24 } ] },
        { id: 'c-lantern', name: '宫灯祈福', layers: [
          { itemId: 'cny-frame-lantern-ring' },
          { itemId: 'cny-lantern', x: .22, y: .24, scale: .24 },
          { itemId: 'cny-badge-safe', x: .78, y: .79, scale: .23 } ] }
      ],
      items: [
        { id: 'cny-hat-mini-lion', cat: 'hats', src: BASE + '/stickers/cny-hat-mini-lion.webp', name: '迷你醒狮帽', x: .36, y: .24, scale: .3 },
        { id: 'cny-hat-goat-ears', cat: 'hats', src: BASE + '/stickers/cny-hat-goat-ears.webp', name: '萌羊卷角', x: .5, y: .22, scale: .46 },
        { id: 'cny-lion-hat', cat: 'hats', src: BASE + '/stickers/cny-lion-hat.webp', name: '毛绒醒狮帽', x: .5, y: .28, scale: .53 },
        { id: 'cny-goat-2027', cat: 'hats', src: BASE + '/stickers/cny-goat-2027.webp', name: '2027 小羊', x: .77, y: .77, scale: .29 },
        { id: 'cny-frame-cloud-gold', cat: 'frames', src: BASE + '/frames/cny-frame-cloud-gold.svg', name: '红金祥云', isFrame: true },
        { id: 'cny-frame-papercut', cat: 'frames', src: BASE + '/frames/cny-frame-papercut.svg', name: '传统窗花', isFrame: true },
        { id: 'cny-frame-minimal-gold', cat: 'frames', src: BASE + '/frames/cny-frame-minimal-gold.svg', name: '极简鎏金', isFrame: true },
        { id: 'cny-frame-plum', cat: 'frames', src: BASE + '/frames/cny-frame-plum.svg', name: '国风红梅', isFrame: true },
        { id: 'cny-frame-lantern-ring', cat: 'frames', src: BASE + '/frames/cny-frame-lantern-ring.svg', name: '宫灯珠框', isFrame: true },
        { id: 'cny-lantern', cat: 'badges', src: BASE + '/stickers/cny-lantern.webp', name: '红宫灯', x: .22, y: .24, scale: .24 },
        { id: 'cny-hongbao', cat: 'badges', src: BASE + '/stickers/cny-hongbao.webp', name: '烫金红包', x: .78, y: .77, scale: .24 },
        { id: 'cny-knot', cat: 'badges', src: BASE + '/stickers/cny-knot.webp', name: '中国结', x: .22, y: .26, scale: .24 },
        { id: 'cny-yuanbao', cat: 'badges', src: BASE + '/stickers/cny-yuanbao.webp', name: '元宝福袋', x: .78, y: .78, scale: .25 },
        { id: 'cny-badge-fu-up', cat: 'badges', src: BASE + '/badges/cny-badge-fu-up.svg', name: '正福', x: .78, y: .79, scale: .24 },
        { id: 'cny-badge-fu-down', cat: 'badges', src: BASE + '/badges/cny-badge-fu-down.svg', name: '倒福', x: .78, y: .79, scale: .24 },
        { id: 'cny-badge-2027-goat', cat: 'badges', src: BASE + '/badges/cny-badge-2027-goat.svg', name: '丁未羊印', x: .78, y: .78, scale: .23 },
        { id: 'cny-badge-rich', cat: 'badges', src: BASE + '/badges/cny-badge-rich.svg', name: '暴富印', x: .78, y: .78, scale: .23 },
        { id: 'cny-badge-fortune', cat: 'badges', src: BASE + '/badges/cny-badge-fortune.svg', name: '招财印', x: .78, y: .78, scale: .23 },
        { id: 'cny-badge-safe', cat: 'badges', src: BASE + '/badges/cny-badge-safe.svg', name: '平安喜乐', x: .78, y: .78, scale: .23 },
        { id: 'cny-badge-happy', cat: 'badges', src: BASE + '/badges/cny-badge-happy.svg', name: '新春大吉', x: .78, y: .78, scale: .23 }
      ]
    }
  };

  const MODELS = [
    { id: 'portrait', src: BASE + '/models/portrait-youth.webp', name: '人像' }
  ];

  global.AVD_PACKS = PACKS;
  global.AVD_MODELS = MODELS;
})(window);
