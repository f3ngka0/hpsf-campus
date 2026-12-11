<div align="center">
  <img src="favicon.svg" width="64" height="64" alt="合师漫游图标" />
  <h1>合师漫游</h1>
  <p>基于 Three.js 的合浦师范学校三维校园静态展示站，支持在线浏览与本地离线打开。</p>
  <p>
    <a href="https://f3ngka0.github.io/hpsf-campus/"><img src="https://img.shields.io/badge/Demo-GitHub_Pages-2e614c?style=flat-square" alt="GitHub Pages 在线访问" /></a>
    <img src="https://img.shields.io/badge/Engine-Three.js_WebGL-3b6e5c?style=flat-square" alt="Three.js WebGL" />
    <img src="https://img.shields.io/badge/3D_Model-3.82_MB-4b7a5e?style=flat-square" alt="3D 模型体积 3.82 MB" />
    <img src="https://img.shields.io/badge/Offline-file%3A%2F%2F-5c7c66?style=flat-square" alt="支持 file:// 离线打开" />
    <a href="https://github.com/f3ngka0/hpsf-campus/stargazers"><img src="https://img.shields.io/github/stars/f3ngka0/hpsf-campus?style=flat-square&amp;color=b88a44" alt="GitHub Stars" /></a>
  </p>
  <p>
    <a href="https://f3ngka0.github.io/hpsf-campus/">在线访问</a> |
    <a href="#核心功能">核心功能</a> |
    <a href="#操作方式">操作方式</a> |
    <a href="#离线浏览与独立编辑">离线与编辑</a> |
    <a href="#静态部署与目录">部署说明</a>
  </p>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/hero-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="docs/screenshots/hero-light.png" />
    <img src="docs/screenshots/hero-light.png" alt="合师漫游三维校园界面预览" width="100%" />
  </picture>
</div>

> [!IMPORTANT]
> 本项目为非官方社区纪念项目，与合浦师范学校及任何第三方地图或云服务商无隶属关系；三维校园场景依据参考图纸与校园照片重建，仅用于校园风貌浏览与纪念，不构成正式测绘成果。项目按现状（AS IS）提供，不作任何明示或默示担保。展示页完全在本地浏览器运行，不内置公共账号、不包含抓包或自动化采集逻辑；协作编辑页仅面向持有效邀请链接的受邀维护者。如涉及内容或图片权益问题，请通过 [GitHub Issues](https://github.com/f3ngka0/hpsf-campus/issues) 联系处理。

## 核心功能

- **三维校园模型**：包含东校门、中山图书馆、东坡亭、东坡井、教学楼、办公楼、综合楼、实训楼、艺术楼、体育馆、露天舞台、运动场、宿舍与东坡湖等校园建筑与景观。模型采用 Meshopt 压缩与空间分块裁剪，单包体积 3.82 MB。
- **开放世界圆形雷达**：左上角固定北向圆形小地图实时显示相机位置与扇形视野方向，外圈集成回正北按钮与全屏校园总览图入口，点击地标圆点可直接飞往对应建筑。
- **轻量化 3D 地标**：楼宇顶部显示圆点与无框文字标识，镜头移动或缩放时自动淡出避让，远景重叠地标自动收缩为圆点并在悬停时展开，可在设置中开关。
- **昼夜光影与自适应界面**：点击地图旁圆形光影按钮可在午后晴空与暮色黄昏之间切换，界面毛玻璃色调同步适配当前光线。
- **记忆卡片与时光相册**：点击任意地标弹出对应建筑的实景照片、校园简介与上一站/下一站切换；设置菜单内的时光相册按 6 个章节收录 601 张校园实景 AVIF 照片，支持全屏灯箱预览与左右翻页。
- **自动漫游与留影明信片**：设置菜单内提供 12 处地标自动巡游、一键回到全景、纯净三维画面 PNG 留影导出与全屏切换。

## 操作方式

### 桌面端

| 操作 | 方式 |
| --- | --- |
| 水平移动 | `WASD` 或方向键（按住 `Shift` 加速，速度随镜头高度自适应） |
| 旋转视角 | 鼠标左键拖动 |
| 平移视角 | 鼠标右键拖动 |
| 缩放视角 | 鼠标滚轮 |
| 展开校园总览图 | 按 `M` 或点击雷达右下角展开按钮 |
| 回正北 | 点击雷达顶部 `N` 按钮 |
| 关闭浮层 / 卡片 | 按 `Esc` |

### 移动端

| 操作 | 方式 |
| --- | --- |
| 水平移动 | 左下虚拟摇杆（无人机双摇杆模式，支持与右摇杆同时操作） |
| 旋转与俯仰视角 | 右下虚拟摇杆 |
| 缩放视角 | 双指捏合 |
| 定位地标 | 点击左上角雷达圆点、全屏总览图或 3D 建筑地标 |

## 离线浏览与独立编辑

### 纯净展示页（`index.html`）

展示页不依赖构建工具或本地服务器，将整个仓库下载到本地后，直接用现代浏览器双击根目录的 `index.html` 即可通过 `file://` 离线打开。移动或复制站点时需保留同目录下的 `assets/`、`data/`、`models/`、`photos/`、`textures/` 文件夹。

### 独立协作编辑页（`edit.html`）

展示模式与协作编辑已分离为两个独立入口：

- `index.html` 仅保留纯展示功能，不包含编辑入口。
- `edit.html` 负责加载 `assets/editor-collaboration.js`，用于受邀维护者调整植物、设施与道路布局，并承接 `#/edit/invite/<token>` 邀请链接。
- 访问旧版 `index.html#/edit/invite/<token>` 链接时会自动跳转至 `edit.html` 对应地址。
- 协作编辑依赖 HTTP/HTTPS 环境与后端服务，离线 `file://` 仅用于展示浏览。

## 静态部署与目录

本仓库直接存放完整静态站点产物。推送至 `main` 分支后，`.github/workflows/pages.yml` 使用 Node.js 22 执行 `scripts/deployment-sync.mjs` 完成版本写入、数据哈希校验与站点组装，并发布至 GitHub Pages：

```sh
node scripts/deployment-sync.mjs stage-site --output .pages-site
```

如需在 Pages 发布完成后通知协作后端同步已发布版本，可在仓库 Secrets 中配置 `SUPABASE_DEPLOYMENT_SYNC_URL` 与 `DEPLOYMENT_SECRET`；未配置时自动跳过同步，不影响静态站点发布。

```text
index.html                   纯净校园展示页入口
edit.html                    独立协作编辑页入口
favicon.svg                  站点图标
scene-manifest.json          发布提交标识、布局哈希与版本号
assets/
  campus-engine.js           Three.js 渲染核心、Meshopt 解码、空间查询与视角控制
  showcase-ui.js             展示页交互（雷达、记忆卡片、时光相册、双摇杆）
  showcase.css               昼夜自适应毛玻璃样式与移动端适配
  collab-host.js             独立编辑页宿主引导脚本
  collab-page.css            独立编辑页基础样式
  editor-collaboration.js    在线协作编辑模块
  noto-serif-sc-400.woff2    子集化衬线中文字体
data/                        压缩校园数据、道具模型包、场景索引与已发布编辑覆盖
models/campus.glb.gz.js      压缩后的校园三维主模型
photos/                      按区域归类的校园实景 AVIF 照片
textures/                    地面与场景贴图
editor-previews/             编辑器素材预览图
scripts/deployment-sync.mjs  GitHub Pages 校验与发布辅助脚本
docs/screenshots/            README 亮暗模式封面预览图（不打入 Pages 产物）
```
