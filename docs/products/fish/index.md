# fish 总览


> 本页结论：fish 是「开箱即用」的现代交互 Shell——语法高亮、自动建议、合理默认一应俱全，但**语法与 POSIX 不兼容**：使用 `end` 结束代码块，命令替换常用括号、一切变量用 `set`、退出码读 `$status`。它适合交互与自管工具脚本，不适合直接搬 bash 脚本。九项统一任务已在 WSL 的 fish 4.9.3 容器中复测，学习路径为 [syntax](./syntax) → [args](./args) → [pitfalls](./pitfalls)。

## 一句话定位

**fish = 开箱即用但语法不兼容 POSIX。**

- 交互体验零配置即用，是许多人的日常终端首选；
- 脚本语法自成一派，可读性高（所有块以 `end` 收尾），但 bash/zsh 脚本不能直接拿来跑；
- 与 bash、zsh 的差异，见本目录另外两卷以及 [/matrix/args-matrix](/matrix/args-matrix)。

## 版本基线

[完整版本目录](./version/)列出本仓库已收录的版本主题；已有运行基线与镜像证据继续以本页说明为准。

当前运行记录见 `demos/fish/00_env.fish.example.json`。

```text
version=fish, version 4.9.3
shell=fish
platform=linux
```

- 社区镜像 `purefish/docker-fish:4.9.3` 的摘要保存在 `.env.versions` 的 `FISH_IMAGE`。
- 在 WSL 中执行 `npm run collect:examples -- --engine podman --lang fish --plan` 核对九项任务。去掉 `--plan` 后使用本地镜像复测。
- 每份 `*.example.json` 分开保存标准输出和错误流。下表中的 `*.out.txt` 为原始快照，最新结果见[实验矩阵](/matrix/experiments?task=01&runtime=fish)。

## 统一任务覆盖（9 任务）

9 个统一任务在 fish 中的脚本与输出快照（快照与源码同目录，位于仓库 `demos/` 内，在线浏览见 [GitHub demos/fish](https://github.com/xy2401/hello-shell/tree/main/demos/fish)）：

| # | 任务 | 脚本 | 输出快照 |
| --- | --- | --- | --- |
| 00 | 环境信息（版本、平台） | `demos/fish/00_env.fish` | `demos/fish/00_env.fish.out.txt` |
| 01 | Hello 与 I/O（stdout/stderr、`$status`） | `demos/fish/01_hello_io.fish` | `demos/fish/01_hello_io.fish.out.txt` |
| 02 | 变量与引用（set、列表、插值） | `demos/fish/02_variables_quoting.fish` | `demos/fish/02_variables_quoting.fish.out.txt` |
| 03 | 入参解析（`$argv`、`status filename`） | `demos/fish/03_args_parsing.fish` | `demos/fish/03_args_parsing.fish.out.txt` |
| 04 | 控制流（for/while、`string match` 过滤） | `demos/fish/04_control_flow.fish` | `demos/fish/04_control_flow.fish.out.txt` |
| 05 | 函数与作用域（return 退出码、`-l` 局部） | `demos/fish/05_functions_scope.fish` | `demos/fish/05_functions_scope.fish.out.txt` |
| 06 | 管道与文件（glob、grep\|wc、列表计数） | `demos/fish/06_pipes_files.fish` | `demos/fish/06_pipes_files.fish.out.txt` |
| 07 | 错误处理（`if not`、失败不中断） | `demos/fish/07_errors.fish` | `demos/fish/07_errors.fish.out.txt` |
| 08 | 综合实战（`string match`、`; and`/`; or`） | `demos/fish/08_real_world.fish` | `demos/fish/08_real_world.fish.out.txt` |

统一输入数据在 `demos/shared/fixtures/`：`orders.csv`（1 表头 + 5 笔订单，其中 3 笔 paid）与 `data/`（`app.log`、`config.csv`、`readme.txt` 三个文件）。对照 Bash、zsh 与 fish 时，任务 02、04–08 的输出相同。环境、问候语与脚本名会变化，见[已知差异](/matrix/experiments#已知差异)。

## 学习路径

1. [语法骨架](./syntax)：`set` 命令、括号命令替换、`end` 收尾的块、`$status`——fish 语法的六块积木；
2. [入参模型](./args)：没有 `$0/$#/$@`，fish 用 `$argv`、`count $argv` 与 `status filename`；
3. [真实陷阱](./pitfalls)：POSIX 不兼容清单、管道子 shell 语义、`$status` 被快速覆盖。

## 相关页面

- [统一任务复现手册](/matrix/experiments)：如何在本地复现这 9 个任务的采集；
- [内核、Shell 与 GUI](/#shell-foundation)：fish 在三层模型中的位置；
- [Shell vs Python](/matrix/comparison/shell-vs-python)：Shell 脚本的能力边界在哪里。

## 适用边界

适合交互使用与 Fish 脚本；语法不兼容 POSIX sh，不能直接执行 Bash 安装脚本。

## 实验入口与范围

[🧪 实验台](/playground/)提供 Bash 风格与 BusyBox 等已有引擎；这些不能自动代表本产品的完整实现。 [统一任务复现手册](/matrix/experiments)说明已有脚本、输入和采集方式；未进入快照矩阵的 Shell 请按本产品安装页在本机实践。 本产品的已采集输出见 [Docker 验证证据](./docker-tooling)。
