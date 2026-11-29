> **⚖️ 版权与使用边界声明（必读）**
> - **品牌与原创署名**：**RJ汐灵™ · TideSoul Studio** 由 **我不叫RJ**（GitHub: `huanglang851-hash`）独立研发并首发开源，**Copyright © 2026 我不叫RJ 保留所有权利**。
> - **许可限制**：本仓库（v1.9.06 社区存档版）采用 **署名-非商业性使用-相同方式共享（CC BY-NC-SA 4.0）** 协议。**欢迎个人玩家自由二次开发与深度魔改，但任何修改、二次分发或架构借鉴必须显著保留原作者「我不叫RJ」及「RJ汐灵™ · TideSoul Studio」署名，且严禁未经书面授权用于任何商业售卖、付费定制或闭源商业产品。**
> - **商业版区别**：企业级与全功能桌面端 **《RJ汐灵™ · TideSoul Studio V2.0》** 已转向完全闭源独立演进，如需商业授权请联系作者 **我不叫RJ**。

# Dafeiyu-QQ-Agent · 双核轻量多模态 QQ 智能体框架

[![License: CC BY-NC-SA 4.0](https://shields.io)](./LICENSE) [![Node.js](https://shields.io)]() [![OneBot](https://shields.io)]() [![VRAM Safe](https://shields.io)]()

> **致全网开发者与折腾党**：本项目 **面向个人开发者非商业开源（CC BY-NC-SA 4.0 协议）**，零隐藏加密、零硬编码绑定。欢迎任何开发者 Fork、魔改、拆解，用这套底层代码去嫁接你自己的角色、工作流或生态插件，创造属于你自己的数字生命！

---

## 🌟 为什么选择这套架构？（独创路线亮点）

市面上大多数本地 AI 伴侣项目容易陷入三个痛点：**上下文滚雪球导致 Token 爆炸**、**本地大模型与生图抢显卡导致爆显存（OOM）**、以及**固定台词机械生硬**。本项目走出了一条全新的轻量旁路架构：

1. **双轨轻量会话调度（省 ~80% Token）**：DSH 主会话窗口 100% 留给主人，QQ 外部私聊走「用完即焚轻量请求 + 短期滑动缓冲」，上下文永不膨胀。
2. **单卡显存潮汐双核切换（`auto-model-switcher.mjs`）**：自动检测 Windows 键鼠闲置状态--**人在电脑前自动切轻量 8B**（秒回不卡游戏/工作），**人离开或锁屏自动切满血 30B** 深度思考，且切换前主动探测生图队列礼让显卡。
3. **零代码外挂纯文本改人格（`persona.txt`）**：无需懂编程，修改 `persona.txt` 保存即刻热更新角色性格与说话风格，留空秒回默认配置。
4. **硬件级安全沙盒与防爆显存联合锁**：
   - **按次口语授权**：借电脑画图或看屏幕均需主人当下口语同意，用完即焚并自动清理进程树释放显存。
   - **离线禁装插件隔离**：拉起 ComfyUI 时强制注入离线环境变量（`PIP_NO_INDEX=1` / `COMFYUI_DISABLE_MANAGER=1` / `HF_HUB_OFFLINE=1`），绝不触碰系统目录或私装插件。
   - **跑图双边防爆锁（`isDrawing`）**：ComfyUI 渲染期间自动暂停 QQ 并发推理与后台生活巡检，24GB 单卡（如 RTX 3090）跑复杂精修工作流也稳如磐石。
5. **生活插件只读同源 + 独立脱机双模**：可 100% 只读同步 `dsh-dafeiyu-life` 的实时情绪与浏览足迹，未装生活插件时亦可独立脱机满血运行。

---



### 🧠 核心双脑异构总线架构图 (24GB 单卡潮汐调度)

```mermaid
flowchart LR
    IN([QQ输入<br/>图/文/追问]) --> V{30B视觉小脑<br/>纯客观识图分拣}
    V -- 自拍 --> S1[(my_selfies<br/>空间配图池)]
    V -- 杂图 --> S2[(misc_pics<br/>隔离防泄露)]
    S1 & S2 --> BUS
    IN -- 纯文 --> BUS
    BUS[[统一7秒防抖总线<br/>上下文合并+折叠]] --> IDLE{5分钟静置检测}
    IDLE -- 人在 --> B8[8B人格大脑<br/>毫秒级秒回]
    IDLE -- 人走 --> B30[30B深度大脑<br/>记忆整理构思]
    B8 & B30 --> OUT{唯一出口仲裁<br/>严格二选一}
    OUT --> TTS([CosyVoice2语音])
    OUT --> TXT([QQ分段气泡])
    OUT --> QZ([QQ/B站动态])
```

## ⚡ V1.9.05 最新升级：大小模型严格分工与单一出口总线

为解决本地小模型在多模态聊天中容易出现的“图文抢答分裂、复读套话、其他截图误入空间相册”等痛点，本版重构了全链路推理流水线：

- **视觉小脑与人格大脑严格分工**：收到图片时先由 30B 视觉模型以第三方纯客观视角识别画面（严禁抢答说话），自动将角色自拍归档至 `my_selfies/`、外部截图/表情包归档至 `misc_pics/`，空间配图 100% 物理隔离防泄露。
- **7 秒统一防抖合并总线**：无论图文混发、还是先发图后 7 秒内慢悠悠打字追问，全部自动拼接为完整上下文后只触发**唯一一次**主推理与单一出口回复。
- **人在 8B 秒回 / 人走 30B 整理双脑潮汐**：实时探测 Windows 键鼠静置，人在活跃时走 8B 秒回不卡顿，离开满 5 分钟自动切入 30B 深度整理记忆与空间文案，24GB 单卡（如 RTX 3090）零爆显存丝滑运行。
- **原声克隆语音防复读 & 上下文记忆折叠**：取消固定套话压缩器，语音与文字严格二选一；历史视觉标签自动折叠，防止小模型多轮对话串台脑补。

## 🏗️ 双核底层架构拓扑图

```mermaid
flowchart TB
    subgraph UserLayer [交互与终端层]
        QQ[QQ 私聊 / 表情 / 语音 / 图片]
        WinIdle[Windows 键鼠闲置传感器]
    end

    subgraph CoreBridge [核心调度中枢 · zero-hardcode]
        Bridge[bridge.mjs 轻量事件中枢]
        Switcher[auto-model-switcher.mjs 显存潮汐守护]
        Config[(config.json 通用配置)]
        Persona[(persona.txt 热更新人格)]
    end

    subgraph LocalBackends [本地多模态推理与沙盒层]
        LMS[LM Studio / Ollama 8B <-> 30B]
        TTS[本地 HTTP TTS 克隆短语音]
        Comfy[ComfyUI 离线禁装插件沙盒]
        Screen[主屏视觉观察 · 敏感窗口熔断 + 阅后即焚]
    end

    subgraph LifeSync [只读生活同源层 · 可选]
        Life[(dsh-dafeiyu-life 状态与图库)]
    end

    QQ <-->|OneBot v11 WS| Bridge
    Config -.->|零硬编码加载| Bridge
    Config -.->|阈值与模型映射| Switcher
    Persona -.->|每轮热注入| Bridge
    WinIdle -->|每5秒检测闲置| Switcher
    Switcher -->|闲置切30B / 活跃切8B| LMS
    Comfy -.->|8188运行中礼让锁| Switcher
    Bridge <-->|用完即焚轻量请求| LMS
    Bridge <-->|严格文本/语音二选一| TTS
    Bridge -->|口语授权 + 防爆显存锁| Comfy
    Bridge -->|口语授权 + 物理粉碎删图| Screen
    Life -.->|100%只读情绪与软链接相册| Bridge
```

---

## 🚀 三步零代码修改快速部署

1. **初始化配置**：复制 `config.example.json` 重命名为 `config.json`，填入你的 `ownerQQ`、OneBot WS 地址、本地大模型 API 地址、ComfyUI 路径及工作流节点 ID。
2. **定制你的专属人格**：打开 `persona.txt`，用纯文本写下你希望 AI 扮演的角色设定（支持随时修改、保存即热更新）。
3. **一键启动**：
   - 双击 `start.bat` 启动 QQ 多模态桥接中枢；
   - （可选）双击 `start-switcher.bat` 启动人在 8B / 人走 30B 显存潮汐自动切换器。

---

## 📖 进阶指南与自由二开

- **ComfyUI 工作流链接与节点查找**：在 ComfyUI 开启 `Dev mode` -> 导出 `Save (API Format)` 为 `workflow.json` -> 将正向提示词节点与最终精修输出节点 ID 填入 `config.json` 即可。
- **详细协议、原生/可适配插件清单与本地推理软件适配（LM Studio / Ollama / vLLM）**：请参阅 [桥接架构与使用说明.md](./桥接架构与使用说明.md)。
- **自由修改与再分发**：本项目采用 **MIT License** 免费开源，你可以自由修改源码、接入任意新工具或集成到你自己的项目中，无需任何授权费用。

---

## 🤝 致谢与生态兼容声明

- **独立开源架构**：本项目为独立编写的本地大小模型多模态桥接框架，代码采用非商业性使用协议（CC BY-NC-SA 4.0）开源，欢迎个人玩家二次魔改，严禁未授权商用。
- **生态互操作性致谢**：感谢 [NapCatQQ](https://github.com)、[LM Studio](https://lmstudio.ai)、[CosyVoice](https://github.com) 以及本地桌面宠生态（如 DSH 生活模块）提供的标准本地接口联动能力。
- **版权与合规说明**：本仓库仅包含原创桥接调度逻辑与文档，**不包含任何第三方闭源插件源码、商业立绘图片或参考音频素材**。请使用者自行配置合法的本地模型与个人原创/获授权角色素材。
