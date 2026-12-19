---
aside: false
pageClass: shell-runtime-page
---

# c2w · 多 Shell 与 Python

本页提供一个集成了主流 Shell 与 Python 环境的全能版容器，非常适合用于横向对比语法差异。

运行时由 [Hello WASM](https://wasm.2401.xyz/runtimes/) 维护，读取 `shell/multi/riscv64`；当前 gzip 下载量为 63.5 MiB。打开页面只获取清单，点击启动才下载分片。

<BrowserContainerWorkbench runtimeId="c2w-shell" />

## 特性与环境

- **全家桶体验**：容器内预装了 **Ash**、**Bash**、**Zsh**、**Fish**、**Elvish**、**Dash**、**mksh**、**Yash**、**oksh**、**tcsh/csh**、**Ion**，以及 **Python 3 / Pip**，一站式解决实验需求。
- **丰富的 Unix 工具链**：内置 `jq`、`curl`、`tree`、`grep`、`sed` 等。

## 常用操作

| 目标操作 | 命令 | 说明 |
| :--- | :--- | :--- |
| **切换为 Bash** | `exec bash -l` | 进入登录 Bash 环境 |
| **切换为 Zsh** | `exec zsh -l` | 进入 Zsh 环境 |
| **切换为 mksh** | `exec mksh -l` | 进入 MirBSD Korn Shell |
| **切换为 Yash** | `exec yash` | 进入 Yet Another Shell |
| **切换为 oksh** | `exec oksh -l` | 进入 OpenBSD Korn Shell |
| **切换为 tcsh** | `exec tcsh -l` | 进入兼容 C Shell 的 tcsh |
| **切换为 Ion** | `exec ion` | 进入 Ion Shell |
| **启动 Python** | `python3` | 进入 Python 交互解释器 |
