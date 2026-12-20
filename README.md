# hello-shell

> **Shell 与命令行统一任务矩阵：同一任务，八种写法，真实输出对照 (Shell & Command Line Task Matrix)**

`hello-shell` 是面向开发者与运维的 Shell 横向对比项目，属于 `hello-*` 七站开源学习矩阵（涵盖 `hello-shell`、`hello-sql`、`hello-lang`、`hello-mq`、`hello-wasm`、`hello-docker`、`hello-office`）。用同一组统一任务在 bash、zsh、fish、cmd、PowerShell 5、PowerShell 7（Windows/Linux）中分别实现并采集真实输出，解释「什么是内核、什么是 Shell、什么是 GUI」，并划清 Shell 脚本与图灵完备语言（Python 对照）的能力边界。

## 核心特色

- **统一任务矩阵**：9 个统一任务（环境/IO/变量引用/入参解析/控制流/函数/管道文本/错误处理/综合实战）× 8 个运行体，同一任务横向对照。
- **入参差异专题**：位置参数起点、脚本名占位、长短选项、带空格参数、展开时机——七种 Shell 的入参模型差异以真实输出为证。
- **双平台真实采集**：Linux 侧容器化运行（镜像 tag+digest 双锁定），Windows 侧（cmd / PowerShell 5 / PowerShell 7）由 windows-latest runner 原生运行，快照提交入库。
- **Shell vs Python 边界**：同一任务的 Python 对照实现，解释 Shell「方便但不适合/别扭」的场景（字符串、数据结构、跨平台、错误处理）。
- **概念地基**：内核（资源管理者）、Shell（命令解释器）、GUI（图形化 Shell）三层模型，Unix 与 Windows 两套分层对照。

## 目录结构

```text
hello-shell/
├── demos/                      # 统一任务脚本与输出快照（*.out.txt 与源码同目录）
│   ├── bash/  zsh/  fish/      # Linux Shell（zsh/fish 以 alpine Dockerfile 内装）
│   ├── pwsh/                   # PowerShell 7（Linux 容器）
│   ├── python/                 # 图灵完备语言对照组
│   ├── cmd/                    # Windows cmd（runner 原生）
│   ├── powershell5/            # Windows PowerShell 5.1（runner 内置）
│   ├── powershell7/            # PowerShell 7（Windows runner 预装）
│   └── shared/fixtures/        # 统一输入数据
├── docs/                       # VitePress 文档站（唯一文档入口）
│   ├── index.md                # 首页与统一语义骨架
│   ├── products/               # Bash、zsh、fish、cmd、PowerShell 等 12 个产品分卷
│   ├── matrix/                 # 对比矩阵与统一任务复现手册
│   ├── playground/             # 实验台（Bash、BusyBox、Pyodide、V86 与 c2w）
│   └── reference/              # 快速上手、版本政策、证据政策
├── scripts/                    # run-docker-demos.js（Linux 采集）、collect-windows.ps1（Windows 采集）、check-project.js
├── .github/workflows/          # collect-docker-outputs / collect-windows-outputs / docs
├── .env.versions               # Linux 镜像 tag+digest 双锁定
└── package.json
```

## 环境要求

- Node.js `^20.19.0` 或 `>=22.16.0`（文档站与采集脚本入口）
- Docker Engine（Linux 侧实验与采集）
- Windows 侧实验由 GitHub Actions windows-latest runner 运行，无需本地 Windows

## 快速开始

```bash
npm install
npm run docs:dev          # 本地打开文档站
```

## 实验命令

```bash
npm run collect:examples -- --lang bash --plan
npm run collect:examples -- --example demos/bash/06_pipes_files.sh --plan
npm run collect:tools -- --lang bash --plan
pwsh scripts/collect-windows.ps1        # Windows：原生运行 cmd/PS5/PS7 任务（需 Windows）
npm run check                           # 静态检查 + 文档构建
```

`--plan` 仅列出所需输入和镜像。使用同级 `../hello-docker` 工具仓库或设置 `HELLO_DOCKER_HOME`。去掉 `--plan` 后，WSL 仅使用 rootless Podman 中已有的镜像，`--image` 可指定一个完整镜像 ID 或仓库摘要。zsh 和 fish 的运行镜像已分别锁在 `ZSH_IMAGE` 和 `FISH_IMAGE`。

教学结果以 `*.example.json` 单独记录，旧快照保持原样。工具清单按产品单独采集，需要对应九项任务已有可核验记录。云端 `collect-docker-outputs` 需提供已发布的 40 位工具提交号，只有显式勾选 `prepare` 才会预取所选镜像摘要。结果仅上传 artifact，Windows 仍由独立 `collect-windows-outputs` 负责。

## 共享容器运行时

container2wasm 的镜像构建、打包与大型分片由 `hello-wasm` 维护。本仓库提供终端组件、轻量 Worker/PTY 桥接和实验素材。

| 页面 | 共享资产 | 架构 |
| --- | --- | --- |
| `/playground/c2w-alpine` | `shell/base` | riscv64 |
| `/playground/c2w-shell` | `shell/multi` | riscv64 |
| `/playground/c2w-powershell` | `shell/powershell` | amd64 |

默认从 `https://wasm.2401.xyz/runtime` 读取清单，点击启动后才下载分片。公共站需要先发布 hello-wasm 的新增资产，再发布 Shell。重建入口是 hello-wasm 的手动 `build-shell-runtimes` 工作流。

本地联调时，在另一个终端进入 [hello-wasm 仓库](https://github.com/xy2401/hello-wasm)的根目录并运行 `npm run docs:dev`，然后在 hello-shell 仓库根目录执行：

```powershell
$env:VITE_WASM_RUNTIME_BASE = 'http://127.0.0.1:24044/runtime'
npm run docs:dev
```

只验证加载器和配置可运行 `npm run test:container-runtimes` 与 `npm run check:container-runtimes`，使用小数据替身，不启动完整容器。

## Cloudflare Workers 部署

仓库根目录的 [wrangler.jsonc](wrangler.jsonc) 声明了构建命令和静态资源目录。Wrangler 在部署阶段执行 `npm run docs:build`，随后发布 `docs/.vitepress/dist`；页面使用静态 HTML 路由和 VitePress 的 404 页面。

在 Cloudflare Workers 中导入本仓库，Worker 名称使用 `hello-shell`（与配置中的 `name` 一致），根目录使用仓库根目录，**构建命令留空**，部署命令保留默认的 `npx wrangler deploy`。构建环境使用 Node.js 22.16+，站点默认部署到域名根路径 `/`，无需设置 `DOCS_BASE`。

构建命令由 Wrangler 执行，不依赖控制台自动填充构建命令字段。配置方式见 [Wrangler 自定义构建](https://developers.cloudflare.com/workers/wrangler/custom-builds/)和 [Workers 静态站点路由](https://developers.cloudflare.com/workers/static-assets/routing/static-site-generation/)。

## 资源与安全提示

- 所有实验只读挂载 fixtures，写入仅发生在容器内 `/tmp` 或系统临时目录。
- Windows runner 内置运行体版本随 GitHub 更新漂移，以 `00_env.out.txt` 快照留痕（见版本政策）。

## License

Released under the MIT License.
