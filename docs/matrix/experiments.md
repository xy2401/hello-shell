# 统一任务复现手册

> 9 个统一任务 × 8 个运行体构成本站的实证基础。选择任务和 Shell，可直接查看仓库中的完整脚本、输入数据与真实采集快照；本页只展示证据，不在浏览器内执行代码。

## 任务 × Shell

选择任务后，地址中的 `task` 会随之更新。复制链接即可分享对应任务。查看任务 04、06 或 08 时，可切换输入标签查看 `demos/shared/fixtures/` 中使用的数据文件。

<MatrixExperimentViewer />

## 采集方式

**Linux：bash、zsh、fish、pwsh、python**

```bash
npm run collect:examples -- --example demos/bash/06_pipes_files.sh --plan
```

`--plan` 仅显示计划。WSL 中移除它后使用已有的 rootless Podman 镜像，写入同名 `*.example.json`。支持 `--lang bash` 等运行体选择，zsh 和 fish 的运行镜像由 `.env.versions` 分别锁定。详见[采集步骤](/reference/getting-started)。

**Windows：cmd、PowerShell 5、PowerShell 7**

```powershell
pwsh scripts/collect-windows.ps1
```

Windows 快照由 `windows-latest` runner 采集，版本可能随 runner 更新，因此任务 00 的环境指纹就是版本留痕。

## 已知差异

统一换行并忽略文件末尾空白后，Bash、zsh 和 fish 的九个任务有六份输出相同，分别是 02 和 04–08。对照全部八个运行体时，应区分原始文本和需要核验的字段。CMD 还会在输出开头回显脚本首行的 `rem` 注释。

- 任务 00 分别记录运行体名称、版本和平台。
- 任务 01 的问候语随运行体改变。Linux 上 Bash、zsh、fish 的子进程退出码为 1，pwsh 与 Python 为 2。三个 Windows 运行体都记录了 1。八份快照的 `scriptExitCode` 都是 0。
- 任务 03 的五个参数字段一致。七个运行体的 `invocation` 记录实际脚本名，CMD 的 `shift` 循环改变了 `%0`，输出 `invocation=3`。
- 任务 06 中 CMD 得到 `requestLines=4`，其余运行体为 `2`，原因见下方对照。
- 任务 02、04、05、07、08 的关键字段在八个运行体中一致。

### 为什么 CMD 在任务 06 数出了四行

在仓库根目录打开 CMD，分别运行下面两行命令，使用同一个 `app.log` 文件。

```bat
find "request" "demos\shared\fixtures\data\app.log" | find /c /v ""
find /c "request" < "demos\shared\fixtures\data\app.log"
```

第一行复现原脚本，结果为 4。第一个 `find` 接收文件名，输出空行、文件标题、`request ok` 和 `request failed`。管道右侧对全部四行计数。第二行把文件重定向为标准输入，让 `find /c` 直接统计匹配行，结果为 2。上方查看器保留了原脚本和当次采集值。
