<div align="center">

# OpenDesign CoRouter for DSH

**模型接进来，额度看清楚。**

在 DeepSeek Harness 中使用 CoRouter 模型，分开查看套餐赠送窗口与钱包余额；桌面登录态优先，也能独立登录。

[![CI](https://github.com/KouzakiUmi/dsh-opendesign-corouter/actions/workflows/ci.yml/badge.svg)](https://github.com/KouzakiUmi/dsh-opendesign-corouter/actions/workflows/ci.yml)
[![DSH Core](https://img.shields.io/badge/DSH_Core-0.2.1--rc.3-64748b)](#兼容性)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D24.9-64748b)](#开发与构建)

[快速开始](#快速开始) · [功能预览](#功能预览) · [连接与凭据](docs/usage.md) · [常见问题](docs/troubleshooting.md) · [更新记录](docs/changelog.md)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/previews/overview-dark.png">
  <img src="docs/previews/overview-light.png" width="1040" alt="CoRouter 四层额度概览：套餐赠送窗口、套餐余额、充值赠送金额与总额度；模拟数据">
</picture>

<sub>真实组件 · 模拟数据 · 离线预览，不是运行中的 DSH 或真实账号截图</sub>

</div>

## 快速开始

### 1. 通过 DSH 安装

```console
dsh plugin --profile web add dsh-opendesign-corouter
```

也可打开 [Actions → CI](https://github.com/KouzakiUmi/dsh-opendesign-corouter/actions/workflows/ci.yml)，从成功构建下载 **`dsh-opendesign-corouter-build`** artifact。登录 GitHub 后解压 ZIP，取得 `.tgz` 与 `.sha256`，再安装本地包：

```console
dsh plugin --profile web add /absolute/path/to/dsh-opendesign-corouter-0.1.15.tgz
```

`web` 只是示例，请替换为目标 Profile。Desktop 使用桌面安装器提供的 `dsh` 入口；独立公共 CLI 不能代管保留的 `desktop` Profile。安装后的启用与重载按目标 DSH 的管理流程进行。

### 2. 配置连接

1. 打开 **设置 → OpenDesign CoRouter → 连接与登录**。
2. 点击 **开始设备授权**，取得授权码后自动打开临时 Chrome 官方授权页，核对并确认；打开失败可用 **在新窗口打开授权页** 重试，也可复制链接到常用浏览器，或单独配置工作空间 API Key / 沿用 `COROUTER_API_KEY`。
3. 返回设置页等待保存成功。额度默认优先读取桌面登录态；要明确使用设备授权的账号，可关闭桌面优先。
4. 回到模型选择器，选择 **OpenDesign CoRouter · 套餐赠送** 或 **OpenDesign CoRouter · 付费模型**。

**设备授权同时取得查额度和官方网关推理的两类令牌；显式配置的 API Key 仍优先。** [完整连接说明](docs/usage.md)

## 功能预览

### 模型分组与默认参数

| Provider | 模型数 | 用途 |
| --- | ---: | --- |
| `opendesign-corouter-plan` | 按账号核实 | 当前工作区订阅确实覆盖的模型 |
| `opendesign-corouter-paid` | 按账号核实 | 不含 Coding Plan 或权益尚未核实的模型；每行明确标注 |

内置参考更新为 46 个对话 ID；运行时从当前网关读取目录，并用同一授权身份的控制令牌逐模型查询工作区预检。首次使用及十分钟后按需刷新，也可手动刷新。普通 API Key 无法与账号令牌对匹配时，不借用桌面账号权益、不假定附赠。逐个启用或停用模型、控制图片输入，并配置温度、top-p、输出、上下文、思考及协议；未知能力保留未知。[模型来源与权益](docs/client-evidence.md) · [图片能力](docs/model-capabilities.md)。

上下文窗口按**该模型容量**生成默认、扩展、最大三档：例如 1M 为 **256K / 512K / 1M**，262,144 为 **65,536 / 131,072 / 262,144**，最大档使用该型号完整的已核参考。三档均为输入与输出合计的工作总窗口，未知容量不伪造最大值。输出在窗口内预留，自动预留最多为总窗口的 1/4 且不超过模型输出上限。[窗口与档位口径](docs/model-context.md)

聊天模型选择框旁直接显示一行容量分段，例如 **256K · 512K · 1M**，点击即可切换；设置页使用同一控件。上下文、思考控制和最大输出在模型行直接可见，协议、温度、Top P 与完整价格收进高级参数。两个入口写的是同一份全局模型默认，同一模型的其他会话会同步生效。

推理协议默认 **自动按模型**：GPT / DeepSeek 选 Responses，Claude 选 Messages，其余按精确型号证据选择，原生路由未确认时采用 Responses。全局及逐模型都可显式覆盖，已保存的旧协议继续生效。网关内部透传尚未验证，不能把本地协议选择当作无转译保证。模型发现始终读取 OpenAI 兼容 `/models`。

思考控制按精确型号与实际协议区分：35 款有强度档位，MiMo 两款、Qwen3.7 Max 与 Hy4 三款提供已核协议下的开启／关闭，Kimi K2.7 Code 显示固定思考，四款能力未核实的型号明确说明。开关不伪装成强度；普通 DeepSeek 四款补充关闭选项。可调型号按有出处的默认值发送，旧无效设置保持可清除。[逐模型来源与网关验证状态](docs/reasoning-evidence.md)

> **分组不等于计费隔离。** 赠送额度耗尽后是否转扣套餐余额或钱包，由服务端和账号权益决定。选择“套餐赠送”不能保证绝不消耗钱包余额。

### 四层额度，不重复相加

- **套餐赠送窗口**：各自显示已用、剩余及重置时间。
- **套餐余额**：订阅池的可用金额。
- **充值 / 赠送金额**：钱包中对应池的可用金额。
- **总额度**：接口报告的总余额，不再与分池数字重复相加。

接口缺失或权限不足时显示未知 / 部分可用，不补成 0。窗口重置、订阅账期结束和下次自动刷新分别显示。桌面通道只有部分额度且已有完整独立会话时，会整体切换到独立会话并标明来源，不拼接账号数据。额度身份与推理 Key 的账号 / 工作区仍需保持一致。

### 桌面优先，也能独立登录

点击“开始设备授权”后，插件在临时 Chrome 窗口打开官方授权页。也可用“复制授权链接”在常用浏览器完成确认；复制不可用时会显示可选取的链接。确认后自动保存授权，取消或到期时结束等待并关闭临时窗口。

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/previews/theme-dark.png">
  <img src="docs/previews/theme-light.png" width="1040" alt="连接与登录页，展示桌面优先开关、独立登录按钮和不回填的 API Key 输入框；模拟数据">
</picture>

### DeepSeek V4.1 Flash 异常结束检测

两者都只作用于本插件 Plan Provider 的 DeepSeek V4.1 Flash 工具对话，其它模型和 Provider 不受影响。协议保护是独立开关，默认开启；结束回合核验是另一个开关，默认关闭。协议保护参考 [dsh-empty-turn-guard](https://github.com/FYTXY/dsh-empty-turn-guard)，仅将“stop 且没有工具调用、回答为空或只剩协议残留”标成异常 EOT。包含正常正文的操作前言保留为成功响应，不再按句式重发原请求。

异常 EOT 在同一步骤内持续重试，直到成功或取消；其他错误遵循宿主策略。开启结束回合核验后，Agent 结束时会追加有界核验：默认最多 3 步，连续 2 次没有新成功工具结果时停止，可在高级页调整。模型报告完成、等待用户、等待后台工作、阻塞或继续执行；做过工具工作时，完成声明需引用成功结果。已有未完成 Goal、后台等待、取消与截断保留原有控制。首次收尾核验通常增加一次模型步骤，引用校验不等于独立证明全部任务要求已满足。[两层机制、计数与验证边界](docs/empty-turn-evidence.md)

## 使用前先知道

- **额度数据**：来自官方服务及桌面端，部分接口可能随上游变化；实际扣款以控制台和账单为准。
- **凭据存储**：API Key 和设备授权由 DSH 凭据服务保存，落盘保护取决于宿主与本机权限，详见[安全说明](SECURITY.md)。
- **验证状态**：已完成真实设备授权、模型目录读取和逐模型计费预检，以及类型、隔离加载、离线界面与主题检查。真实推理和已安装 Profile 的完整联调仍待验证。

## 兼容性

| 项目 | 要求 / 证据 |
| --- | --- |
| 目标 DSH Core | `0.2.1-rc.3`，以官方同版本发布包验证 |
| Core 声明范围 | `>=0.2.1-rc.3 <0.2.2-0 \|\| >=0.2.2-0 <0.3.0-0 \|\| 0.2.3-alpha.4 \|\| 0.3.0-alpha.1 \|\| 0.3.0-rc.1 \|\| 0.3.0-rc.2`；新增目标通过宿主版本判定与严格 peer 检查，未做新版界面和账号实测 |
| Node.js | `>=24.9.0` |
| 独立登录 | 自动打开需本机 Chrome；也可复制链接到常用浏览器确认 |
| 默认推理接口 | 自动按模型选择 `/v1/responses`、`/v1/messages` 或 `/v1/chat/completions` |

CI 在 Windows 与 Ubuntu 执行构建、类型检查及隔离测试；Ubuntu 另执行四页签浏览器和亮暗主题检查。[开发与验证范围](docs/development.md)

## 开发与构建

```console
git clone https://github.com/KouzakiUmi/dsh-opendesign-corouter.git
cd dsh-opendesign-corouter
npm ci --ignore-scripts
npm run check
npm run test:ui
```

本地 UI 测试需要 Chrome，页面使用模拟数据并阻断联网。源码 checkout 不包含预构建 `lib`；需要安装本地目录时，先运行构建。[开发与 CI](docs/development.md)

## 文档与反馈

[使用指南](docs/usage.md) · [排障](docs/troubleshooting.md) · [更新记录](docs/changelog.md) · [安全边界](SECURITY.md) · [第三方声明](THIRD_PARTY_NOTICES.md)

通过 [Issues](https://github.com/KouzakiUmi/dsh-opendesign-corouter/issues) 反馈时，请附插件版本、DSH **Core** 版本和已脱敏的错误说明。不要贴 API Key、Cookie、凭据文件或含秘密的 URL。

本项目采用 [MIT 许可](LICENSE)，上游版权声明见 [第三方声明](THIRD_PARTY_NOTICES.md)。版本标签通过 GitHub OIDC trusted publishing 发布到 npm，流程见 [发布说明](docs/publishing.md)。本项目与 OpenDesign、DeepSeek 无官方隶属关系。
