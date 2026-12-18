// tools/scene/verify_lake.mjs — node verify_lake.mjs --survey [--preview] [--only=P000,well]
import { libraryViews } from "./qa/library-views.mjs";
import { terraceTrees,terraceY } from "./lib/lotus-terrace.mjs";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const library = process.argv.includes("--library");
const OUT = path.join(HERE, "out", library ? "library-qa" : "lake-qa");
fs.mkdirSync(OUT, { recursive: true });

// CSV 中的东坡井、东坡亭、东坡塘、两张图书馆桥、亭子、小树林及亭顶航拍。
// 保留原始平面坐标与视向，眼高、俯仰和焦距按照片估计。
const SURVEY = [
  [0,-25.9,86.2,179.5,1.69,0],
  [1,-31.22,90.85,87.8,1.69,0],
  [2,-25.9,98.44,359.5,1.69,0],
  [3,-25.76,92.58,0.9,1.69,-35],
  [4,-32.68,86.73,130.4,1.69,0],
  [6,-30.95,85.53,123.5,1.69,0],
  [7,-28.29,96.18,37.6,1.69,-11],
  [9,-145.82,88.99,3.6,1.66,0],
  [10,-145.42,68.5,168.2,1.66,0],
  [11,-145.63,72.6,256.6,1.66,0],
  [12,-165.93,83.88,143.1,1.66,0],
  [14,-161.41,76.55,240.2,1.66,-23],
  [16,-165.32,82.08,94.2,1.66,0],
  [17,-158.44,77.34,207,1.66,0],
  [19,-163.64,80.05,180.5,1.66,-12],
  [22,-168.49,82.3,180,1.66,0],
  [23,-154.62,97.75,48.7,1.66,-18],
  [24,-160.14,103.17,322.1,1.66,0],
  [25,-136.23,96.85,297.6,1.66,0],
  [26,-167.47,106.89,0,1.66,0],
  [27,-160.37,105.65,353.2,1.66,0],
  [30,-146.59,87.49,266.1,2.09,12],
  [31,-148.17,78.24,179,2.09,0],
  [35,-160.35,85.8,92.9,2.09,0],
  [36,-149.82,81.18,180,2.09,0],
  [39,-143.05,99.56,311.4,1.66,0],
  [42,-150.5,92,331.6,2.09,6],
  [43,-153.54,102.83,357,1.66,8],
  [44,-159.13,81.36,221.6,2.09,0],
  [45,-163.13,84.55,180,2.09,0],
  [46,-154.64,86.97,357.8,2.09,0],
  [47,-137.82,104.56,175.2,1.66,0],
  [48,-131,26.48,311.6,0.75,0],
  [49,-143.15,78.44,118.6,0.75,0],
  [50,-126.25,-5.45,193.9,0.75,0],
  [52,-136.93,49.81,208.8,0.75,0],
  [53,-136.84,35.8,186.5,0.75,0],
  [55,-143.54,57.85,205.5,1.12,0],
  [56,-145.38,63.54,184.7,1.45,0],
  [57,-117.98,17,217.3,0.75,0],
  [58,-135.6,38.48,188.5,0.75,0],
  [59,-119.26,23.57,243.5,0.75,0],
  [60,-128.05,-7.18,183.9,0.75,0],
  [61,-145.01,32.86,14,0.75,0],
  [62,-172.07,18.08,345.6,0.75,0],
  [63,-130.17,-14.73,282.5,0.75,0],
  [64,-109.39,-2.31,311.6,1.68,8],
  [65,-112.72,-1.94,348.6,1.68,8],
  [66,-118.47,13.44,232.2,0.75,8],
  [67,-140.15,32.16,289.9,0.75,8],
  [68,-143.87,31.51,296.8,0.75,21],
  [69,-108.98,-6.7,259.4,1.68,8],
  [70,-109.79,-30.55,251,1.68,8],
  [71,-115.5,-23.82,337.3,1.68,8],
  [72,-112.55,-3.23,351.1,1.68,8],
  [73,-110.94,-4.76,301.8,1.68,-15],
  [74,-114.25,-4.92,0,1.68,28],
  [75,-115.14,-2.81,0,1.68,8],
  [76,-148.29,32.78,62.8,0.75,8],
  [77,-109.33,-8.56,215.6,1.68,8],
  [78,-108.07,-7.87,226.4,1.68,8],
  [79,-107.49,-4.88,256.8,1.68,8],
  [80,-109.06,-4.98,261.4,1.68,8],
  [81,-113.11,-13.65,339.9,1.68,8],
  [82,-118.07,-26.27,0,2.25,-44],
  [83,-137.22,29.45,217.5,0.75,8],
  [84,-120.14,22.35,253.4,0.75,8],
  [85,-78.83,-50.62,281.5,1.68,0],
  [86,-107.04,-42.93,0,1.68,-28],
  [87,-107.27,-39.43,0,1.68,-32],
  [88,-110.81,-57.15,303.7,1.68,0],
  [89,-86.79,-61.11,328,1.68,0],
  [90,-103.05,-50.33,241.5,1.68,0],
  [91,-127.55,-39.26,352.3,0.75,0],
  [92,-149.68,-61,38.2,1.68,0],
  [93,-99.69,-40.05,214.4,1.68,0],
  [94,-98.31,-53.88,209.9,1.68,0],
  [95,-115.1,-39.85,109,1.68,-27],
  [96,-110.92,-42.22,0,1.68,-24],
  [97,-112.37,-40.84,102.2,1.68,-24],
  [98,-115.73,-48.15,224.6,1.68,-26],
  [99,-115.07,-50.72,0,1.68,-21],
  [100,-119.51,-40.64,255.3,1.68,-20],
  [101,-66.97,-45.08,307.6,1.68,0],
  [102,-161.06,116.29,20.9,13,-28],
].map(([id,x,z,yaw,h,pitchDeg])=>({id:"P"+String(id).padStart(3,"0"),x,z,yaw,h,pitchDeg,fov:65,w:840,hgt:560}));

const EXTRA = [
  ["cornerTree",-116.3,99.8,65,5,-7],
  ["terraceApproach",-80.5,95.3,269,1.78,-3],
  ["terracePaving",-103.88,90.18,260,1.82,-14],
  ["terraceAerial",-98.5,96.6,300,6.7,-31],
  ["terraceWalk",-110.44,92.04,263,1.82,-17],
  ["terraceReturn",-116.7,96.72,77,1.78,-6],
  ["canopyWalk",-112.5,23.5,352,1.85,13],
  // 东岸两座阶梯、临水段、两个主路汇入口。低路眼高 -1.22 + 1.68。
  ["lakeSouth",-125,98,42,10,-15],
  ["schoolStairs",-108.8,60.4,72,0.49,-5],
  ["groveStairs",-122.96,18.86,57.3,0.46,-5],
  ["groveLower",-121,24.3,72,0.46,-6],
  ["schoolUpper",-96.9,58.6,267,1.74,-15],
  ["southExit",-100.44,84,178,0.46,2],
  ["northExit",-127.55,-39.26,352.3,0.46,0],
  ["playWall",-101.4,74,350,0.46,0],
  ["wallNorth",-128.05,-7.18,183.9,0.46,0],
  ["wallBend",-126.25,-5.45,193.9,0.46,0],
  ["forestTop",-120.94,18.42,46.1,0.46,0],
  ["schoolTurn",-96.72,17.47,256.8,1.7,0],
  ["junction",-98.04,99.53,87.3,1.84,0],
  ["northTop",-126,-48,0,22,-87],
  ["southTop",-102,89,0,24,-84],
  ["schoolTop",-104,60,0,18,-85],
  ["neck",-127,27.1,68,0.6,-4],
  ["forecourt",-100,98.7,352,1.75,-10],
  ["roadSouth",-104.64,60.4,169,0.46,-3],
  ["shoreLine",-127,80,78,3,0],
  ["redRail",-121,16.5,170,0.46,-1],
  ["well",-25.64,94.4,0,1.65,-9], ["grate",-25.6,90.8,0,1.6,-32],
  ["hall",-155,88.8,0,2.08,4], ["westMoon",-152.1,83.25,270,2.05,5],
  ["northWalk",-148.54,79.2,271,2,1],["porch",-155,96.8,0,1.77,11],
  ["bianzhou",-164.92,107.95,344,1.7,10],["arcade",-164.10,99.15,344,2.2,4],
  ["willow",-137.19,50.2,201,0.76,1],["willowBend",-143.63,63.56,191,1.43,2],["cross",-140.4,33.65,155,0.77,1],
  ["island",-134.3,30.55,270,0.75,10],["islandInside",-141.1,30.55,270,0.75,7],
  ["stoneBridge",-181,133,0,0,4],["libraryBridge",-176.7,4,344,0.83,0],
  ["grove",-110.1,-13,337,1.68,2],["music",-117.4,-20.35,0,1.7,8],
  ["tianhan",-113.4,1.9,0,1.68,9],["round",-113,-44,333,1.68,-10],
  ["sand",-74.6,-46.6,311,1.72,-4],["groveTop",-106,-30,0,53,-87],
  ["southPond",-154,116,7,24,-36],
  // 保留原标记坐标。以下补看受遮挡或朝向存疑的细部。
  ["wellBack",-25.94,82.42,177,1.7,-13],["northDado",-160.2,75.29,145,1.6,-4],
  ["sculpture",-137.3,100.35,171,1.67,0],["musicDoor",-116.95,-21.04,354,1.68,4],
  ["musicTable",-117.4,-24.97,0,2.04,-28],["rock",-149.38,31.51,32,0.73,-11],
  ["tableNorth",-115.28,-50.15,178,1.64,-23],["ladder",-86.94,-59.65,345,1.62,1],
].map(([id,x,z,yaw,h,pitchDeg])=>({id,x,z,yaw,h,pitchDeg,fov:63,w:900,hgt:600}));

const SHOTS = [
  {id:"groveFloor",x:-113.6,z:-19.7,yaw:334,h:1.66,pitchDeg:-5,fov:66,w:1340,hgt:810},
  {id:"groveSteps",x:-117.55,z:-21.2,yaw:2,h:1.48,pitchDeg:-4,fov:68,w:1340,hgt:810},
  {id:"groveEast",x:-109.15,z:-26.45,yaw:270,h:1.52,pitchDeg:-5,fov:61,w:1340,hgt:810},
  {id:"groveBamboo",x:-113.5,z:-32.8,yaw:289,h:1.62,pitchDeg:12,fov:67,w:1340,hgt:810},
  {id:"groveBanyan",x:-108.6,z:-34.9,yaw:111,h:1.63,pitchDeg:4,fov:68,w:1340,hgt:810},
  {id:"groveBench",x:-111.56,z:-41.6,yaw:81,h:1.46,pitchDeg:-17,fov:58,w:1340,hgt:810},
  {id:"groveTable",x:-108.5,z:-43.1,yaw:159,h:1.58,pitchDeg:-18,fov:65,w:1340,hgt:810},
  {id:"groveRing",x:-111.6,z:-42.4,yaw:5,h:1.65,pitchDeg:-19,fov:68,w:1340,hgt:810},
  {id:"rootStudy",x:89,z:-38,yaw:321,h:1.5,pitchDeg:-6,fov:68,w:1340,hgt:810},
  {id:"grovePath",x:-113,z:-44.6,yaw:154,h:1.64,pitchDeg:-6,fov:65,w:1340,hgt:810},
  {id:"dormWall",x:94,z:3.4,yaw:113,h:1.62,pitchDeg:-5,fov:68,w:1340,hgt:810},
  {id:"avenuePlants",x:96.7,z:-40.1,yaw:296,h:2.6,pitchDeg:-9,fov:60,w:1480,hgt:860},
  {id:"dormScreens",x:97.7,z:72.3,yaw:337,h:8.55,pitchDeg:-19,fov:56,w:1480,hgt:850},
  {id:"dormSouthBed",x:97.45,z:61.82,yaw:291,h:1.68,pitchDeg:1,fov:66,w:1310,hgt:780},
  {id:"dormCourtBed",x:98.2,z:45.67,yaw:316,h:3.45,pitchDeg:-5,fov:66,w:1310,hgt:780},
  {id:"dormBedTurn",x:95.83,z:67.53,yaw:312,h:12,pitchDeg:-48,fov:62,w:1310,hgt:780},
  {id:"gardenEdge",x:76.4,z:-46.28,yaw:62,h:1.54,pitchDeg:-10,fov:67,w:1480,hgt:860},
  {id:"trackGarden",x:54,z:-47,yaw:87,h:5.5,pitchDeg:-6,fov:60,w:1480,hgt:860},
  {id:"teacherGarden",x:-88,z:-46,yaw:305,h:26,pitchDeg:-35,fov:63,w:1480,hgt:860},
  {id:"countyEast",x:297,z:-282,yaw:221,h:193,pitchDeg:-32,fov:51,w:1640,hgt:974},
  {id:"countyWest",x:-375,z:365,yaw:43,h:223,pitchDeg:-34,fov:53,w:1640,hgt:974},
  {id:"dongxuLane",x:135.5,z:-173.5,yaw:129,h:32,pitchDeg:-28,fov:60,w:1560,hgt:900},
  {id:"dongxuGate",x:175.6,z:-74.4,yaw:22,h:2.2,pitchDeg:10,fov:67,w:1560,hgt:900},
  {id:"northTeachers",x:-228.25,z:-43.31,yaw:49,h:2.25,pitchDeg:17,fov:72,w:1440,hgt:900},
  {id:"northArt",x:50.3,z:-113.1,yaw:9,h:2.8,pitchDeg:14,fov:58,w:1600,hgt:900},
  {id:"southRotunda",x:7.8,z:122.6,yaw:231,h:2.15,pitchDeg:22,fov:72,w:1440,hgt:900},
  {id:"southCourt",x:-10.5,z:119.2,yaw:251,h:2.3,pitchDeg:18,fov:68,w:1440,hgt:900},
  {id:"dormPorch",x:46.6,z:-8.38,yaw:104,h:1.83,pitchDeg:12,fov:66,w:1440,hgt:900},
  {id:"dormCourt",x:84.48,z:15.2,yaw:268,h:2.27,pitchDeg:3,fov:68,w:1440,hgt:900},
  {id:"avenueNorth",x:97.2,z:-24.6,yaw:179,h:1.78,pitchDeg:7,fov:62,w:1440,hgt:900},
  {id:"avenueSouth",x:73,z:95.6,yaw:87,h:1.96,pitchDeg:2,fov:64,w:1440,hgt:900},
  {id:"officeTurn",x:-6.8,z:18.9,yaw:224,h:2.25,pitchDeg:-9,fov:60,w:1440,hgt:900},
  {id:"westPorch",x:-58.8,z:15.1,yaw:282,h:1.93,pitchDeg:0,fov:59,w:1440,hgt:900},
  {id:"academicCourt",x:-21.4,z:41.8,yaw:292,h:17.7,pitchDeg:-17,fov:62,w:1440,hgt:900},
  {id:"officeCourt",x:-2.5,z:5.2,yaw:166,h:14.8,pitchDeg:-14,fov:62,w:1440,hgt:900},
  // 1) 鸟瞰总览（复刻用户发来截图角度：从东北俯看小树林+东坡湖+荷花池+湖心亭+东坡亭+南湖）
  { id: "01_overview_lake_grove",   x: -92.0,  z: -48.0, yaw: 218.0, h: 36.0, pitchDeg: -26.0, fov: 56, w: 1280, hgt: 720 },
  // 2) 小树林内部望田汉亭+石碑+远处音乐亭（对应实拍机位 -112.5, -3.2 朝北）
  { id: "02_grove_tianhan_music",   x: -112.6, z: 2.5,   yaw: 354.0, h: 2.6,  pitchDeg: 5.0,   fov: 62, w: 1280, hgt: 720 },
  // 3) 音乐亭近景+拱门+棕竹+鹅卵石环路
  { id: "03_music_pavilion_ring",   x: -115.2, z: -18.8, yaw: 342.0, h: 2.5,  pitchDeg: 4.0,   fov: 62, w: 1280, hgt: 720 },
  // 4) 沿湖路望荷风拂柳亭+两座小拱桥+毛石挡土墙+陶红宝瓶柱（对应实拍 -122, 16 朝西南）
  { id: "04_lake_east_hefeng",      x: -120.0, z: 22.0,  yaw: 242.0, h: 2.5,  pitchDeg: 2.0,   fov: 64, w: 1280, hgt: 720 },
  // 5) 荷花池+柳堤斜卧垂柳+荷风亭/文化墙（对应航拍 DJI_0314 视角）
  { id: "05_lotus_willow_causeway", x: -124.0, z: 42.0,  yaw: 198.0, h: 8.5,  pitchDeg: -12.0, fov: 62, w: 1280, hgt: 720 },
  // 6) 东坡亭+扁舟亭正面+南洋杉+苏轼坐像（对应航拍 DJI_0298 视角）
  { id: "06_dongpo_bianzhou_front", x: -158.0, z: 118.0, yaw: 356.0, h: 12.0, pitchDeg: -20.0, fov: 62, w: 1280, hgt: 720 },
  // 7) 东坡石拱桥+南岸红雕塑+桥南相连南湖
  { id: "07_dongpo_bridge_south",   x: -136.0, z: 100.0, yaw: 205.0, h: 4.5,  pitchDeg: -6.0,  fov: 64, w: 1280, hgt: 720 },
  // 8) 东北角沙坑双杠/单杠/攀爬云梯健身区
  { id: "08_fitness_sandpit",       x: -68.5,  z: -45.5, yaw: 306.0, h: 2.4,  pitchDeg: -4.0,  fov: 62, w: 1280, hgt: 720 },
  // 9) 东坡桥俯瞰+桥南相连南湖全景
  { id: "09_bridge_south_overview", x: -158.0, z: 132.0, yaw: 315.0, h: 16.0, pitchDeg: -22.0, fov: 64, w: 1280, hgt: 720 },
  // 10) 复刻用户 QA 截图视角：俯瞰荷风岛 + 四座小拱桥 + 宽绿荫长堤 + 柳堤 + 图书馆白栏杆南花园
  { id: "10_user_qa_causeway_view", x: -155.0, z: -24.0, yaw: 184.0, h: 26.0, pitchDeg: -30.0, fov: 58, w: 1280, hgt: 720 },
  // 11) 复刻用户红圈楼梯实拍正面 (TWpCV050)：站在环湖路低位 (-0.95m) 人眼视角 (+1.6m → h=0.65) 正对 5 级双坡道石阶，左灰顶毛石墙+绿篱，右红顶毛石墙！
  { id: "11_user_grove_stairs",     x: -120.4, z: 24.2,  yaw: 70.0,  h: 0.65, pitchDeg: 1.0,   fov: 62, w: 1280, hgt: 720 },
  // 12) 复刻用户发来图2机位：沿下沉环湖路 (-0.95m) 人眼高度 (h=0.65) 向南看左侧高大毛石挡土墙+绿篱、右侧湖面与湖心亭
  { id: "12_user_lake_east_check",  x: -126.2, z: -5.4,  yaw: 193.0, h: 0.65, pitchDeg: -2.0,  fov: 62, w: 1280, hgt: 720 },
  // 13) 复刻用户发来图1机位：站在二教西步行道朝北看，验证小树林与二教完全齐平无突起！
  { id: "13_user_t2_west_flush",    x: -93.8,  z: 36.0,  yaw: 4.0,   h: 1.7,  pitchDeg: 0.0,   fov: 60, w: 1280, hgt: 720 },
  // 14) 复刻 DJI_0428_f3 视角：从二教西侧高地顺笔直步道往西西南直望湖心亭（验证左右双框同高+楼梯直对水面路）
  { id: "14_walkway_to_hefeng",     x: -96.5,  z: 17.5,  yaw: 255.0, h: 1.8,  pitchDeg: -4.0,  fov: 60, w: 1280, hgt: 720 },
  // 15) 复刻实拍 TWpCVE50 视角：站在下沉环湖路 (-0.95m) 楼梯南侧人眼视角 (h=0.65) 向南望，验证左侧红砖压顶毛石墙与右侧荷花池/栏杆
  { id: "15_south_rubble_lotus",    x: -117.6, z: 26.5,  yaw: 198.0, h: 0.65, pitchDeg: -2.0,  fov: 62, w: 1280, hgt: 720 },
  // 16) 俯瞰整个小树林 + 环湖路下沉高差 + 红圈楼梯 + 下框林地 + 东南主路衔接
  { id: "16_elevation_aerial",      x: -136.0, z: 8.0,   yaw: 132.0, h: 14.0, pitchDeg: -24.0, fov: 62, w: 1280, hgt: 720 },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const port = 8123;
const base = `http://127.0.0.1:${port}`;
let serverChild = null;

try {
  const up = async (u) => {
    try { const c = new AbortController(); const t = setTimeout(() => c.abort(), 2000); const r = await fetch(u, { signal: c.signal }); clearTimeout(t); return r.ok; } catch { return false; }
  };
  if (!(await up(`${base}/index.html`))) {
    serverChild = spawn(process.execPath, ["tools/scene/qa/serve.mjs", String(port)], { cwd: path.resolve(HERE, "../.."), stdio: "ignore", windowsHide: true });
    const deadline = Date.now() + 20000;
    while (Date.now() < deadline && !(await up(`${base}/index.html`))) await sleep(350);
  }

  const browser = await chromium.launch({
    channel: "msedge",
    headless: true,
    args: ["--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"],
  });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 300)); });
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 300)));

  if(process.argv.includes("--preview")){
    await page.route("**/models/campus.glb.gz.js*",route=>route.fulfill({
      path:path.join(HERE,"out",library?"library.js":"lake.js"),contentType:"application/javascript",
    }));
  }
  await page.goto(`${base}/index.html`, { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.waitForFunction(() => window.__CAMPUS__ && window.__CAMPUS__.ready === true, null, { timeout: 180000 });
  await sleep(400);

  await page.evaluate(() => {
    document.querySelectorAll("#loader, .pop-panel, .radar, .key-hint, .labels, #ui, .world-pins").forEach((el) => (el.style.display = "none"));
    const w = window.__HEPU_SCENE__?.world;
    if (w && w.setTime) w.setTime("day");
  });

  const only=process.argv.find(a=>a.startsWith("--only="))?.slice(7).split(",");
  const views=library?libraryViews:[...EXTRA,...(process.argv.includes("--survey")?SURVEY:[]),...SHOTS];
  for (const s of views) {
    if(only && !only.includes(s.id))continue;
    const url = await page.evaluate((s) => {
      const world = window.__HEPU_SCENE__.world;
      const cam = world.camera;
      const yaw = (s.yaw * Math.PI) / 180;
      const pitch = ((s.pitchDeg ?? 0) * Math.PI) / 180;
      cam.fov = s.fov;
      cam.aspect = s.w / s.hgt;
      cam.updateProjectionMatrix();
      cam.position.set(s.x, s.h, s.z);
      cam.rotation.order = "YXZ";
      cam.rotation.set(pitch, -yaw, 0);
      cam.updateMatrixWorld(true);
      world.renderer.setSize(s.w, s.hgt, false);
      world.renderer.render(world.scene, cam);
      return world.renderer.domElement.toDataURL("image/png");
    }, s);
    fs.writeFileSync(path.join(OUT, `${s.id}.png`), Buffer.from(url.replace(/^data:image\/png;base64,/, ""), "base64"));
    console.log(`[shot] ${s.id}`);
  }
  if(process.argv.includes("--walk-dorm-beds")){
    const misses=await page.evaluate(()=>{
      const w=window.__HEPU_SCENE__.world,cam=w.camera,misses=[];
      w.clearSelection();
      function check(x,z,open){
        w.setMode("orbit");
        cam.position.set(x,3,z);
        w.setMode("walk");
        const [px,,pz]=w.getState().walkPosition;
        const stays=Math.hypot(px-x,pz-z)<.03;
        if(stays!==open)misses.push({x,z,open});
      }
      for(let i=0;i<=35;i++){
        const t=i/35;
        check(91,54.35+8.4*t,false);
        check(89.9,27.85+17.9*t,false);
        check(83.3+7.57*t,62.25,false);
        check(75.4+8.8*t,63.25,false);
        check(93.85,28+37*t,true);
      }
      return misses;
    });
    console.log("[dorm-bed] unexpected walk positions",misses);
    if(misses.length)process.exitCode=1;
  }
  for(const route of ["--walk-shore","--walk-terrace"]){
    if(!process.argv.includes(route))continue;
    const routes=await page.evaluate(({terrace,tree,top})=>{
      const w=window.__HEPU_SCENE__.world,cam=w.camera;
      w.clearSelection();
      const results=[];
      function sample(x,z,expected){
        w.setMode("orbit");
        cam.position.set(x,3,z);
        w.setMode("walk");
        const [px,actual,pz]=w.getState().walkPosition;
        if(Math.abs(actual-expected)>0.025||Math.hypot(x-px,z-pz)>0.03)
          results.push({x,z,expected,actual,at:[px,pz]});
      }
      if(!terrace)for(const [x,z,dx,dz] of [[-117.487,22.946,0.9737,-0.228],[-103.335,58.955,0.9645,-0.2642]]){
        for(const u of [-1.52,0,1.52,-0.62,0.62]){
          for(let i=0;i<8;i++){
            const d=(i+0.5)*0.37;
            const t=Math.min(1,Math.abs(u)===0.62?d/2.59:i/6);
            sample(x+d*dx-u*dz,z+d*dz+u*dx,-1.22+1.32*t);
          }
        }
      }
      for(const [x,z,y] of [[-126.3,-50,-0.5675],[-126.8,-42.5,-1.22],[-129.8,-12.1,-1.22],
        [-110.6,45.7,-1.22],[-102.1,74,-1.22],[-100.4,91,-1.22],[-100.4,95.25,-0.57]])sample(x,z,y);
      if(!terrace)return results;
      // 从圆树池湖侧绕过，经过方树穴和石凳之间，再接回主路。
      const path=[[-103.8,90.4],...Array.from({length:7},(_,i)=>{
        const angle=i*Math.PI/12;
        return [tree.x-(tree.r+.59)*Math.sin(angle),tree.z-(tree.r+.59)*Math.cos(angle)];
      }),
        [-110.4,91.94],[-115.1,92.43],[-120.4,93.14],[-124.15,93.45],[-129,94.57],[-130,96.7]];
      for(let j=1;j<path.length;j++){
        const [x,z]=path[j-1],[u,v]=path[j];
        for(let i=0;i<12;i++)sample(x+(u-x)*i/12,z+(v-z)*i/12,top);
      }
      sample(-130,97.4,.082);
      return results;
    },{terrace:route==="--walk-terrace",tree:terraceTrees[0],top:terraceY});
    console.log("[walk] failures:",routes.length,JSON.stringify(routes));
    if(routes.length)process.exitCode=1;
  }
  console.log(`[done] console errors: ${errors.length}`, errors);
  if(errors.length)process.exitCode=1;
  await browser.close();
} finally {
  if (serverChild) serverChild.kill();
}
