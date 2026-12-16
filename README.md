# 兴坪暮色

借助 AI 制作的程序化江景短片。群山、江雾、乌篷船和一盏船灯，从暮色走向月夜。

本仓库展示《兴坪暮色》纯画面版，画面中无题字和歌词，保留成片音轨。

[进入互动场景](https://pinacc640.github.io/river-showcase/) · [观看原成片](https://pinacc640.github.io/river-showcase/film.html) · [下载完整成片](https://github.com/pinacc640/river-showcase/releases/download/v1.0.0/River_Final.mp4) · [查看源码](source/)

## 互动体验

![浏览器实时互动场景](assets/interactive.jpg)

首页沿用原作品的山体图层、乌篷船模型和水面着色器，支持拖动构图、滚轮缩放、右键平移，以及暮色船灯、近看乌篷、月夜江面、群山远眺四种景别。

这是分层景观交互，山体使用原项目的预计算图层，观察范围受限，无法绕到山体背面。水面、云雾与船灯实时变化。网页不另行播放原片配乐。

鼠标拖动调整视角，滚轮或 ＋ / − 缩放，右键拖动平移。WASD 移动、Q / E 升降，空格暂停动画，R 或“复位”返回初始位置。手机支持单指拖动、双指缩放与平移，也可通过景点菜单快速移动。

需要支持 WebGL 2 的现代浏览器，推荐开启硬件加速。深海与街道还需要浮点渲染支持。首次加载需下载网格与贴图，速度取决于网络和设备。性能不足可选择“流畅”画质，手机默认使用流畅画质。不支持实时场景时仍可观看原成片。

本地预览可在仓库根目录运行 `python -m http.server 8000`，然后打开 `http://localhost:8000`。网页无需安装前端依赖，`web/` 保存交互代码、着色器与导出资源，`source/` 保留原渲染源码。

上图为浏览器实时截图，下方图片为原成片截图。

![江景全景](assets/cover.jpg)

## 画面

### 乌篷船与江雾

![乌篷船与江雾](assets/boat.jpg)

### 山水暮色

![山水暮色](assets/river.jpg)

### 月夜江面

![月夜江面](assets/night.jpg)

## 作品信息

| 项目 | 内容 |
| --- | --- |
| 展示版本 | 《兴坪暮色》纯画面版 |
| 分辨率 | 1920 × 816 |
| 时长 | 约 3 分 7 秒 |
| 渲染方式 | Python、ModernGL、GLSL |
| 视频保存 | GitHub Release |

原成片展示图直接截取自发布的最终成片。仓库只收录选定版本的渲染文件与素材。

## 源码与运行

`source/` 保存本地最新精修的 `moon.py`、着色器、船体模型代码、山体与岸线贴图及节奏数据。

需要 Python、支持 OpenGL 4.3 的显卡，以及带 `h264_nvenc` 的 FFmpeg。进入 `source` 目录后安装依赖并生成分镜预览。

```sh
python -m pip install -r requirements.txt
python moon.py preview
```

需要自行提供可使用的配乐，以下命令会生成 `clean.mp4`。

```sh
python moon.py render /path/to/music.m4a
```

这里保存的是精修渲染源码。发布的《兴坪暮色》成片还包含本地后期处理，运行脚本不保证逐帧复现发布视频。本次完成了源码语法检查，尚未在干净环境完成全片重渲染。

## 素材说明

山体轮廓使用 Mapzen Terrain Tiles / Skadi 的 N24E110 高程数据，局部石纹、林地、塔、船与光照由程序构建，水位及太阳轨迹按镜头构图调整。

- [地形数据](https://s3.amazonaws.com/elevation-tiles-prod/skadi/N24/N24E110.hgt.gz)
- [地形数据署名说明](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)

成片配乐来自制作时使用的原片音轨，相关权利归各自权利人。未为整个项目授予统一的开源或素材再分发许可。
