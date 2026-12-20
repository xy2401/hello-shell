# 版本政策

> Linux 运行体使用 `.env.versions` 中的镜像摘要，WSL 实测记录还会保存本地镜像 ID。Windows 运行体从 GitHub Actions 的 `windows-latest` 环境采集，用 `00_env` 输出记录版本。

## 锁定规则

1. **按摘要锁定镜像**。版本标签便于阅读，同一标签的内容可能变化。运行时使用仓库名与完整摘要，核对实际镜像 ID。
2. **禁止 latest / edge / nightly** 等浮动标签。任何浮动标签都不得出现在 `.env.versions`、Dockerfile、workflow 中。
3. **锁定值集中入库**。所有镜像锁定写在仓库根目录 `.env.versions`，随仓库提交，采集脚本与 workflow 统一从这里读取。

## 当前锁定表

下表与 `.env.versions` 一一对应，版本号以该文件为准。

| 变量 | 锁定值 | 用途 |
| --- | --- | --- |
| `BASH_IMAGE` | `bash:5.2@sha256:3bee76a96d86d5d2d5efc7c1c570e5a7c95db22348a26944e0e546fa174e3324` | bash 运行体 |
| `ALPINE_IMAGE` | `alpine:3.22@sha256:14358309a308569c32bdc37e2e0e9694be33a9d99e68afb0f5ff33cc1f695dce` | 另行构建 Alpine 变体的基底 |
| `ZSH_IMAGE` | `docker.io/zshusers/zsh@sha256:fbf7d12732ea085564d6900c40d044f9860e495f905018d34b5e1c2e1fbf878b` | zsh 5.9 |
| `FISH_IMAGE` | `docker.io/purefish/docker-fish@sha256:b5812a3c5a8e1a1af37be5cebeade33be1681a9e5de7b0530014b1c991810a66` | fish 4.9.3 |
| `POWERSHELL_IMAGE` | `mcr.microsoft.com/powershell:7.5-debian-12@sha256:7ab5bd5ca6f95a3351fa0c6a1205237d57048c94542355aab55519a0861a9b25` | PowerShell 7（Linux，pwsh 运行体） |
| `PYTHON_IMAGE` | `python:3.12-slim@sha256:2c941e860699f878900b0edc2403613c234d4b32eda3cc9fa7036991a2a63c4a` | Python 对照组 |

2026-12-20 复测了 `zshusers/zsh:5.9` 和社区镜像 `purefish/docker-fish:4.9.3`。两者均以运行时的 `--version` 核对版本。历史 Alpine 构建的原始输出保存在 `demos/<shell>/*.out.txt` 和 `support/docker-archive/`。

## Windows 侧：无镜像可锁

cmd / PowerShell 5 / PowerShell 7 使用 GitHub **windows-latest runner 内置 / 预装的运行体**（cmd 与 PowerShell 5 内置，PowerShell 7 预装），没有可锁的镜像：

- 版本以 `demos/<shell>/00_env.*.out.txt` 快照留痕（`demos/cmd/`、`demos/powershell5/`、`demos/powershell7/` 各自的 `00_env`）。
- **首采已入库**：collect-windows-outputs workflow 已在 windows-latest runner 上完成首采，27 份 Windows 侧快照（cmd / PowerShell 5 / PowerShell 7 各 9 份）已提交入库。
- **漂移风险**：windows-latest runner 无镜像可锁，运行体版本会随 GitHub 更新而变化，快照可能随下次采集漂移。读取 Windows 侧结论时，请以最近一次 `00_env` 快照为准。
- **持续机制**：怀疑漂移或需要更新快照时，经 workflow_dispatch 手动触发 workflow 重采，更新后的 `demos/**/*.out.txt` 自动提交入库，再按下方升级流程审查差异。采集与标注规则见[证据政策](/reference/evidence-policy)。

## 升级流程

锁定要升级时，严格走四步，避免「版本变了但结论没跟上」：

1. **更新 `.env.versions`**：替换为新 tag 并重新实测 digest，同时更新 `checkedAt` 日期。
2. **重跑采集**。Linux 先用 `npm run collect:examples -- --lang bash --plan` 核对计划。Windows 经 workflow_dispatch 手动触发 collect-windows-outputs。
3. **审查输出差异**。逐条检查 Linux 的 `*.example.json` 与 Windows 的 `*.out.txt`，核实版本及行为变化。
4. **更新文档**：把受影响的分卷页、矩阵页、本页锁定表一并更新，保持结论与新输出一致。
