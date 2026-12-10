# AI Coach

**[项目介绍与公开演示](https://tiandee0801-stack.github.io/life-fitness-demo/)** · 面向海外 C 端的 AI 教练与运动健康咨询项目。

**[V1.4 实测对照](https://tiandee0801-stack.github.io/life-fitness-demo/#v14-comparison)** 展示用户更正器械后，Coach 如何保留力量目标并刷新候选动作。完整应用、运行说明和本机测试记录见 [AI Coach V1.4 产品源码](https://github.com/tiandee0801-stack/ai-coach-mvp/tree/v1.4.0)。

公开页面包含 2026 年的合成样例交互、真实本地模型运行回放，以及训练总结的 Bad Case 修订记录。[英文 Coach 场景](https://tiandee0801-stack.github.io/life-fitness-demo/#english-coach)使用固定样例，可查看补问、专业边界、无适用知识，以及两种有依据的角色回答。支持查阅运行版本与知识来源。[评测与问题回流](https://tiandee0801-stack.github.io/life-fitness-demo/#quality-evidence)提供可用时间误写成实际时长的修订证据和离线检查记录。

GitHub Pages 承载静态回放。英文场景无输入采集、无实时模型调用。[英文 Coach 本地复测示例](examples/english-coach/)可运行离线规则，并可按说明配置 Qwen 后复测真实调用。

## 早期互动展示

[AI Coach 早期交互演示](https://tiandee0801-stack.github.io/life-fitness-demo/showcase.html)是 2026 年居家健身产品实践，展示训练档案、弯举样例、练后反馈和历史记录。档案与示例反馈保存在当前浏览器，自选视频仅本机预览。讲解、骨架和计数来自预设样例，摄像头和模型能力可通过下面的本地版体验。

1. 在「目标」保存演示档案，在「训练」打开 Coach，查看流程讲解。
2. 点击「播放完整流程样例」，查看原创几何动画和同步骨架。
3. 保存感受，在「历史」回看。「设置」可以导出或清空浏览器演示数据。

## 本地版（早期训练演示）

`server.py` 是仅绑定 `127.0.0.1` 的单人服务；不应直接暴露到公网。Python 3.11+，另需 ffmpeg/ffprobe、rtmlib、onnxruntime、opencv-python、numpy；本地 Coach 当前使用 Apple Silicon 的 mlx-lm。模型需自行下载并核对上游许可证。

关键模型文件：
- YOLOX：`yolox_nano_8xb8-300e_humanart-40f6f0d0.onnx`
- RTMPose：`rtmpose-s_simcc-body7_pt-body7_420e-256x192-acd4a1ef_20230504.onnx`
- Coach：`mlx-community/Qwen3-4B-Instruct-2507-4bit`

配置环境变量后运行（路径用自己的实际位置替换）：

```sh
export LF_POSE_MODELS=/path/to/pose-models
export LF_MODEL_PATH=/path/to/Qwen3-4B-Instruct-2507-4bit
export LF_MEDIA_TOOLS=/path/to/ffmpeg-bin
export LF_FFPROBE=/path/to/ffmpeg-bin/ffprobe
export LF_COACH_PYTHON=/path/to/coach-env/bin/python
export LF_VISION_PYTHON=/path/to/vision-env/bin/python
python3 server.py --port 8844
```

打开 `http://127.0.0.1:8844/mobile.html`。模型未配置时会明确报错，不伪造模型结果。当前首版仅观察弯举，录制后分析；Coach 不读取视频结果自动调整训练安排。计数不表示动作标准或训练有效性。

## 目录与检查

- `docs/`：项目主页、公开回放与早期互动展示，无服务端依赖。
- `examples/english-coach/`：公开合成场景与可独立运行的英语 Coach 文本验证。
- `dist/`：本地完整服务的网页。
- `engine/`：Coach、姿态观察、周期计数。
- `data/knowledge.json`：带来源的公开资料卡。
- `tests/`：接口、规则、计数与媒体边界检查；依赖不全时部分测试会跳过。

```sh
python3 -m unittest discover -s tests
python3 -m http.server 8850 --bind 127.0.0.1 --directory docs
```

第二条命令仅预览 Pages 版本。项目未进行大规模真实视频准确率或用户效果评测。

## 来源

参考 [Good-GYM](https://github.com/yo-WASSUP/Good-GYM) 的手机界面及角度计数思路；网页为独立重建，非官方产品，未移植 iOS 源码。模型使用 [rtmlib](https://github.com/Tau-J/rtmlib) 与 [MMPose](https://github.com/open-mmlab/mmpose) 生态。版权与上游许可见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
