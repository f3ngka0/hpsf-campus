(function () {
  "use strict";

  const ICONS = {
    play: '<path d="m8 5 11 7-11 7Z"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    album: '<rect x="3" y="5" width="18" height="14" rx="2.2"/><circle cx="9" cy="10" r="1.6"/><path d="m21 16-5.2-5.2a1.2 1.2 0 0 0-1.7 0L7 18"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M2 12h2.5M19.5 12H22M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>',
    dusk: '<path d="M12 10a4 4 0 0 0-4 4h8a4 4 0 0 0-4-4Z"/><path d="M3 18h18M5 14H3M21 14h-2M12 4v2M6.3 7.3l1.4 1.4M17.7 7.3l-1.4 1.4"/>',
    snow: '<path d="M12 2v20M4.9 6l14.2 12M19.1 6 4.9 18M9.5 4.2 12 6.5l2.5-2.3M9.5 19.8 12 17.5l2.5 2.3M4.2 9.5 6.8 9.2 5.9 6.7M19.8 14.5l-2.6.3.9 2.5M19.8 9.5l-2.6-.3.9-2.5M4.2 14.5l2.6.3-.9 2.5"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m16 8-2.4 5.6L8 16l2.4-5.6Z"/>',
    camera: '<path d="M4 8h3.2l1.6-2.5h6.4L16.8 8H20a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 20 20H4a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 4 8Z"/><circle cx="12" cy="13.5" r="3.4"/>',
    pin: '<path d="M12 21s6.5-5.6 6.5-11a6.5 6.5 0 1 0-13 0c0 5.4 6.5 11 6.5 11Z"/><circle cx="12" cy="10" r="2.2"/>',
    pinOff: '<path d="M12 21s6.5-5.6 6.5-11a6.5 6.5 0 0 0-9.6-5.7M5.7 8.4A6.5 6.5 0 0 0 5.5 10c0 5.4 6.5 11 6.5 11"/><path d="m3 3 18 18"/>',
    expand: '<path d="M8 3H3v5M16 3h5v5M3 16v5h5M21 16v5h-5"/>',
    shrink: '<path d="M3 8h5V3M21 8h-5V3M8 21v-5H3M16 21v-5h5"/>',
    close: '<path d="m6 6 12 12M6 18 18 6"/>',
    prev: '<path d="m15 6-6 6 6 6"/>',
    next: '<path d="m9 6 6 6-6 6"/>',
    mapExpand: '<path d="M15 4h5v5M9 20H4v-5M20 4l-6 6M4 20l6-6"/>',
    download: '<path d="M12 4v11m0 0-4-4m4 4 4-4M4 19h16"/>',
    check: '<path d="m5 12.5 4.2 4.2L19 7"/>',
    walk: '<circle cx="13.5" cy="4.5" r="2"/><path d="M9.5 21.5 11.5 15l3 2.5 1 4M7 13.5l2.2-4.5 4.3-.8 2.3 4.3 3.2.8M12 8.5l-1.3 6.5-4.7 3.5"/>',
    bolt: '<path d="M13 2 4.5 13H11l-1 9 8.5-11H12Z"/>',
    chevUp: '<path d="m6 14 6-6 6 6"/>',
    chevDoubleUp: '<path d="m6 17 6-6 6 6M6 11l6-6 6 6"/>',
    chevDown: '<path d="m6 10 6 6 6-6"/>',
    chevLeft: '<path d="m14 6-6 6 6 6"/>',
    chevRight: '<path d="m10 6 6 6-6 6"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.08a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/>',
  };

  const icon = (name, cls = "") =>
    `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.pin}</svg>`;

  // Warm nostalgic copy for the 12 campus spots (replaces engineering/CAD notes in the showcase UI)
  const MEMORY_COPY = {
    gate: {
      eyebrow: "校园入口 · 归来之处",
      title: "东校门",
      lead: "穿过高高的连楼拱门与摇曳的棕榈影，一切关于合师的记忆都从这里重新开始。",
      story: "石材双塔静静立在东侧大路旁，早读前急匆匆的脚步、傍晚结伴外出散步的笑声，还有离校那天回头望见的最后一眼，都留在这道门廊之下。",
    },
    library: {
      eyebrow: "人文地标 · 湖畔书香",
      title: "中山图书馆",
      lead: "踏过东坡湖上的曲桥，白墙绿窗之间藏着整个校园最安静的午后。",
      story: "湖风穿过拱廊，翻书声混着窗外的树叶沙沙作响。无论是备考时占下的靠窗座位，还是雨天听着湖面涟漪发呆的片刻，这里总让人心安。",
    },
    dongpo: {
      eyebrow: "人文地标 · 古树临水",
      title: "东坡亭",
      lead: "灰瓦飞檐映在碧水之上，古榕与南洋杉在亭旁守候了一届又一届学生。",
      story: "清晨常有朗朗读书声从亭边飘过，黄昏时分夕阳把湖面染成暖金色，三两好友坐在石凳上聊梦想与未来，时光在这里走得很慢。",
    },
    well: {
      eyebrow: "人文地标 · 岁月底色",
      title: "东坡井",
      lead: "藏在树荫与球场一隅的古老水井，默默记着合浦师范绵长百年的文脉。",
      story: "路过羽毛球场与排球场时总能瞥见它清幽的身影。喧闹的球声与安静的井台隔着几步树影，一动一静，都是母校独有的味道。",
    },
    "teaching-2": {
      eyebrow: "教学空间 · 长廊书声",
      title: "第二教学楼",
      lead: "长长的外廊连着一间间明亮的教室，下课铃一响，整条走廊便热闹起来。",
      story: "伏在走廊栏杆上看庭院里的绿树、听着雨点打在入口雨棚上的声音，粉笔灰落在讲台的光束里，成了青春里最平常却最难忘的日常。",
    },
    office: {
      eyebrow: "教学空间 · 中心庭院",
      title: "办公楼",
      lead: "守在校园中轴线上的方正楼宇，门前舒展的草坪把教学区和生活区温柔相连。",
      story: "每次路过这里，总能看见阳光斜斜铺在马赛克外墙和绿草地上，安静、端庄，像校园里永远稳重的坐标。",
    },
    gym: {
      eyebrow: "运动空间 · 挥洒青春",
      title: "体育馆",
      lead: "从体育馆门前望向红色跑道与篮球场，耳边仿佛又响起放学后的欢呼声。",
      story: "运动会上的呐喊、晚自习前酣畅淋漓的球赛、傍晚绕着跑道一圈又一圈的慢跑与闲谈，每一阵微风里都吹着少年的热烈。",
    },
    comprehensive: {
      eyebrow: "教学空间 · 南院时光",
      title: "综合楼",
      lead: "舒展的圆弧门廊迎着南院阳光，底层柱廊下藏着清凉的微风与并肩的脚印。",
      story: "沿着柱廊穿行而过，旁边就是通往宿舍区的小路。课后的闲聊、社团排练的片段，还有毕业合影时的灿烂笑容，都定格在这片庭院前。",
    },
    training: {
      eyebrow: "教学空间 · 湛蓝幕墙",
      title: "实训楼",
      lead: "暖色瓷砖配着通透的蓝玻璃幕墙，晴天时整面玻璃都映着天上的流云。",
      story: "在琴房、画室与实训教室里一遍遍打磨师范生技能的日子，既紧张又充实，抬头望向窗外的蓝天与树冠，总觉得前路明亮。",
    },
    art: {
      eyebrow: "教学空间 · 艺韵青绿",
      title: "艺术楼",
      lead: "青绿色楼翼围出一片清雅内院，隐约飘出的琴声与歌声总让人不自觉放慢脚步。",
      story: "红瓦低翼、静谧内院与洒落楼梯间的午后光影，这里是校园里最具诗意的一角，藏着画纸上的色彩与舞台前的彩排时光。",
    },
    "teaching-1": {
      eyebrow: "教学空间 · 蓝线长廊",
      title: "第一教学楼",
      lead: "素雅的楼身缠着一抹清爽的蓝色腰线，长廊尽头连着记忆里最熟悉的教室。",
      story: "早读时的晨光斜照进走廊，晚自习后灯火一排排亮起，无数张课桌与黑板见证了大家从青涩走向成熟的模样。",
    },
    stage: {
      eyebrow: "运动空间 · 星光舞台",
      title: "露天舞台",
      lead: "面向广阔操场的开敞舞台，夜幕降临时灯光亮起，整片操场都是观众席。",
      story: "迎新晚会、文艺汇演、毕业歌会……台上闪耀的灯光与台下晃动的荧光，让一个个夏夜闪闪发亮，怎么也忘不掉。",
    },
  };

  const ALBUM_CHAPTERS = [
    { id: "all", label: "全部" },
    { id: "campus", label: "校门与校园" },
    { id: "lake", label: "东坡湖畔" },
    { id: "teaching", label: "教学与艺韵" },
    { id: "sports", label: "操场与青春" },
    { id: "life", label: "宿舍与烟火" },
  ];

  const app = document.querySelector("#app");
  app.innerHTML = `
    <main class="stage" id="stage" aria-label="合浦师范三维校园">
      <div id="scene"></div>

      <!-- Open-World Circular Radar Minimap + Weather & Settings Orb Buttons (Top-Left) -->
      <aside class="radar-shell" id="radar-shell" aria-label="校园雷达小地图与快捷控制">
        <div class="radar-cluster">
          <div class="radar-ring">
            <svg id="radar-svg" viewBox="-270 -215 465 425" role="img" aria-label="校园实时雷达，点击地标可飞往对应位置"></svg>
            <div class="radar-vignette" aria-hidden="true"></div>
            <button id="radar-north" class="radar-north" title="一键回正北 (上北下南)" aria-label="回正北">N</button>
            <button id="radar-expand" class="radar-expand" title="展开校园总览图 (M)" aria-label="展开校园总览图">${icon("mapExpand")}</button>
          </div>
          <div class="radar-orbs" role="group" aria-label="视角、光影与设置">
            <button class="orb-btn" id="btn-walk" title="进入走路模式（地面第一人称漫步）" aria-label="切换走路模式" aria-pressed="false">
              <span class="orb-ic">${icon("walk")}</span>
            </button>
            <button class="orb-btn active" id="btn-time" title="切换季节与光影（暴雪圣诞 / 午后晴空 / 暮色黄昏）" aria-label="切换光影天气">
              <span class="orb-ic">${icon("snow")}</span>
            </button>
            <button class="orb-btn" id="btn-settings" title="设置与更多功能" aria-label="打开设置" aria-expanded="false" aria-controls="settings-pop">
              <span class="orb-ic">${icon("settings")}</span>
            </button>
          </div>
        </div>
        <div class="radar-tip" id="radar-tip" aria-live="polite"></div>

        <!-- Lightweight Settings Popover -->
        <div class="settings-pop" id="settings-pop" hidden role="menu" aria-label="校园漫游设置">
          <div class="pop-theme-row" role="group" aria-label="季节与天色主题">
            <button class="pop-theme-btn active" data-theme-pick="christmas" type="button">${icon("snow")}<span>暴雪圣诞</span></button>
            <button class="pop-theme-btn" data-theme-pick="day" type="button">${icon("sun")}<span>午后晴空</span></button>
            <button class="pop-theme-btn" data-theme-pick="dusk" type="button">${icon("dusk")}<span>暮色黄昏</span></button>
          </div>
          <div class="pop-sep" aria-hidden="true"></div>
          <label class="pop-switch" role="menuitemcheckbox" aria-checked="false">
            <span class="pop-item-left">${icon("walk")}<span>走路模式</span></span>
            <input type="checkbox" id="toggle-walk" />
            <span class="pop-track" aria-hidden="true"><i></i></span>
          </label>
          <label class="pop-switch" role="menuitemcheckbox" aria-checked="true">
            <span class="pop-item-left">${icon("pin")}<span>3D 建筑地标</span></span>
            <input type="checkbox" id="toggle-labels" checked />
            <span class="pop-track" aria-hidden="true"><i></i></span>
          </label>
          <div class="pop-sep" aria-hidden="true"></div>
          <button class="pop-item" id="btn-album" role="menuitem">
            <span class="pop-item-left">${icon("album")}<span>时光相册</span></span>
            <span class="pop-meta" id="pop-album-count">601 张</span>
          </button>
          <button class="pop-item" id="btn-tour" role="menuitem">
            <span class="pop-item-left"><span class="tour-ic">${icon("play")}</span><span id="tour-lbl">自动漫游</span></span>
            <span class="pop-meta">12 景</span>
          </button>
          <button class="pop-item" id="btn-overview" role="menuitem">
            <span class="pop-item-left">${icon("compass")}<span>回到全景</span></span>
          </button>
          <button class="pop-item" id="btn-photo" role="menuitem">
            <span class="pop-item-left">${icon("camera")}<span>留影明信片</span></span>
          </button>
          <button class="pop-item" id="btn-fullscreen" role="menuitem">
            <span class="pop-item-left"><span class="fs-ic">${icon("expand")}</span><span id="fs-lbl">全屏浏览</span></span>
          </button>
          <div class="pop-hint">WASD 飞行/漫步 · Shift 加速 · 空格/Q 升降 · 拖动转视角</div>
        </div>
      </aside>

      <!-- Right-Side Editorial Memory Card (Hidden on load, slides in on spot selection) -->
      <section class="memory-card" id="memory-card" hidden aria-label="校园记忆卡片">
        <div class="memory-sheet-bar" aria-hidden="true"><span></span></div>
        <button class="memory-close" id="memory-close" aria-label="收起记忆卡片">${icon("close")}</button>
        <div class="memory-hero" id="memory-hero" role="button" tabindex="0" aria-label="查看大图">
          <img id="memory-photo" alt="校园实景照片" />
          <span class="memory-photo-badge" id="memory-photo-count">实景照片</span>
        </div>
        <div class="memory-body">
          <span class="memory-eyebrow" id="memory-eyebrow"></span>
          <h2 id="memory-title"></h2>
          <p class="memory-lead" id="memory-lead"></p>
          <p class="memory-story" id="memory-story"></p>
          <div class="memory-thumbs" id="memory-thumbs" aria-label="该地点实景缩略图"></div>
        </div>
        <footer class="memory-nav">
          <button id="memory-prev" aria-label="上一站">${icon("prev")}<span>上一站</span></button>
          <span class="memory-index" id="memory-index">01 / 12</span>
          <button id="memory-next" aria-label="下一站"><span>下一站</span>${icon("next")}</button>
        </footer>
      </section>

      <!-- Mobile Drone-Style Dual Virtual Joysticks + Altitude Throttle -->
      <div class="drone-sticks" id="drone-sticks" aria-label="无人机飞控摇杆">
        <div class="stick-wrap left" id="stick-move" role="application" aria-label="左摇杆：定高前后左右飞行">
          <div class="stick-base">
            <span class="stick-dir n"></span>
            <span class="stick-dir s"></span>
            <span class="stick-dir w"></span>
            <span class="stick-dir e"></span>
            <div class="stick-knob" id="knob-move"></div>
          </div>
          <span class="stick-caption">飞行</span>
        </div>

        <div class="drone-alt-ctrl" id="drone-alt-ctrl" role="group" aria-label="无人机高度升降">
          <button class="alt-btn" id="btn-alt-up" aria-label="长按爬升">▲</button>
          <span class="alt-readout" id="drone-alt">195m</span>
          <button class="alt-btn" id="btn-alt-down" aria-label="长按下降">▼</button>
        </div>

        <div class="stick-wrap right" id="stick-look" role="application" aria-label="右摇杆：原地转向与云台俯仰">
          <div class="stick-base">
            <span class="stick-arc"></span>
            <div class="stick-knob" id="knob-look"></div>
          </div>
          <span class="stick-caption">机头 · 云台</span>
        </div>
      </div>

      <!-- Mobile Minecraft-Style Cross D-Pad for Walk Mode (Bottom-Left; double-tap Forward to Sprint!) -->
      <div class="walk-pad" id="walk-pad" role="application" aria-label="步行方向键，双击前进键加速">
        <div class="wp-grid" id="wp-grid">
          <div class="wp-key fwd" id="wp-fwd" aria-label="前进（双击加速）">
            <span class="wp-ic normal">${icon("chevUp")}</span>
            <span class="wp-ic sprint">${icon("chevDoubleUp")}</span>
          </div>
          <div class="wp-key left" id="wp-left" aria-label="向左">${icon("chevLeft")}</div>
          <div class="wp-core" id="wp-core" aria-hidden="true">${icon("bolt")}</div>
          <div class="wp-key right" id="wp-right" aria-label="向右">${icon("chevRight")}</div>
          <div class="wp-key back" id="wp-back" aria-label="后退">${icon("chevDown")}</div>
        </div>
      </div>

      <!-- Open-World Radar Scan & Blueprint Loader -->
      <div class="loader" id="loader" aria-live="polite">
        <div class="loader-sonar-layer" id="loader-sonar" aria-hidden="true"></div>
        <div class="loader-core">
          <div class="loader-radar" id="loader-radar">
            <svg class="loader-gauge" viewBox="0 0 260 260" aria-hidden="true">
              <circle class="gauge-track" cx="130" cy="130" r="122" />
              <circle class="gauge-arc" id="loader-arc" cx="130" cy="130" r="122" />
            </svg>
            <div class="loader-disc">
              <svg id="loader-map" viewBox="-270 -215 465 425" aria-hidden="true">
                <defs>
                  <linearGradient id="sweep-grad" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stop-color="#2e624b" stop-opacity="0" />
                    <stop offset="68%" stop-color="#2e624b" stop-opacity="0.16" />
                    <stop offset="100%" stop-color="#2e624b" stop-opacity="0.46" />
                  </linearGradient>
                </defs>
                <g class="lr-grid">
                  <circle cx="-38" cy="0" r="76" />
                  <circle cx="-38" cy="0" r="148" />
                  <circle cx="-38" cy="0" r="218" />
                  <line x1="-265" y1="0" x2="190" y2="0" />
                  <line x1="-38" y1="-215" x2="-38" y2="210" />
                </g>
                <g id="lr-terrain" class="lr-layer"></g>
                <g id="lr-roads" class="lr-layer"></g>
                <g id="lr-buildings" class="lr-layer"></g>
                <g id="lr-spots" class="lr-layer"></g>
                <g id="loader-sweep" transform="translate(-38 0) rotate(0)">
                  <path d="M 0 0 L 0 -235 A 235 235 0 0 1 182 -148 Z" fill="url(#sweep-grad)" />
                  <line x1="0" y1="0" x2="182" y2="-148" class="sweep-ray" />
                </g>
                <circle cx="-38" cy="0" r="4.5" class="lr-origin" />
              </svg>
              <div class="loader-vignette" aria-hidden="true"></div>
            </div>
            <span class="loader-north" aria-hidden="true">N</span>
            <div class="loader-ping" id="loader-ping" aria-hidden="true"></div>
          </div>

          <div class="loader-telemetry" id="loader-telemetry">
            <div class="loader-pct">
              <span id="loader-num">0</span><small>%</small>
            </div>
            <div class="loader-stages" role="group" aria-label="加载阶段进度">
              <div class="lstage active" id="st-download">
                <span class="lstage-dot"></span>
                <span class="lstage-name">下载</span>
                <strong class="lstage-val" id="val-download">0%</strong>
              </div>
              <div class="lstage" id="st-decompress">
                <span class="lstage-dot"></span>
                <span class="lstage-name">解压</span>
                <strong class="lstage-val" id="val-decompress">0%</strong>
              </div>
              <div class="lstage" id="st-build">
                <span class="lstage-dot"></span>
                <span class="lstage-name">构建</span>
                <strong class="lstage-val" id="val-build">0%</strong>
              </div>
            </div>
            <div class="loader-stats" id="loader-stats">
              <span>建筑 <b id="cnt-b">0</b>/<i id="tot-b">--</i></span>
              <span>树木 <b id="cnt-t">0</b>/<i id="tot-t">--</i></span>
              <span>地标 <b id="cnt-s">0</b>/<i id="tot-s">--</i></span>
            </div>
            <p class="loader-err" id="load-error" hidden></p>
          </div>
        </div>
      </div>
    </main>

    <!-- Full-Screen Campus Overview Map Overlay -->
    <div class="overlay" id="map-modal" hidden role="dialog" aria-modal="true" aria-label="校园总览图">
      <div class="overlay-card map-card">
        <header class="overlay-head">
          <div>
            <span class="overlay-kicker">CAMPUS OVERVIEW</span>
            <h2>校园全景导览图</h2>
          </div>
          <button class="overlay-close" data-close="map-modal" aria-label="关闭地图">${icon("close")}</button>
        </header>
        <div class="full-map-wrap">
          <svg id="full-map-svg" viewBox="-295 -235 495 470" role="img" aria-label="点击任意地标飞往该处"></svg>
        </div>
        <div class="map-spot-chips" id="map-spot-chips"></div>
      </div>
    </div>

    <!-- Full-Screen Nostalgic Time Album Overlay (All 622 Real Campus Photos) -->
    <div class="overlay" id="album-modal" hidden role="dialog" aria-modal="true" aria-label="校园时光相册">
      <div class="overlay-card album-card">
        <header class="overlay-head">
          <div>
            <span class="overlay-kicker" id="album-kicker">CAMPUS MEMORIES · 622 张校园实景</span>
            <h2>校园时光相册</h2>
          </div>
          <button class="overlay-close" data-close="album-modal" aria-label="关闭相册">${icon("close")}</button>
        </header>
        <div class="album-tabs" id="album-chapters" role="tablist" aria-label="相册章节"></div>
        <div class="album-subtabs" id="album-subtabs" aria-label="具体影集"></div>
        <div class="album-grid" id="album-grid"></div>
      </div>
    </div>

    <!-- Postcard Capture Overlay -->
    <div class="overlay" id="postcard-modal" hidden role="dialog" aria-modal="true" aria-label="校园明信片留影">
      <div class="overlay-card postcard-card">
        <header class="overlay-head">
          <div>
            <span class="overlay-kicker">CAMPUS POSTCARD</span>
            <h2>把这一刻，留在合师。</h2>
          </div>
          <button class="overlay-close" data-close="postcard-modal" aria-label="关闭留影">${icon("close")}</button>
        </header>
        <div class="postcard-frame">
          <img id="postcard-img" alt="校园三维留影" />
          <div class="postcard-meta">
            <span id="postcard-caption">校园全景 · 午后晴空</span>
            <a id="postcard-save" class="primary-btn" download="合师漫游明信片.png">${icon("download")}<span>保存明信片</span></a>
          </div>
        </div>
      </div>
    </div>

    <!-- Full-Screen Immersive Photo Lightbox -->
    <div class="lightbox" id="lightbox" hidden role="dialog" aria-modal="true" aria-label="实景照片大图预览">
      <button class="lb-close" id="lb-close" aria-label="关闭预览">${icon("close")}</button>
      <button class="lb-nav prev" id="lb-prev" aria-label="上一张">${icon("prev")}</button>
      <figure class="lb-stage">
        <img id="lb-img" alt="校园实景大图" />
        <figcaption id="lb-caption"></figcaption>
      </figure>
      <button class="lb-nav next" id="lb-next" aria-label="下一张">${icon("next")}</button>
    </div>

    <!-- Subtle Floating Toast -->
    <div class="toast" id="toast" role="status" aria-live="polite"></div>
  `;

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];

  let world = null;
  let data = null;
  let assetUrl = (p) => p;
  let currentSpot = null;
  const _urlTheme = new URLSearchParams(location.search).get("theme");
  let currentTheme = ["day", "dusk", "christmas"].includes(_urlTheme) ? _urlTheme : "christmas";
  let isWalkMode = false;
  let labelsVisible = true;
  let tourTimer = null;
  let tourIndex = 0;
  let toastTimer = 0;
  let albums = [];
  let activeChapter = "all";
  let activeAlbumId = "";
  let lbPhotos = [];
  let lbIndex = 0;
  let lbTitle = "";
  let hintDismissed = false;

  // Persist lightweight user preference for labels only
  try {
    const saved = JSON.parse(localStorage.getItem("hepu-showcase-prefs") || "{}");
    if (saved.labels === false) labelsVisible = false;
  } catch (_) {}

  function savePrefs() {
    try {
      localStorage.setItem("hepu-showcase-prefs", JSON.stringify({ labels: labelsVisible }));
    } catch (_) {}
  }

  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("visible"), 3000);
  }

  function dismissKeyHint() {
    if (hintDismissed) return;
    hintDismissed = true;
    const el = $("#key-hint");
    if (el) el.classList.add("hidden");
  }

  // ---------- Interactive Radar Scan Blueprint Loader Controller ----------
  const loaderState = {
    running: true,
    rafId: 0,
    sweepDeg: 0,
    targetOverall: 0.02,
    displayOverall: 0,
    stages: {
      download: { pct: 0, loaded: 0, total: 0 },
      decompress: { pct: 0, restored: 0, total: 0 },
      build: { pct: 0 },
    },
    blueprintReady: false,
    buildingEls: [],
    spotItems: [],
    totalBuildings: 0,
    totalTrees: 0,
    totalSpots: 0,
    litBuildings: 0,
    litSpots: 0,
    pingTimer: 0,
    lastSweepPingIdx: -1,
  };

  function spawnSonarWave(clientX, clientY, accent = false) {
    const layer = $("#loader-sonar");
    if (!layer) return;
    const wave = document.createElement("span");
    wave.className = accent ? "sonar-wave hit" : "sonar-wave";
    wave.style.left = `${clientX}px`;
    wave.style.top = `${clientY}px`;
    layer.append(wave);
    setTimeout(() => wave.remove(), 820);
  }

  function flashRadarPing(name, spotEl) {
    const pingEl = $("#loader-ping");
    if (pingEl && name) {
      pingEl.textContent = name;
      pingEl.classList.add("show");
      clearTimeout(loaderState.pingTimer);
      loaderState.pingTimer = setTimeout(() => pingEl.classList.remove("show"), 1150);
    }
    if (spotEl) {
      spotEl.classList.remove("pinged");
      void spotEl.offsetWidth;
      spotEl.classList.add("pinged");
    }
  }

  function populateLoaderBlueprint(d) {
    if (loaderState.blueprintReady || !d) return;
    loaderState.blueprintReady = true;
    const pts = (arr) => arr.map((p) => p.join(",")).join(" ");
    const tr = d.track;

    const terrainHtml =
      `<polygon class="lr-ground" points="${pts(d.boundary)}"/>` +
      (d.greenAreas || []).map((g) => `<polygon class="lr-green" points="${pts(g)}"/>`).join("") +
      (d.waterBodies || [])
        .map(
          (w) =>
            `<path class="lr-water" d="${[w.polygon, ...(w.holes || [])]
              .map((ring) => "M" + ring.map((p) => p.join(",")).join("L") + "Z")
              .join("")}" fill-rule="evenodd"/>`
        )
        .join("");

    const roadsHtml =
      (d.roads || [])
        .map(
          (r) =>
            `<polyline class="${r.kind === "street" ? "lr-street" : "lr-road"}" points="${pts(r.points)}" fill="none" stroke-width="${r.width}" stroke-linejoin="round" stroke-linecap="round"/>`
        )
        .join("") +
      (tr
        ? `<rect class="lr-track" x="${tr.position[0] - tr.length / 2}" y="${tr.position[1] - tr.width / 2}" width="${tr.length}" height="${tr.width}" rx="${tr.width / 2}"/>
           <rect class="lr-field" x="${tr.position[0] - tr.length / 2 + 10.5}" y="${tr.position[1] - tr.width / 2 + 10.5}" width="${tr.length - 21}" height="${tr.width - 21}" rx="${tr.width / 2 - 10.5}"/>`
        : "");

    const bldHtml = (d.buildings || [])
      .map((b, idx) => {
        const polys = (b.footprints || []).map((fp) => `<polygon points="${pts(fp)}"/>`).join("");
        return `<g class="lr-bld" data-bidx="${idx}">${polys}</g>`;
      })
      .join("");

    const spotHtml = (d.spots || [])
      .map(
        (s, idx) =>
          `<g class="lr-spot" data-sidx="${idx}" transform="translate(${s.position[0]} ${s.position[1]})">
            <circle class="lr-spot-ring" r="14"/>
            <circle class="lr-spot-dot" r="5.5"/>
          </g>`
      )
      .join("");

    $("#lr-terrain").innerHTML = terrainHtml;
    $("#lr-roads").innerHTML = roadsHtml;
    $("#lr-buildings").innerHTML = bldHtml;
    $("#lr-spots").innerHTML = spotHtml;

    loaderState.buildingEls = $$("#lr-buildings .lr-bld");
    loaderState.totalBuildings = (d.buildings || []).length;
    loaderState.totalTrees = (d.plants || []).length;
    loaderState.totalSpots = (d.spots || []).length;
    $("#tot-b").textContent = loaderState.totalBuildings;
    $("#tot-t").textContent = loaderState.totalTrees;
    $("#tot-s").textContent = loaderState.totalSpots;

    // Precompute polar angle (0..360 deg clockwise from North -Y) for each landmark relative to radar center (-38, 0)
    loaderState.spotItems = (d.spots || []).map((s, idx) => {
      const dx = s.position[0] - -38;
      const dy = s.position[1] - 0;
      const deg = ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360;
      return {
        name: s.name,
        x: s.position[0],
        y: s.position[1],
        deg,
        el: $(`#lr-spots .lr-spot[data-sidx="${idx}"]`),
        lastPingAt: 0,
      };
    });
  }

  function updateStagePill(id, pct, extraText) {
    const el = $(`#st-${id}`);
    const valEl = $(`#val-${id}`);
    if (!el || !valEl) return;
    const p = Math.max(0, Math.min(1, pct || 0));
    const isDone = p >= 0.999;
    const isActive = !isDone && p > 0;
    el.classList.toggle("done", isDone);
    el.classList.toggle("active", isActive);
    if (isDone) {
      valEl.innerHTML = `${icon("check", "ic-chk")}100%`;
    } else if (extraText) {
      valEl.textContent = extraText;
    } else {
      valEl.textContent = `${Math.round(p * 100)}%`;
    }
  }

  function setProgress(_msg, ratio, _step, _detail, meta) {
    const st = loaderState.stages;
    if (meta && meta.stage) {
      if (meta.stage === "download") {
        st.download.pct = Math.max(st.download.pct, meta.pct || 0);
        if (meta.loaded) st.download.loaded = meta.loaded;
        if (meta.total) st.download.total = meta.total;
      } else if (meta.stage === "decompress") {
        st.download.pct = 1;
        st.decompress.pct = Math.max(st.decompress.pct, meta.pct || 0);
        if (meta.restored) st.decompress.restored = meta.restored;
        if (meta.total) st.decompress.total = meta.total;
      } else if (meta.stage === "build") {
        st.download.pct = 1;
        st.decompress.pct = 1;
        st.build.pct = Math.max(st.build.pct, meta.pct || 0);
      }
      // Weighted real overall progress: Download 48% + Decompress 24% + Build 28%
      const combined = st.download.pct * 0.48 + st.decompress.pct * 0.24 + st.build.pct * 0.28;
      loaderState.targetOverall = Math.max(loaderState.targetOverall, Math.min(1, combined));
    } else if (Number.isFinite(ratio)) {
      const clamped = Math.max(0, Math.min(1, ratio));
      loaderState.targetOverall = Math.max(loaderState.targetOverall, clamped);
      if (clamped < 0.14) {
        st.download.pct = Math.max(st.download.pct, clamped * 0.9);
      } else if (clamped >= 0.99) {
        st.download.pct = 1;
        st.decompress.pct = 1;
        st.build.pct = 1;
      }
    }

    const dlExtra =
      st.download.pct > 0 && st.download.pct < 0.999 && st.download.total > 0 && st.download.loaded > 0
        ? `${Math.round(st.download.pct * 100)}% · ${(st.download.loaded / 1048576).toFixed(1)}M`
        : "";
    updateStagePill("download", st.download.pct, dlExtra);
    updateStagePill("decompress", st.decompress.pct);
    updateStagePill("build", st.build.pct);
  }

  function startLoaderLoop() {
    const loaderEl = $("#loader");
    if (!loaderEl) return;

    // Interactive click/tap anywhere on loader -> sonar ripple + landmark ping if tapping near a lit spot
    loaderEl.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) return;
      let hitSpot = null;
      const mapSvg = $("#loader-map");
      if (mapSvg && loaderState.spotItems.length) {
        const rect = mapSvg.getBoundingClientRect();
        if (e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom) {
          const sx = -270 + ((e.clientX - rect.left) / rect.width) * 465;
          const sy = -215 + ((e.clientY - rect.top) / rect.height) * 425;
          let bestDist = 42;
          for (let i = 0; i < loaderState.litSpots; i++) {
            const sp = loaderState.spotItems[i];
            const d = Math.hypot(sp.x - sx, sp.y - sy);
            if (d < bestDist) {
              bestDist = d;
              hitSpot = sp;
            }
          }
        }
      }
      spawnSonarWave(e.clientX, e.clientY, !!hitSpot);
      if (hitSpot) flashRadarPing(hitSpot.name, hitSpot.el);
    });

    const arcEl = $("#loader-arc");
    const sweepEl = $("#loader-sweep");
    const numEl = $("#loader-num");
    const terrainEl = $("#lr-terrain");
    const roadsEl = $("#lr-roads");
    const circum = 2 * Math.PI * 122;
    if (arcEl) {
      arcEl.style.strokeDasharray = `${circum.toFixed(1)}`;
      arcEl.style.strokeDashoffset = `${circum.toFixed(1)}`;
    }

    let lastTs = performance.now();
    const tick = (now) => {
      if (!loaderState.running) return;
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      // Smoothly rotate radar sweep ray (~105 deg/sec)
      loaderState.sweepDeg = (loaderState.sweepDeg + dt * 105) % 360;
      const leadDeg = (loaderState.sweepDeg + 51) % 360;
      if (sweepEl) sweepEl.setAttribute("transform", `translate(-38 0) rotate(${loaderState.sweepDeg.toFixed(1)})`);

      // Smoothly ease displayed overall progress toward real target
      const diff = loaderState.targetOverall - loaderState.displayOverall;
      loaderState.displayOverall += diff * Math.min(1, dt * 11);
      if (Math.abs(diff) < 0.002) loaderState.displayOverall = loaderState.targetOverall;
      const p = Math.max(0, Math.min(1, loaderState.displayOverall));

      if (numEl) numEl.textContent = String(Math.round(p * 100));
      if (arcEl) arcEl.style.strokeDashoffset = `${(circum * (1 - p)).toFixed(1)}`;

      // Progressive campus blueprint illumination synced to real progress
      if (loaderState.blueprintReady) {
        if (terrainEl) terrainEl.style.opacity = String(Math.min(1, p / 0.32));
        if (roadsEl) roadsEl.style.opacity = String(Math.max(0, Math.min(1, (p - 0.22) / 0.36)));

        const bRatio = Math.max(0, Math.min(1, (p - 0.34) / 0.46));
        const targetB = Math.round(bRatio * loaderState.totalBuildings);
        if (targetB !== loaderState.litBuildings) {
          for (let i = loaderState.litBuildings; i < targetB; i++) {
            loaderState.buildingEls[i] && loaderState.buildingEls[i].classList.add("lit");
          }
          loaderState.litBuildings = targetB;
          $("#cnt-b").textContent = String(targetB);
        }

        const tRatio = Math.max(0, Math.min(1, (p - 0.55) / 0.42));
        $("#cnt-t").textContent = String(Math.round(tRatio * loaderState.totalTrees));

        const sRatio = Math.max(0, Math.min(1, (p - 0.64) / 0.34));
        const targetS = Math.round(sRatio * loaderState.totalSpots);
        if (targetS !== loaderState.litSpots) {
          for (let i = loaderState.litSpots; i < targetS; i++) {
            const sp = loaderState.spotItems[i];
            if (sp && sp.el) sp.el.classList.add("lit");
          }
          loaderState.litSpots = targetS;
          $("#cnt-s").textContent = String(targetS);
        }

        // Flash landmark micro-name when radar ray sweeps across a lit landmark
        for (let i = 0; i < loaderState.litSpots; i++) {
          const sp = loaderState.spotItems[i];
          const delta = Math.abs(((leadDeg - sp.deg + 540) % 360) - 180);
          if (delta < 7 && now - sp.lastPingAt > 2600) {
            sp.lastPingAt = now;
            flashRadarPing(sp.name, sp.el);
            break;
          }
        }
      }

      loaderState.rafId = requestAnimationFrame(tick);
    };
    loaderState.rafId = requestAnimationFrame(tick);
  }

  function finishLoaderTransition() {
    setProgress("", 1, 9, "", { stage: "build", pct: 1 });
    loaderState.targetOverall = 1;
    loaderState.displayOverall = 1;
    const numEl = $("#loader-num");
    if (numEl) numEl.textContent = "100";
    const arcEl = $("#loader-arc");
    if (arcEl) arcEl.style.strokeDashoffset = "0";
    if (loaderState.blueprintReady) {
      $("#lr-terrain").style.opacity = "1";
      $("#lr-roads").style.opacity = "1";
      loaderState.buildingEls.forEach((el) => el.classList.add("lit"));
      loaderState.spotItems.forEach((sp) => sp.el && sp.el.classList.add("lit"));
      $("#cnt-b").textContent = String(loaderState.totalBuildings);
      $("#cnt-t").textContent = String(loaderState.totalTrees);
      $("#cnt-s").textContent = String(loaderState.totalSpots);
    }

    const loaderEl = $("#loader");
    const bigRadar = $("#loader-radar");
    const targetRing = $("#radar-shell .radar-ring");
    setTimeout(() => {
      if (bigRadar && targetRing) {
        const from = bigRadar.getBoundingClientRect();
        const to = targetRing.getBoundingClientRect();
        if (from.width > 0 && to.width > 0) {
          const dx = to.left + to.width / 2 - (from.left + from.width / 2);
          const dy = to.top + to.height / 2 - (from.top + from.height / 2);
          const scale = to.width / from.width;
          bigRadar.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
        }
      }
      loaderEl.classList.add("loaded");
      setTimeout(() => {
        loaderState.running = false;
        cancelAnimationFrame(loaderState.rafId);
        loaderEl.hidden = true;
      }, 620);
    }, 200);
  }

  function getMemoryCopy(spot) {
    const custom = MEMORY_COPY[spot.id];
    if (custom) return custom;
    return {
      eyebrow: spot.category || "校园地标",
      title: spot.name,
      lead: spot.description || "",
      story: "",
    };
  }

  function syncBodyOverlayState() {
    const anyModal = !$("#map-modal").hidden || !$("#album-modal").hidden || !$("#postcard-modal").hidden || !$("#lightbox").hidden;
    const cardOpen = !$("#memory-card").hidden;
    document.body.classList.toggle("modal-open", anyModal);
    document.body.classList.toggle("card-open", cardOpen);
  }

  function setSettingsOpen(open) {
    const pop = $("#settings-pop");
    const btn = $("#btn-settings");
    if (!pop || !btn) return;
    if (open) {
      pop.hidden = false;
      btn.classList.add("active");
      btn.setAttribute("aria-expanded", "true");
      requestAnimationFrame(() => pop.classList.add("open"));
    } else {
      pop.classList.remove("open");
      pop.hidden = true;
      btn.classList.remove("active");
      btn.setAttribute("aria-expanded", "false");
    }
  }

  function openModal(id) {
    setSettingsOpen(false);
    stopTour(false);
    dismissKeyHint();
    const el = $(`#${id}`);
    if (!el) return;
    el.hidden = false;
    requestAnimationFrame(() => el.classList.add("open"));
    syncBodyOverlayState();
  }

  function closeModal(id) {
    const el = $(`#${id}`);
    if (!el || el.hidden) return;
    el.classList.remove("open");
    el.hidden = true;
    syncBodyOverlayState();
  }

  function closeAllModals() {
    ["map-modal", "album-modal", "postcard-modal"].forEach(closeModal);
    closeLightbox();
  }

  // ---------- Open-World Radar & Full Campus Map ----------
  function buildCampusSvgBase(d, includeLabels) {
    const pts = (arr) => arr.map((p) => p.join(",")).join(" ");
    const tr = d.track;
    const boundary = `<polygon class="map-ground" points="${pts(d.boundary)}"/>`;
    const greens = (d.greenAreas || []).map((g) => `<polygon class="map-green" points="${pts(g)}"/>`).join("");
    const waters = (d.waterBodies || [])
      .map(
        (w) =>
          `<path class="map-water" d="${[w.polygon, ...(w.holes || [])]
            .map((ring) => "M" + ring.map((p) => p.join(",")).join("L") + "Z")
            .join("")}" fill-rule="evenodd"/>`
      )
      .join("");
    const roads = (d.roads || [])
      .map(
        (r) =>
          `<polyline class="${r.kind === "street" ? "map-street" : "map-road"}" points="${pts(r.points)}" fill="none" stroke-width="${r.width}" stroke-linejoin="round" stroke-linecap="round"/>`
      )
      .join("");
    const track = tr
      ? `<rect class="map-track" x="${tr.position[0] - tr.length / 2}" y="${tr.position[1] - tr.width / 2}" width="${tr.length}" height="${tr.width}" rx="${tr.width / 2}"/>
         <rect class="map-field" x="${tr.position[0] - tr.length / 2 + 10.5}" y="${tr.position[1] - tr.width / 2 + 10.5}" width="${tr.length - 21}" height="${tr.width - 21}" rx="${tr.width / 2 - 10.5}"/>`
      : "";
    const buildings = (d.buildings || [])
      .flatMap((b) => (b.footprints || []).map((fp) => `<polygon class="map-building" points="${pts(fp)}"/>`))
      .join("");
    const lakeText = includeLabels
      ? `<text class="map-lake-lbl" x="-164" y="18" style="writing-mode:vertical-rl">东坡湖</text>`
      : "";
    return boundary + greens + waters + roads + track + buildings + lakeText;
  }

  function renderRadarAndFullMap() {
    const baseSmall = buildCampusSvgBase(data, false);
    const fovDef = `
      <defs>
        <radialGradient id="fov-grad" cx="50%" cy="100%" r="100%">
          <stop offset="0%" stop-color="var(--fov-color)" stop-opacity="0.62"/>
          <stop offset="72%" stop-color="var(--fov-color)" stop-opacity="0.16"/>
          <stop offset="100%" stop-color="var(--fov-color)" stop-opacity="0"/>
        </radialGradient>
      </defs>`;
    const radarSpots = data.spots
      .map(
        (s) =>
          `<g class="radar-spot" data-spot="${s.id}" data-name="${s.name}" tabindex="0" role="button" aria-label="飞往${s.name}" transform="translate(${s.position[0]} ${s.position[1]})">
            <circle class="spot-hit" r="17"/>
            <circle class="spot-pulse" r="12"/>
            <circle class="spot-core" r="6.5"/>
          </g>`
      )
      .join("");
    const fovMarker = `
      <g id="radar-fov" transform="translate(-40 0) rotate(0)">
        <path class="fov-cone" d="M 0 0 L -54 -96 A 110 110 0 0 1 54 -96 Z" fill="url(#fov-grad)"/>
        <circle class="fov-halo" r="11"/>
        <circle class="fov-dot" r="5.5"/>
      </g>`;
    $("#radar-svg").innerHTML = fovDef + baseSmall + fovMarker + radarSpots;

    // Full overview map (smart per-spot label offsets so all 12 names have generous breathing room)
    const labelOffset = {
      gym: { x: 15, y: 4, anchor: "start" },
      office: { x: 15, y: 4, anchor: "start" },
      "teaching-1": { x: -14, y: 4, anchor: "end" },
      "teaching-2": { x: -14, y: 4, anchor: "end" },
      well: { x: 0, y: 22, anchor: "middle" },
      comprehensive: { x: 0, y: 22, anchor: "middle" },
      dongpo: { x: 0, y: 22, anchor: "middle" },
    };
    const baseFull = buildCampusSvgBase(data, true);
    const fullSpots = data.spots
      .map((s) => {
        const lo = labelOffset[s.id] || { x: 0, y: -15, anchor: "middle" };
        return `<g class="full-spot" data-spot="${s.id}" tabindex="0" role="button" aria-label="前往${s.name}" transform="translate(${s.position[0]} ${s.position[1]})">
            <circle class="fspot-ring" r="14"/>
            <circle class="fspot-dot" r="6.5"/>
            <text class="fspot-name" x="${lo.x}" y="${lo.y}" text-anchor="${lo.anchor}">${s.name}</text>
          </g>`;
      })
      .join("");
    const fullFovDef = `
      <defs>
        <radialGradient id="full-fov-grad" cx="50%" cy="100%" r="100%">
          <stop offset="0%" stop-color="var(--fov-color)" stop-opacity="0.58"/>
          <stop offset="72%" stop-color="var(--fov-color)" stop-opacity="0.14"/>
          <stop offset="100%" stop-color="var(--fov-color)" stop-opacity="0"/>
        </radialGradient>
      </defs>`;
    const fullFov = `
      <g id="full-map-fov" transform="translate(-40 0) rotate(0)">
        <path class="fov-cone" d="M 0 0 L -46 -80 A 92 92 0 0 1 46 -80 Z" fill="url(#full-fov-grad)"/>
        <circle class="fov-dot" r="5"/>
      </g>`;
    $("#full-map-svg").innerHTML = fullFovDef + baseFull + fullFov + fullSpots;

    // Quick chips below full map
    $("#map-spot-chips").innerHTML = data.spots
      .map((s) => `<button class="map-chip" data-spot="${s.id}">${s.name}</button>`)
      .join("");

    // Bind radar interactions
    const tipEl = $("#radar-tip");
    $$("#radar-svg .radar-spot").forEach((el) => {
      el.addEventListener("pointerenter", () => {
        tipEl.textContent = el.dataset.name;
        tipEl.classList.add("show");
      });
      el.addEventListener("pointerleave", () => {
        tipEl.classList.remove("show");
      });
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        dismissKeyHint();
        stopTour(false);
        selectSpot(el.dataset.spot, true);
      });
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          el.click();
        }
      });
    });

    // Bind full map & chip clicks
    $$("#full-map-svg .full-spot, #map-spot-chips .map-chip").forEach((el) => {
      el.addEventListener("click", () => {
        closeModal("map-modal");
        stopTour(false);
        selectSpot(el.dataset.spot, true);
      });
    });
  }

  function updateRadarView(info) {
    if (!info) return;
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    const rx = Number.isFinite(info.radarX) ? info.radarX : info.targetX;
    const rz = Number.isFinite(info.radarZ) ? info.radarZ : info.targetZ;
    const tx = clamp(rx, -245, 175);
    const tz = clamp(rz, -195, 195);
    let lookDeg = 0;
    if ((info.droneMode || info.walkMode) && Number.isFinite(info.yaw)) {
      lookDeg = (-info.yaw * 180) / Math.PI;
    } else {
      const dx = info.targetX - info.camX;
      const dy = info.targetZ - info.camZ;
      lookDeg = (Math.atan2(dx, -dy) * 180) / Math.PI;
    }
    const tf = `translate(${tx.toFixed(1)} ${tz.toFixed(1)}) rotate(${lookDeg.toFixed(1)})`;
    const rFov = $("#radar-fov");
    if (rFov) rFov.setAttribute("transform", tf);
    const fFov = $("#full-map-fov");
    if (fFov) fFov.setAttribute("transform", tf);
    const altEl = $("#drone-alt");
    if (altEl && Number.isFinite(info.altitude)) {
      altEl.textContent = `${Math.round(info.altitude)}m`;
    }
    document.body.classList.toggle("is-sprinting", !!info.sprinting);
  }

  // ---------- Memory Card ----------
  function syncSelectedHighlights(spotId) {
    $$(".radar-spot, .full-spot, .map-chip").forEach((el) => {
      el.classList.toggle("selected", !!spotId && el.dataset.spot === spotId);
    });
  }

  function selectSpot(spotId, fly = true) {
    if (!data) return;
    const spot = data.spots.find((s) => s.id === spotId);
    if (!spot) return;
    currentSpot = spot;
    dismissKeyHint();

    const copy = getMemoryCopy(spot);
    const idx = data.spots.indexOf(spot);
    const photos = (spot.photos || []).map((u) => assetUrl(u));

    $("#memory-eyebrow").textContent = copy.eyebrow;
    $("#memory-title").textContent = copy.title;
    $("#memory-lead").textContent = copy.lead;
    $("#memory-story").textContent = copy.story;
    $("#memory-story").hidden = !copy.story;
    $("#memory-index").textContent = `${String(idx + 1).padStart(2, "0")} / ${String(data.spots.length).padStart(2, "0")}`;

    if (photos.length > 0) {
      $("#memory-photo").src = photos[0];
      $("#memory-photo").alt = `${spot.name}校园实景`;
      $("#memory-photo-count").textContent = `实景回忆 · 共 ${photos.length} 张`;
      $("#memory-hero").hidden = false;
    } else {
      $("#memory-hero").hidden = true;
    }

    // Build miniature thumbnail strip (up to 4 thumbs)
    const thumbsWrap = $("#memory-thumbs");
    if (photos.length > 1) {
      const showCount = Math.min(4, photos.length);
      const rest = photos.length - showCount;
      thumbsWrap.innerHTML = photos
        .slice(0, showCount)
        .map((src, i) => {
          const isMore = i === showCount - 1 && rest > 0;
          return `<button class="mem-thumb${isMore ? " more" : ""}" data-pidx="${i}" aria-label="查看第 ${i + 1} 张实景照片">
            <img loading="lazy" decoding="async" src="${src}" alt="${spot.name}实景 ${i + 1}"/>
            ${isMore ? `<span>+${rest + 1}</span>` : ""}
          </button>`;
        })
        .join("");
      thumbsWrap.hidden = false;
      thumbsWrap.querySelectorAll(".mem-thumb").forEach((btn) => {
        btn.onclick = () => openLightbox(photos, Number(btn.dataset.pidx) || 0, copy.title);
      });
    } else {
      thumbsWrap.hidden = true;
      thumbsWrap.innerHTML = "";
    }

    const card = $("#memory-card");
    card.hidden = false;
    requestAnimationFrame(() => card.classList.add("open"));

    syncSelectedHighlights(spot.id);
    syncBodyOverlayState();

    if (fly && world) {
      world.focus(spot.id);
    }
  }

  function closeMemoryCard() {
    const card = $("#memory-card");
    card.classList.remove("open");
    card.hidden = true;
    currentSpot = null;
    syncSelectedHighlights(null);
    world && world.clearSelection && world.clearSelection();
    syncBodyOverlayState();
  }

  function stepSpot(delta) {
    if (!data || !data.spots.length) return;
    const curIdx = currentSpot ? data.spots.indexOf(currentSpot) : -1;
    const nextIdx = (curIdx + delta + data.spots.length) % data.spots.length;
    stopTour(false);
    selectSpot(data.spots[nextIdx].id, true);
  }

  // ---------- Auto Guided Tour ----------
  function stopTour(showMsg = false) {
    if (!tourTimer) return;
    clearInterval(tourTimer);
    tourTimer = null;
    const btn = $("#btn-tour");
    btn.classList.remove("running");
    btn.querySelector(".tour-ic").innerHTML = icon("play");
    $("#tour-lbl").textContent = "自动漫游";
    $("#btn-settings").classList.remove("has-dot");
    if (showMsg) toast("已暂停漫游，随时可以自由探索。");
  }

  function setWalkMode(enabled, silent = false) {
    if (!world) return;
    const next = !!enabled;
    if (isWalkMode === next) return;
    isWalkMode = next;
    setSettingsOpen(false);
    if (next) stopTour(false);
    world.setMode(next ? "walk" : "orbit");
    document.body.classList.toggle("is-walking", next);
    if (!next) document.body.classList.remove("is-sprinting");
    const walkOrb = $("#btn-walk");
    if (walkOrb) {
      walkOrb.classList.toggle("active", next);
      walkOrb.setAttribute("aria-pressed", String(next));
      walkOrb.title = next ? "退出走路模式（返回空中视角）" : "进入走路模式（地面第一人称漫步）";
    }
    const walkToggle = $("#toggle-walk");
    if (walkToggle) {
      walkToggle.checked = next;
      const row = walkToggle.closest(".pop-switch");
      if (row) row.setAttribute("aria-checked", String(next));
    }
    if (!silent) {
      const isTouch = window.matchMedia("(pointer: coarse)").matches;
      toast(
        next
          ? isTouch
            ? "已进入走路模式 · 双击前进键加速，划动屏幕环顾"
            : "已进入走路模式 · WASD 漫步，Shift 加速，拖动环顾"
          : "已返回空中视角"
      );
    }
  }

  function toggleTour() {
    if (!world || !data) return;
    setSettingsOpen(false);
    if (tourTimer) {
      stopTour(true);
      return;
    }
    if (isWalkMode) setWalkMode(false, true);
    dismissKeyHint();
    tourIndex = currentSpot ? data.spots.indexOf(currentSpot) : 0;
    if (tourIndex < 0) tourIndex = 0;
    const btn = $("#btn-tour");
    btn.classList.add("running");
    btn.querySelector(".tour-ic").innerHTML = icon("pause");
    $("#tour-lbl").textContent = "暂停漫游";
    $("#btn-settings").classList.add("has-dot");
    selectSpot(data.spots[tourIndex].id, true);
    toast("开始校园漫游，每站停留 9 秒；点击画面可随时自由探索。");
    tourTimer = setInterval(() => {
      tourIndex++;
      if (tourIndex >= data.spots.length) {
        stopTour(false);
        toast("十二处校园风景已巡游完毕，愿你重拾美好记忆。");
        return;
      }
      selectSpot(data.spots[tourIndex].id, true);
    }, 9000);
  }

  // ---------- 622-Photo Nostalgic Time Album ----------
  function buildAlbums(d) {
    const list = [];
    const seenAll = new Set();
    const addAlbum = (id, name, chapter, rawPhotos) => {
      const urls = [];
      for (const item of rawPhotos || []) {
        const raw = typeof item === "string" ? item : item && item.url;
        if (!raw) continue;
        const full = assetUrl(raw);
        urls.push(full);
        seenAll.add(raw);
      }
      if (urls.length) list.push({ id, name, chapter, photos: urls });
    };

    const eastById = Object.fromEntries((d.eastReferenceAlbums || []).map((a) => [a.id, a]));
    const sportById = Object.fromEntries((d.sportsReferenceAlbums || []).map((a) => [a.id, a]));
    const finalById = Object.fromEntries((d.finalReferenceAlbums || []).map((a) => [a.id, a]));
    const spotById = Object.fromEntries((d.spots || []).map((s) => [s.id, s]));

    // Build curated highlights reel (iconic photos from every campus spot + life scenes)
    const highlights = [];
    const hlSeen = new Set();
    const pushHl = (raw) => {
      if (!raw || hlSeen.has(raw)) return;
      hlSeen.add(raw);
      highlights.push(assetUrl(raw));
    };
    for (const s of d.spots || []) {
      for (const u of (s.photos || []).slice(0, 2)) pushHl(u);
    }
    for (const key of ["final-6", "final-3", "final-5", "final-4", "final-8"]) {
      for (const item of (finalById[key]?.photos || []).slice(0, 3)) pushHl(item.url);
    }
    if (highlights.length) {
      list.push({ id: "highlights", name: "校园精选", chapter: "all", photos: highlights });
    }

    // 校门与校园
    addAlbum("gate", "东校门", "campus", eastById.gate?.photos || spotById.gate?.photos);
    addAlbum("context", "校园街巷与风貌", "campus", eastById.context?.photos);
    addAlbum("final-8", "校园光影拾遗", "campus", finalById["final-8"]?.photos);

    // 东坡湖畔
    addAlbum("library", "中山图书馆", "lake", finalById["final-1"]?.photos || spotById.library?.photos);
    const dongpoMerged = [...(spotById.dongpo?.photos || []), ...(finalById["final-6"]?.photos || [])];
    addAlbum("dongpo-lake", "东坡塘 · 东坡亭 · 小树林", "lake", dongpoMerged);
    addAlbum("well", "东坡井", "lake", finalById["final-7"]?.photos || spotById.well?.photos);

    // 教学与艺韵
    addAlbum("teaching-1", "第一教学楼", "teaching", spotById["teaching-1"]?.photos);
    addAlbum("teaching-2", "第二教学楼", "teaching", spotById["teaching-2"]?.photos);
    addAlbum("office", "办公楼", "teaching", finalById["final-0"]?.photos || spotById.office?.photos);
    addAlbum("comprehensive", "综合楼", "teaching", finalById["final-2"]?.photos || spotById.comprehensive?.photos);
    addAlbum("training", "实训大楼", "teaching", eastById.training?.photos || spotById.training?.photos);
    addAlbum("art", "艺术楼", "teaching", eastById.art?.photos || spotById.art?.photos);
    addAlbum("interior", "教室与室内印记", "teaching", eastById.interior?.photos);

    // 操场与青春
    addAlbum("gym", "体育馆", "sports", sportById.gym?.photos || spotById.gym?.photos);
    addAlbum("stage", "露天舞台", "sports", sportById.stage?.photos || spotById.stage?.photos);
    addAlbum("grounds", "运动场与红跑道", "sports", sportById.grounds?.photos);
    addAlbum("sign", "校园题字墙", "sports", sportById.sign?.photos);

    // 宿舍与烟火
    addAlbum("dorm", "学生宿舍", "life", finalById["final-3"]?.photos);
    addAlbum("canteen", "食堂与林荫道", "life", finalById["final-5"]?.photos);
    addAlbum("faculty", "教师公寓", "life", finalById["final-4"]?.photos);

    // Deduplicate each album's own photo list while counting all unique real photos
    for (const a of list) {
      a.photos = [...new Set(a.photos)];
    }
    const totalUnique = seenAll.size;
    $("#album-kicker").textContent = `CAMPUS MEMORIES · 共收录 ${totalUnique} 张校园实景`;
    const popCount = $("#pop-album-count");
    if (popCount) popCount.textContent = `${totalUnique} 张`;
    return list;
  }

  function renderAlbumOverlay() {
    const chapWrap = $("#album-chapters");
    chapWrap.innerHTML = ALBUM_CHAPTERS.map(
      (c) =>
        `<button class="album-tab${c.id === activeChapter ? " active" : ""}" role="tab" aria-selected="${c.id === activeChapter}" data-chap="${c.id}">${c.label}</button>`
    ).join("");
    chapWrap.querySelectorAll(".album-tab").forEach((btn) => {
      btn.onclick = () => {
        activeChapter = btn.dataset.chap;
        const filtered = activeChapter === "all" ? albums : albums.filter((a) => a.chapter === activeChapter);
        activeAlbumId = filtered[0]?.id || "";
        renderAlbumOverlay();
      };
    });

    const filtered = activeChapter === "all" ? albums : albums.filter((a) => a.chapter === activeChapter);
    if (!filtered.some((a) => a.id === activeAlbumId)) {
      activeAlbumId = filtered[0]?.id || "";
    }

    const subWrap = $("#album-subtabs");
    subWrap.innerHTML = filtered
      .map(
        (a) =>
          `<button class="album-pill${a.id === activeAlbumId ? " active" : ""}" data-aid="${a.id}">${a.name}<em>${a.photos.length}</em></button>`
      )
      .join("");
    subWrap.querySelectorAll(".album-pill").forEach((btn) => {
      btn.onclick = () => {
        activeAlbumId = btn.dataset.aid;
        renderAlbumOverlay();
      };
    });

    const current = filtered.find((a) => a.id === activeAlbumId);
    const grid = $("#album-grid");
    if (!current) {
      grid.innerHTML = "";
      return;
    }
    grid.innerHTML = current.photos
      .map(
        (src, i) =>
          `<button class="album-photo" data-pidx="${i}" aria-label="${current.name} 第 ${i + 1} 张">
            <img loading="lazy" decoding="async" src="${src}" alt="${current.name}校园实景 ${i + 1}"/>
          </button>`
      )
      .join("");
    grid.scrollTop = 0;
    grid.querySelectorAll(".album-photo").forEach((btn) => {
      btn.onclick = () => openLightbox(current.photos, Number(btn.dataset.pidx) || 0, current.name);
    });
  }

  // ---------- Immersive Full-Screen Photo Lightbox ----------
  function renderLightbox() {
    if (!lbPhotos.length) return;
    const src = lbPhotos[lbIndex];
    $("#lb-img").src = src;
    $("#lb-caption").textContent = `${lbTitle} · ${lbIndex + 1} / ${lbPhotos.length}`;
    $("#lb-prev").hidden = lbPhotos.length <= 1;
    $("#lb-next").hidden = lbPhotos.length <= 1;
  }

  function openLightbox(photos, index, title) {
    lbPhotos = photos;
    lbIndex = Math.max(0, Math.min(photos.length - 1, index || 0));
    lbTitle = title || "校园实景";
    renderLightbox();
    const lb = $("#lightbox");
    lb.hidden = false;
    requestAnimationFrame(() => lb.classList.add("open"));
    syncBodyOverlayState();
  }

  function closeLightbox() {
    const lb = $("#lightbox");
    if (lb.hidden) return;
    lb.classList.remove("open");
    lb.hidden = true;
    syncBodyOverlayState();
  }

  function stepLightbox(delta) {
    if (lbPhotos.length <= 1) return;
    lbIndex = (lbIndex + delta + lbPhotos.length) % lbPhotos.length;
    renderLightbox();
  }

  // ---------- Drone-Style Dual Virtual Joysticks ----------
  function bindJoystick(wrapEl, knobEl, onVector) {
    let activeId = null;
    const maxRadius = 34;

    function reset() {
      activeId = null;
      wrapEl.classList.remove("active");
      knobEl.style.transform = "translate3d(0px, 0px, 0px)";
      onVector(0, 0);
    }

    function updateFromPoint(clientX, clientY) {
      const rect = wrapEl.querySelector(".stick-base").getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxRadius) {
        dx = (dx / dist) * maxRadius;
        dy = (dy / dist) * maxRadius;
      }
      knobEl.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0px)`;
      const norm = Math.min(1, dist / maxRadius);
      // Soft deadzone + smooth progressive response curve
      if (norm < 0.08) {
        onVector(0, 0);
        return;
      }
      const curved = ((norm - 0.08) / 0.92) ** 1.35;
      const ux = (dx / (dist || 1)) * curved;
      const uy = (-dy / (dist || 1)) * curved; // Push UP = positive Y (forward / pitch up)
      onVector(ux, uy);
    }

    wrapEl.addEventListener("pointerdown", (e) => {
      if (activeId !== null) return;
      e.preventDefault();
      e.stopPropagation();
      stopTour(false);
      dismissKeyHint();
      activeId = e.pointerId;
      wrapEl.classList.add("active");
      try {
        wrapEl.setPointerCapture(e.pointerId);
      } catch (_) {}
      updateFromPoint(e.clientX, e.clientY);
    });

    wrapEl.addEventListener("pointermove", (e) => {
      if (e.pointerId !== activeId) return;
      e.preventDefault();
      updateFromPoint(e.clientX, e.clientY);
    });

    const endHandler = (e) => {
      if (e.pointerId !== activeId) return;
      reset();
    };
    wrapEl.addEventListener("pointerup", endHandler);
    wrapEl.addEventListener("pointercancel", endHandler);
    wrapEl.addEventListener("lostpointercapture", endHandler);

    return reset;
  }

  // ---------- Wire Controls ----------
  function bindEvents() {
    $("#radar-north").onclick = () => {
      stopTour(false);
      dismissKeyHint();
      world && world.resetNorth && world.resetNorth();
    };
    $("#radar-expand").onclick = () => openModal("map-modal");

    $("#btn-settings").onclick = (e) => {
      e.stopPropagation();
      const pop = $("#settings-pop");
      setSettingsOpen(pop.hidden);
    };

    document.addEventListener("pointerdown", (e) => {
      const pop = $("#settings-pop");
      if (!pop || pop.hidden) return;
      if (!e.target.closest("#settings-pop") && !e.target.closest("#btn-settings")) {
        setSettingsOpen(false);
      }
    });

    $("#btn-walk").onclick = () => setWalkMode(!isWalkMode);

    $("#toggle-walk").onchange = (e) => setWalkMode(!!e.target.checked);

    $("#btn-tour").onclick = toggleTour;

    $("#btn-album").onclick = () => {
      renderAlbumOverlay();
      openModal("album-modal");
    };

    const THEME_META = {
      christmas: { color: "#18212c", ic: "snow", label: "暴雪圣诞", toast: "暴雪暮色降临，浓烈圣诞灯火已点亮整座合师校园。" },
      day:       { color: "#e8eee7", ic: "sun",  label: "午后晴空", toast: "切回午后晴空。" },
      dusk:      { color: "#251f1b", ic: "dusk", label: "暮色黄昏", toast: "暮色降临，夕阳正洒满校园。" },
    };
    const THEME_ORDER = ["christmas", "day", "dusk"];

    function applyTheme(theme, silent = false) {
      if (!THEME_META[theme]) theme = "christmas";
      currentTheme = theme;
      const cfg = THEME_META[theme];
      document.documentElement.dataset.theme = theme;
      const meta = $("#theme-meta");
      if (meta) meta.content = cfg.color;
      if (world && world.setTime) world.setTime(theme);
      const btn = $("#btn-time");
      if (btn) {
        btn.classList.toggle("active", theme !== "day");
        btn.querySelector(".orb-ic").innerHTML = icon(cfg.ic);
        const nextTheme = THEME_ORDER[(THEME_ORDER.indexOf(theme) + 1) % THEME_ORDER.length];
        btn.title = `当前：${cfg.label}（点击切换至${THEME_META[nextTheme].label}）`;
      }
      $$("[data-theme-pick]").forEach((el) => {
        el.classList.toggle("active", el.dataset.themePick === theme);
      });
      if (!silent) toast(cfg.toast);
    }

    $("#btn-time").onclick = () => {
      if (!world) return;
      const next = THEME_ORDER[(THEME_ORDER.indexOf(currentTheme) + 1) % THEME_ORDER.length];
      applyTheme(next, false);
    };

    $$("[data-theme-pick]").forEach((el) => {
      el.onclick = () => {
        if (!world) return;
        applyTheme(el.dataset.themePick, false);
        setSettingsOpen(false);
      };
    });

    window.__HEPU_APPLY_THEME__ = applyTheme;

    $("#btn-overview").onclick = () => {
      if (!world) return;
      setSettingsOpen(false);
      stopTour(false);
      if (isWalkMode) setWalkMode(false, true);
      closeMemoryCard();
      world.overview();
    };

    $("#btn-photo").onclick = () => {
      if (!world) return;
      setSettingsOpen(false);
      const dataUrl = world.capture();
      $("#postcard-img").src = dataUrl;
      const place = currentSpot ? currentSpot.name : "校园全景";
      const mood = currentTheme === "christmas" ? "暴雪圣诞" : currentTheme === "dusk" ? "暮色黄昏" : "午后晴空";
      $("#postcard-caption").textContent = `合浦师范 · ${place} · ${mood}`;
      $("#postcard-save").href = dataUrl;
      $("#postcard-save").download = `合师漫游-${place}-${Date.now()}.png`;
      openModal("postcard-modal");
    };

    $("#toggle-labels").onchange = (e) => {
      labelsVisible = !!e.target.checked;
      const row = e.target.closest(".pop-switch");
      if (row) row.setAttribute("aria-checked", String(labelsVisible));
      world && world.setLabels(labelsVisible);
      savePrefs();
      toast(labelsVisible ? "已开启 3D 建筑地标。" : "已隐藏 3D 建筑地标。");
    };

    $("#btn-fullscreen").onclick = async () => {
      setSettingsOpen(false);
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      } catch (_) {
        toast("当前浏览器暂不支持一键全屏。");
      }
    };

    document.addEventListener("fullscreenchange", () => {
      const full = !!document.fullscreenElement;
      const btn = $("#btn-fullscreen");
      btn.classList.toggle("active", full);
      btn.querySelector(".fs-ic").innerHTML = icon(full ? "shrink" : "expand");
      $("#fs-lbl").textContent = full ? "退出全屏" : "全屏浏览";
    });

    // Memory card interactions
    $("#memory-close").onclick = closeMemoryCard;
    $("#memory-prev").onclick = () => stepSpot(-1);
    $("#memory-next").onclick = () => stepSpot(1);
    const openHeroPhotos = () => {
      if (!currentSpot || !currentSpot.photos?.length) return;
      const copy = getMemoryCopy(currentSpot);
      openLightbox(
        currentSpot.photos.map((u) => assetUrl(u)),
        0,
        copy.title
      );
    };
    $("#memory-hero").onclick = openHeroPhotos;
    $("#memory-hero").onkeydown = (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openHeroPhotos();
      }
    };

    // Modal close buttons & backdrop clicks
    $$("[data-close]").forEach((btn) => {
      btn.onclick = () => closeModal(btn.dataset.close);
    });
    $$(".overlay").forEach((ov) => {
      ov.addEventListener("click", (e) => {
        if (e.target === ov) closeModal(ov.id);
      });
    });

    // Lightbox controls + touch swipe
    $("#lb-close").onclick = closeLightbox;
    $("#lb-prev").onclick = () => stepLightbox(-1);
    $("#lb-next").onclick = () => stepLightbox(1);
    $("#lightbox").addEventListener("click", (e) => {
      if (e.target === $("#lightbox")) closeLightbox();
    });
    let lbTouchX = 0;
    $("#lightbox").addEventListener("touchstart", (e) => {
      if (e.touches.length === 1) lbTouchX = e.touches[0].clientX;
    }, { passive: true });
    $("#lightbox").addEventListener("touchend", (e) => {
      if (!lbTouchX || e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - lbTouchX;
      lbTouchX = 0;
      if (Math.abs(dx) > 48) stepLightbox(dx < 0 ? 1 : -1);
    }, { passive: true });

    // Global keyboard shortcuts
    window.addEventListener("keydown", (e) => {
      if (e.target && typeof e.target.closest === "function" && e.target.closest("input, textarea, select")) return;
      if (!$("#lightbox").hidden) {
        if (e.key === "Escape") closeLightbox();
        else if (e.key === "ArrowLeft") stepLightbox(-1);
        else if (e.key === "ArrowRight") stepLightbox(1);
        return;
      }
      if (e.key === "Escape") {
        if (!$("#settings-pop").hidden) {
          setSettingsOpen(false);
        } else if (!$("#map-modal").hidden || !$("#album-modal").hidden || !$("#postcard-modal").hidden) {
          closeAllModals();
        } else if (!$("#memory-card").hidden) {
          closeMemoryCard();
        }
        return;
      }
      if (e.code === "KeyM" && $("#album-modal").hidden && $("#postcard-modal").hidden) {
        e.preventDefault();
        if ($("#map-modal").hidden) openModal("map-modal");
        else closeModal("map-modal");
        return;
      }
      if (["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
        dismissKeyHint();
        stopTour(false);
      }
    });

    // Dismiss hint & stop auto-tour when user interacts with 3D canvas directly
    $("#scene").addEventListener("pointerdown", () => {
      dismissKeyHint();
      stopTour(false);
    }, { passive: true });

    // Bind drone dual joysticks + vertical altitude throttle
    const resetMove = bindJoystick($("#stick-move"), $("#knob-move"), (x, y) => {
      world && world.setMoveStick && world.setMoveStick(x, y);
    });
    const resetLook = bindJoystick($("#stick-look"), $("#knob-look"), (x, y) => {
      world && world.setLookStick && world.setLookStick(x, y);
    });
    const bindAltHold = (btnEl, dir) => {
      if (!btnEl) return () => {};
      let pid = null;
      const stop = () => {
        if (pid === null) return;
        pid = null;
        btnEl.classList.remove("pressed");
        world && world.setAltitudeInput && world.setAltitudeInput(0);
      };
      btnEl.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        e.stopPropagation();
        stopTour(false);
        pid = e.pointerId;
        btnEl.classList.add("pressed");
        try { btnEl.setPointerCapture(e.pointerId); } catch (_) {}
        world && world.setAltitudeInput && world.setAltitudeInput(dir);
      });
      btnEl.addEventListener("pointerup", (e) => { if (e.pointerId === pid) stop(); });
      btnEl.addEventListener("pointercancel", (e) => { if (e.pointerId === pid) stop(); });
      btnEl.addEventListener("lostpointercapture", stop);
      return stop;
    };
    const stopUp = bindAltHold($("#btn-alt-up"), 1);
    const stopDown = bindAltHold($("#btn-alt-down"), -1);

    // Enable unified First-Person Free-Fly mode on both Desktop and Mobile in the showcase!
    // (edit.html keeps OrbitControls untouched for TransformControls compatibility.)
    world && world.setDroneMode && world.setDroneMode(true);

    // Bind Mobile Minecraft-Style Cross D-Pad (supports diagonal thumb slide + double-tap Forward to Sprint!)
    const walkGrid = $("#wp-grid");
    let wpPointerId = null;
    let lastFwdTapTime = 0;
    let wpSprint = false;
    const wpKeyEls = {
      fwd: $("#wp-fwd"),
      back: $("#wp-back"),
      left: $("#wp-left"),
      right: $("#wp-right"),
      core: $("#wp-core"),
    };

    function applyWalkPadState(fwd, right, sprint) {
      wpKeyEls.fwd && wpKeyEls.fwd.classList.toggle("pressed", fwd > 0);
      wpKeyEls.fwd && wpKeyEls.fwd.classList.toggle("sprinting", fwd > 0 && sprint);
      wpKeyEls.back && wpKeyEls.back.classList.toggle("pressed", fwd < 0);
      wpKeyEls.left && wpKeyEls.left.classList.toggle("pressed", right < 0);
      wpKeyEls.right && wpKeyEls.right.classList.toggle("pressed", right > 0);
      wpKeyEls.core && wpKeyEls.core.classList.toggle("sprinting", fwd > 0 && sprint);
      world && world.setWalkInput && world.setWalkInput(fwd, right, fwd > 0 && sprint);
    }

    function resetWalkPad() {
      wpPointerId = null;
      wpSprint = false;
      applyWalkPadState(0, 0, false);
    }

    function readWalkPadVector(clientX, clientY) {
      const rect = walkGrid.getBoundingClientRect();
      const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((clientY - rect.top) / rect.height) * 2 - 1;
      if (Math.hypot(nx, ny) < 0.22) return { fwd: 0, right: 0 };
      let fwd = 0, right = 0;
      if (ny < -0.26) fwd = 1;
      else if (ny > 0.26) fwd = -1;
      if (nx < -0.26) right = -1;
      else if (nx > 0.26) right = 1;
      return { fwd, right };
    }

    if (walkGrid) {
      walkGrid.addEventListener("pointerdown", (e) => {
        if (wpPointerId !== null) return;
        e.preventDefault();
        e.stopPropagation();
        wpPointerId = e.pointerId;
        try { walkGrid.setPointerCapture(e.pointerId); } catch (_) {}
        const vec = readWalkPadVector(e.clientX, e.clientY);
        if (vec.fwd > 0) {
          const now = performance.now();
          if (now - lastFwdTapTime < 340) {
            wpSprint = true;
          }
          lastFwdTapTime = now;
        } else {
          wpSprint = false;
        }
        applyWalkPadState(vec.fwd, vec.right, wpSprint);
      });

      walkGrid.addEventListener("pointermove", (e) => {
        if (e.pointerId !== wpPointerId) return;
        e.preventDefault();
        const vec = readWalkPadVector(e.clientX, e.clientY);
        if (vec.fwd <= 0) wpSprint = false;
        applyWalkPadState(vec.fwd, vec.right, wpSprint);
      });

      const endWalkPad = (e) => {
        if (e.pointerId !== wpPointerId) return;
        resetWalkPad();
      };
      walkGrid.addEventListener("pointerup", endWalkPad);
      walkGrid.addEventListener("pointercancel", endWalkPad);
      walkGrid.addEventListener("lostpointercapture", resetWalkPad);
    }

    const stopAllMotion = () => {
      resetMove();
      resetLook();
      stopUp();
      stopDown();
      resetWalkPad();
      world && world.stopMovement && world.stopMovement();
    };
    window.addEventListener("blur", stopAllMotion);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopAllMotion();
    });

    // Auto-fade subtle desktop hint after 8s so viewport stays pure
    setTimeout(dismissKeyHint, 8000);
  }

  // ---------- Boot ----------
  async function boot() {
    startLoaderLoop();
    try {
      const engine = window.__HEPU_ENGINE__;
      if (!engine) throw new Error("三维引擎未能初始化");
      assetUrl = engine.assetUrl;

      setProgress("", 0.04, 1, "", { stage: "download", pct: 0.06 });
      data = await engine.loadCampusData((m) => setProgress(m, 0.07));
      if (!data) throw new Error("校园资料载入失败");

      populateLoaderBlueprint(data);
      const publishedEdits = await engine.loadPublishedEdits();
      setProgress("", 0.1, 2, "", { stage: "download", pct: 0.12 });
      renderRadarAndFullMap();
      albums = buildAlbums(data);

      world = await engine.createWorld(
        $("#scene"),
        data,
        {
          progress: (m, r, s, d, meta) => setProgress(m, r, s, d, meta),
          select(spotId) {
            stopTour(false);
            selectSpot(spotId, true);
          },
          collect() {},
          near() {},
          position(_pos, _az, info) {
            updateRadarView(info);
          },
        },
        engine.hasProps(publishedEdits)
          ? {
              props: publishedEdits,
              roads: engine.hasRoads(publishedEdits) ? publishedEdits.roads : undefined,
            }
          : {}
      );

      // Apply initial label state (default ON with sleek decluttered pins)
      world.setLabels(labelsVisible);
      const lblToggle = $("#toggle-labels");
      lblToggle.checked = labelsVisible;
      const lblRow = lblToggle.closest(".pop-switch");
      if (lblRow) lblRow.setAttribute("aria-checked", String(labelsVisible));

      bindEvents();
      if (window.__HEPU_APPLY_THEME__) window.__HEPU_APPLY_THEME__(currentTheme, true);
      finishLoaderTransition();

      window.__HEPU_SCENE__ = { world, data, publishedEdits, assetUrl };
      window.__CAMPUS__ = {
        getState: () => ({
          ...world.getState(),
          selected: currentSpot ? currentSpot.id : null,
          labels: labelsVisible,
          theme: currentTheme,
        }),
        ready: true,
      };
    } catch (err) {
      console.error(err);
      loaderState.running = false;
      cancelAnimationFrame(loaderState.rafId);
      $("#loader").classList.add("failed");
      const errEl = $("#load-error");
      if (errEl) {
        errEl.textContent = err.message || "校园加载中断，请刷新重试。";
        errEl.hidden = false;
      }
      const retry = document.createElement("button");
      retry.className = "primary-btn";
      retry.textContent = "重新载入";
      retry.onclick = () => location.reload();
      $("#loader-telemetry").append(retry);
    }
  }

  boot();
})();
