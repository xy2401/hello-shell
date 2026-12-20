# fish 真实陷阱

> 移植 bash 脚本时，先检查 fish 的语法、循环中的变量作用域，以及读取 `$status` 的时机。下面用脚本和历史快照逐项核对。

## 陷阱 1：语法不兼容 POSIX——bash 脚本不能直接跑

fish 刻意不追随 POSIX/Bourne 语法。把 bash 脚本原样交给 fish，会在语法层面直接失败。差异清单全部有 demo 证据：

| bash/POSIX 写法 | fish 写法 | demo 证据 |
| --- | --- | --- |
| `$(cmd)` 命令替换 | `(cmd)` 括号替换 | `00_env.fish`：`set -l fish_version (fish --version \| string split \n)[1]` |
| `done` / `fi` / `esac` 收尾 | 一切块以 `end` 收尾 | `03`/`04`/`05` 全部块结构 |
| `$(( ))` 算术展开 | 内置 `math` | `04_control_flow.fish`：`set total (math $total + $i)` |
| `{1..3}` 区间展开 | 显式词表或 `seq` | `04`：`for i in 1 2 3`；`06`：`seq (count $counts)` |
| `set -e` 快速失败 | 无等价物，逐条 `if not` / `; or` | `07_errors.fish`、`08_real_world.fish` |
| `$?` 退出码 | `$status` | `01_hello_io.fish`：`set -l child_status $status` |

fish 适合编写本机工具和交互配置。分享脚本前，应明确所需的解释器。对比[任务 03](/matrix/experiments?task=03) 可见，三种脚本都能保留 `secondArg=bob smith`，但脚本名后缀和参数解析写法各有区别。

## 陷阱 2：在循环里遮蔽了外层计数器

在 fish 中，`cmd | while read` 的循环可以修改外层变量。先在循环外用 `set -l paid 0` 声明计数器，循环内的 `set paid ...` 会更新已有变量。如果在循环体内又写 `set -l paid ...`，新变量就遮蔽了外层的同名变量。详见 [fish 的管道与子进程说明](https://fishshell.com/docs/current/fish_for_bash_users.html#subshells)和 [set 的作用域规则](https://fishshell.com/docs/current/cmds/set.html)。

`demos/fish/04_control_flow.fish` 从文件直接读取订单，循环内只更新外层计数器。

```fish
set -l paid 0
while read -l line
    if string match -q -- '*,paid' $line
        set paid (math $paid + 1)
    end
end < /fixtures/orders.csv
echo "paidCount=$paid"
```

输出 `paidCount=3`。同一任务也可对照 [bash 的进程替换](/products/bash/syntax)和 [zsh 的管道循环](/products/zsh/syntax)。

### 实验：比较管道循环和命令替换

在 `hello-shell` 根目录记录 `fish --version`，再执行 `fish --no-config demos/pitfalls/fish-pipeline-scope.fish`。两次循环都处理两行，循环体都更新外层的 `count`。按上述作用域规则，预期 `afterPipeline` 和 `afterCapture` 均为 2。

::: warning 历史快照待复核
原记录中的 `afterPipeline=0` 与以上预期不符，且没有附带解释器版本。请保留原记录，复测时另存版本和输出。可尝试仅将第一处递增改为 `set -l count (math $count + 1)`，观察循环结束后外层变量的值。
:::

::: code-group
<<< ../../../demos/pitfalls/fish-pipeline-scope.fish{fish} [实验脚本]
<<< ../../../demos/pitfalls/fish-pipeline-scope.fish.out.txt{text} [历史快照，待复核]
:::

## 陷阱 3：$status 覆盖极快，必须立即保存

`$status` 只保存**上一条**命令的退出码——任何后续命令（哪怕一句 `echo`、一个 `test`）都会把它冲掉。三个 demo 都采用了「立即存入变量」的写法：

`demos/fish/01_hello_io.fish`：

```fish
command ls /nonexistent-dir-hello-shell >/dev/null 2>&1
set -l child_status $status
echo "childExitCode=$child_status"
```

新记录中 GNU `ls` 返回 `childExitCode=2`，原快照中 BusyBox `ls` 返回 1。`demos/fish/05_functions_scope.fish` 同样在函数调用后的第一条语句就捕获：

```fish
make_answer
set -l result $status
```

输出 `functionResult=42`。`demos/fish/07_errors.fish` 对 `false` 的非零退出码也是先 `set -l fail_status $status` 再打印，得到 `setEExitCode=1`。特别注意：`if`/`while` 的 `test` 条件本身也是命令，也会覆盖 `$status`——需要在条件判断前保存。

## 避坑清单

- 分发给他人的脚本用 bash 写；fish 脚本只为 fish 环境而写；
- 在循环外声明计数器，循环内用 `set` 更新，避免用 `set -l` 遮蔽外层变量。
- `$status` 在下一条命令前存入变量；函数回值用 `echo` + 括号捕获，`return` 只传 0–255 状态；
- 从 bash 移植逻辑时，对照 [语法骨架](./syntax) 的独特处速记表逐项改写。

## 相关页面

- [fish 语法骨架](./syntax)
- [fish 入参模型](./args)
- [bash 真实陷阱](/products/bash/pitfalls)
- [错误与信号](/matrix/errors-signals)
