# Docker 与原生命令工具矩阵

| 产品 | 证据环境 | 命令来源 | 检查 | 执行 | 限制 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| bash | 锁定 bash 镜像 | builtins + PATH | `bash -n` | `bash script.sh` | Linux 容器 |
| zsh | `zshusers/zsh:5.9` | builtins + `/bin`、`/usr/bin` | `zsh -n` | `zsh script.zsh` | Debian，GNU ls |
| fish | `purefish/docker-fish:4.9.3` | builtins + `/bin`、`/usr/bin` | `fish --no-execute` | `fish script.fish` | Alpine，GNU ls |
| PowerShell | Linux 容器 PS7 + Windows runner PS5/PS7 | Cmdlet、Function、Application | Parser / ScriptAnalyzer | `pwsh -File` | PS5 仅 Windows 原生 |
| cmd | Windows runner | builtins + System32 PATH | `cmd /d /c` | `cmd /d /c script.bat` | 不存在 Linux Docker 运行体 |

工具清单分别列出内置命令和 PATH 中的可执行文件。zsh 和 fish 各自的 9 个统一任务已在 WSL 中使用 Rootless Podman 复测，任务 01 同时记录了 `ls` 实现和退出码。
