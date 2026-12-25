# 圣诞 · 粒子空间 / Christmas Particle Space

从一片金色星尘开始。粒子写出 *Merry Christmas*，一道星光掠过，圣诞树随之亮起。圣诞老人从雪橇上挥手，提灯的小精灵在等两只驯鹿。旋转树身，找到五只藏着微缩世界的礼盒。

Gold dust gathers into *Merry Christmas*. A spark sweeps across the lettering and lights up the tree. Santa waves from his sleigh as a little elf holds a lantern for the two reindeer. Rotate it to discover five gifts, each with a miniature world inside.

## 在线体验 / Live Demo

**[点击体验圣诞树 / Open the Christmas Tree](https://billlongfl168.github.io/christmas-particle-space/)**

直接用现代浏览器打开即可，无需安装 Python、下载代码或注册 GitHub。使用手势时，选择右上角的「手势」并允许摄像头访问。

Open the link in a modern browser. No Python installation, source download or GitHub account is required. To use gestures, select 手势 (Gestures) and allow camera access.

[![圣诞树粒子渲染 / Christmas tree particle render](docs/christmas-preview.jpg)](https://billlongfl168.github.io/christmas-particle-space/)

*使用网页粒子着色器生成的离屏预览。在线版另有飘雪、星芒和操作控件。*  
*Offscreen preview rendered with the web particle shaders. The live page adds falling snow, star glints and interactive controls.*

## 项目介绍 / Overview

这是一个基于浏览器的交互式 3D 圣诞艺术项目。松针、树干、灯光、礼盒和场景物体通过粒子呈现，可使用鼠标、触控板或摄像头手势，支持旋转、缩放、开启礼盒和场景切换。

A browser-based interactive 3D Christmas artwork. Particles form the tree, lights, gifts and scene objects. Mouse, trackpad and hand controls support rotation, zoom, gift opening and transitions between worlds.

项目采用静态 HTML 与原生 JavaScript 模块，无需 npm 安装或构建。  
Built with static HTML and native JavaScript modules; no npm installation or build step is required.

## 五个礼盒世界 / Five Gift Worlds

| 预览 / Preview | 世界 / World | 内容 / Contents |
| --- | --- | --- |
| [![星光 / Starlight](docs/gift-1.jpg)](docs/gift-1.jpg) | 1 · 星光 / Starlight | 镶金折面星与悬浮晶体 / Gilded star with a floating crystal |
| [![雪村 / Snow Village](docs/gift-2.jpg)](docs/gift-2.jpg) | 2 · 雪村 / Snow Village | 雪顶木屋、环线列车与摇马 / Snowy cottages, a working railway and a rocking horse |
| [![雪林 / Snow Forest](docs/gift-3.jpg)](docs/gift-3.jpg) | 3 · 雪林 / Snow Forest | 雪景球里的雪人、挂霜松枝与飘雪 / A snowman and frost-covered firs inside a snow globe |
| [![钟楼 / Bell Tower](docs/gift-4.jpg)](docs/gift-4.jpg) | 4 · 钟楼 / Bell Tower | 双铜钟、走动的指针与钟摆 / Twin brass bells, moving clock hands and a pendulum |
| [![极光山谷 / Aurora Valley](docs/gift-5.jpg)](docs/gift-5.jpg) | 5 · 极光山谷 / Aurora Valley | 冰湖、山脊与缓缓起伏的极光 / A frozen lake beneath the mountains and shifting northern lights |

## 本地运行 / Run Locally

仅在需要下载代码并在自己的电脑上运行或修改时，使用以下步骤。在线体验无需这些准备。项目本身不依赖 Python；下面仅用 Python 3 启动本地 HTTP 服务器，也可使用其他静态文件服务器。浏览器需支持 WebGL；手势操作需要摄像头权限。  
Follow these steps only to run or modify the downloaded source on your own computer. They are not needed for the live demo. The project itself does not depend on Python; Python 3 is used below only to start a local HTTP server and can be replaced with another static file server. Use a WebGL-capable browser and grant camera permission for gestures.

```bash
git clone https://github.com/billlongfl168/christmas-particle-space.git
cd christmas-particle-space
python3 -m http.server 8000
```

打开 / Open: **http://localhost:8000/**

请通过 HTTP 服务器打开，不要直接双击 HTML：页面需要加载 JavaScript 模块、WASM 和手部识别模型。  
Use the HTTP server rather than opening the HTML file directly: the app loads JavaScript modules, WASM and a hand-tracking model.

本地摄像头使用 localhost；远程托管时请使用 HTTPS 并允许摄像头权限。  
Use localhost for local camera access. Remote hosting requires HTTPS and camera permission.

## 操作说明 / Controls

**鼠标与触控板 / Mouse & trackpad**

默认使用鼠标模式，无需开启摄像头。可点击右下角跳过开场，或在树景左下角重播。系统开启「减少动态效果」时会直接显示圣诞树。

Mouse mode is on by default. No camera is required. Skip the opening at the bottom right, or replay it from the bottom left in the tree scene. Reduced motion skips the opening.

| 操作 / Action | 鼠标或 Mac 触控板 / Mouse or Mac trackpad |
| --- | --- |
| 旋转 / Rotate | 按住拖动，或双指左右滑动 / Click and drag, or swipe horizontally with two fingers |
| 缩放 / Zoom | 双指捏合或张开、上下滚动，或使用鼠标滚轮 / Pinch, spread or scroll vertically, or use the wheel |
| 查看礼盒名称 / Identify a gift | 单击礼盒 / Click a gift once |
| 进入 / Enter | 双击礼盒 / Double-click a gift |
| 返回 / Return | 点击返回按钮、双击左下角礼盒或按 Esc / Click Back, double-click the lower-left gift or press Esc |
| 复位 / Reset view | 右下角复位按钮或双击空白处 / Use the bottom-right reset button or double-click empty space |

键盘也可操作。方向键旋转，`+` 和 `-` 缩放，`0` 复位，`1` 至 `5` 按上表顺序进入各个世界，`Esc` 跳过开场或返回。三指操作留给系统。

Keyboard shortcuts include arrow keys to rotate, `+` and `-` to zoom, `0` to reset, `1`–`5` to open the worlds in table order, and `Esc` to skip or return. Three-finger gestures remain available to the operating system.

**摄像头手势 / Camera gestures**

右上角选择「手势」，允许摄像头访问。让整只手入镜，先分开拇指与食指。切回「鼠标」会关闭摄像头。

Choose 手势 (Gestures) at the top right and grant camera access. Keep your whole hand in view with your thumb and index finger apart. Switching to 鼠标 (Mouse) stops the camera.

| 操作 / Action | 手势 / Gesture |
| --- | --- |
| 旋转 / Rotate | 捏合拖动或张掌左右移动 / Pinch and drag, or move an open palm sideways |
| 缩放 / Zoom | 未抓取时张开或合拢手掌 / Open or close your hand while not grabbing |
| 锁定缩放 / Lock zoom | 点击锁形按钮，或对准后捏合 / Click the lock or aim at it and pinch |
| 进入或返回 / Enter or return | 对准树上礼盒或左下角返回礼盒，快速捏合并松开两次 / Aim at a gift or the lower-left return gift and pinch and release twice in quick succession |

## 技术实现 / Technical Design

- **Blender Cycles** 用于离线渲染微粒受光贴图。网页实时绘制粒子，并从树的实际坐标中取样制作开场。  
  Blender Cycles baked the particle lighting texture. The browser renders the scene in real time and samples tree coordinates for the opening.
- **Three.js + GLSL**：粒子几何、着色、深度遮挡和场景渲染。  
  Particle geometry, shading, depth occlusion and scene rendering.
- **MediaPipe Hand Landmarker**：加载仓库内模型和运行时，在浏览器中识别手部关键点。  
  Uses the bundled model and runtime to detect hand landmarks in the browser.
- **礼盒预览 / Gift previews**：将内部世界渲染到纹理，显示在打开的礼盒内。  
  Internal worlds are rendered to textures displayed inside opened gifts.
- **场景过渡 / Scene transitions**：从礼盒预览逐渐扩展到完整世界，并支持返回。  
  Gift previews expand into full scenes, with a return transition.
- **自适应清晰度 / Adaptive resolution**  
  按设备像素比渲染，上限为 2.5 倍和 820 万像素。连续操作时若帧率持续偏低，暂时降低渲染分辨率。主场景运动停止约 450 毫秒后恢复高清。  
  Rendering follows the device pixel ratio, capped at 2.5× and 8.2 megapixels. If performance drops during sustained interaction, resolution decreases temporarily and returns to full quality about 450 ms after motion stops in the main scene.

## 重新生成礼盒模型 / Rebuilding the gift models

五个礼盒中的物体都由独立的三维粒子绘制。Blender 提供采样位置、朝向和受光数据。网页在打开礼盒时生成粒子，粒子之间保留空隙，各自写入深度。松针、山脊和湖面直接用程序生成。

Each gift draws its objects entirely with 3D particles. Blender provides sampling coordinates, orientation and lighting data. The browser generates the particles on opening a gift. Only individual grains write depth, leaving gaps between them. Fir needles, mountain ridges and the lake surface are procedural.

仅修改模型时需要 Blender。在项目根目录执行以下命令，可重新生成 `keepsakes.js`。已在 Blender 5.3.1 下测试。

Blender is only needed to edit the models. Run this from the project root to regenerate `keepsakes.js`. Tested with Blender 5.3.1.

```sh
blender -b --factory-startup --python-exit-code 1 -P tools/gifts.py
```

用 `node tools/check-particles.mjs` 可检查五个礼盒、雪橇和小精灵的绘制对象是否全部为粒子，并检查坐标是否有效。

Run `node tools/check-particles.mjs` to verify that the five gifts, sleigh and elf contain only point clouds with finite coordinates.

## 文件结构 / Project Structure

```text
index.html             主入口 / Main entry
immersive.html         备用入口 / Alternate entry
immersive.js           场景、摄像头与手势 / Scenes, camera and gestures
cosmos.js              星空采样与明暗还原 / Sky sampling and decoding
deep-sky.webp          深空背景 / 2880 × 1800 sky texture
overture.js            开场粒子与星光 / Opening particles and spark trail
materials.js           受光贴图与字形蒙版 / Lighting texture and lettering mask
winter.css             控件样式 / Controls
sleigh.js              圣诞老人、双鹿和雪橇 / Santa, reindeer and sleigh
elf.js                 提灯小精灵 / Lantern elf
keepsakes.js           采样与受光数据 / Sampling and lighting data
frost-fir.js           积雪松针 / Frosted fir needles
range.js               山脊与冰湖 / Mountain ridges and frozen lake
tools/                 Blender 建模与烘焙脚本 / Blender generation and baking scripts
christmas-worlds.js     五个礼盒世界 / Five gift worlds
particle-art.js        粒子材质与造型 / Particle materials and geometry
model/                 第三方运行时、模型和 WASM / Third-party runtime, model and WASM
.nojekyll              静态托管辅助文件 / Static hosting support
README.md              中英双语说明 / Bilingual documentation
LICENSE                原创项目代码许可证 / Original project code license
```

## 摄像头与隐私 / Camera and Privacy

摄像头仅在选择「手势」后申请。当前应用源码使用本地模型推理，没有实现录像上传；离开页面时会停止摄像头轨道。这些描述基于应用源码，不代表完整第三方依赖审计。

Camera access is requested only after selecting gesture mode. The application source performs local inference and does not implement video uploads. Camera tracks are stopped when leaving the page. This describes the application code, not a full audit of third-party dependencies.

## 常见问题 / Troubleshooting

- **摄像头无法启动 / Camera will not start**：检查权限、HTTPS 或 localhost，以及摄像头是否被其他应用占用。  
  Check permissions, HTTPS or localhost access, and whether another app is using the camera.
- **手势模型无法加载 / Model fails to load**：确保完整保留 `model/`，并通过本地服务器运行。  
  Keep the complete `model/` directory and run through a local server.
- **没有识别到手 / Hand not detected**：增加均匀光照，让整只手入镜，先分开拇指与食指。  
  Use even lighting, keep the whole hand visible and separate thumb and index finger first.
- **画面卡顿 / Low frame rate**：关闭其他占用 GPU 的页面，缩小窗口，并确认浏览器硬件加速已开启。  
  Close other GPU-heavy tabs, reduce window size and check browser hardware acceleration.

## 开发状态 / Development Status

部分环境下触控板会将捏合交给浏览器处理，此时可用双指上下滚动缩放。  
If your browser handles pinch gestures itself, use two-finger vertical scrolling to zoom.

欢迎提交问题或改进建议，并提供浏览器、设备、复现步骤及预期结果。  
Issues and improvements are welcome. Please include your browser, device, reproduction steps and expected behavior.

## 许可证 / License

本项目原创代码采用 [MIT License](LICENSE)。`model/` 下的第三方库、模型、WASM 及其他上游资源不因本许可证而被重新许可，仍适用各自上游条款；再分发时请保留并核对相关许可声明。

Original project code is licensed under the [MIT License](LICENSE). Third-party libraries, models, WASM and other upstream assets under `model/` are not relicensed by this license and remain subject to their respective upstream terms. Preserve and verify their license notices when redistributing.
