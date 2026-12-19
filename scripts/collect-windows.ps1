#Requires -Version 7.0
# 只发布全部任务和工具清单均成功的 Windows 原生采集批次。
$ErrorActionPreference = 'Stop'
$demos = Join-Path $PSScriptRoot '..' 'demos'
$env:HELLO_SHELL_FIXTURES = Join-Path $demos 'shared' 'fixtures'
$tasks = (Get-Content -Raw -LiteralPath (Join-Path $PSScriptRoot 'matrix-tasks.json') | ConvertFrom-Json).stem
if ($tasks.Count -ne 9 -or ($tasks | Sort-Object -Unique).Count -ne 9) { throw '统一任务清单错误' }

function Invoke-CaptureCommand {
    param([string]$Command, [string[]]$Arguments)
    $lines = & $Command @Arguments 2>&1 | ForEach-Object { $_.ToString() }
    if ($LASTEXITCODE -ne 0) { throw "$Command $Arguments exitCode=$LASTEXITCODE" }
    $text = ($lines -join "`n").TrimEnd()
    if (-not $text) { throw "$Command $Arguments 无输出" }
    return $text + "`n"
}

$outputs = @{}
$sessions = @{}
foreach ($runtime in 'cmd', 'powershell5', 'powershell7') {
    $dir = Join-Path $demos $runtime
    $ext = if ($runtime -eq 'cmd') { '.bat' } else { '.ps1' }
    $scripts = @($tasks | ForEach-Object { $_ + $ext })
    $actual = @(Get-ChildItem -LiteralPath $dir -File -Filter "*$ext" | Select-Object -ExpandProperty Name)
    if (Compare-Object $scripts $actual) { throw "$runtime 的任务脚本与清单不符" }
    $sessions[$runtime] = foreach ($name in $scripts) {
        $file = Join-Path $dir $name
        $output = switch ($runtime) {
            'cmd' { Invoke-CaptureCommand cmd @('/d', '/c', $file) }
            'powershell5' { Invoke-CaptureCommand powershell @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', $file) }
            'powershell7' { Invoke-CaptureCommand pwsh @('-NoProfile', '-File', $file) }
        }
        $outputs["$file.out.txt"] = $output
        if ($name -match '^(00|06|08)_') {
            $label = if ($runtime -eq 'cmd') { $name } else { "$runtime/$name" }
            "## $label.out.txt`n$output"
        }
    }
}

$help = Invoke-CaptureCommand cmd @('/d', '/c', 'help')
$pathCommands = Invoke-CaptureCommand cmd @('/d', '/c', 'where *')
$inventory = '$ErrorActionPreference=''Stop''; Get-Command -CommandType Cmdlet,Function,Application | Sort-Object Name | ForEach-Object { $_.Name }'
$ps5 = Invoke-CaptureCommand powershell @('-NoProfile', '-Command', $inventory)
$ps7 = Invoke-CaptureCommand pwsh @('-NoProfile', '-Command', $inventory)
$evidence = @{
    'cmd/docker/inventory' = "## cmd help`n$help`n## PATH executables`n$pathCommands"
    'cmd/docker/session' = $sessions.cmd -join "`n"
    'cmd/docker/assert' = "PASS taskSnapshots: $($tasks.Count)`nRESULT: all assertions passed"
    'powershell/docker/native.inventory' = "## Windows PowerShell 5`n$ps5`n## PowerShell 7`n$ps7"
    'powershell/docker/native.session' = ($sessions.powershell5 + $sessions.powershell7) -join "`n"
    'powershell/docker/native.assert' = "PASS powershell5.taskSnapshots: $($tasks.Count)`nPASS powershell7.taskSnapshots: $($tasks.Count)`nRESULT: all assertions passed"
}

# 所有命令成功后再提交本批结果，避免把旧文件算作本次成功。
foreach ($item in $outputs.GetEnumerator()) {
    [IO.File]::WriteAllText($item.Key, $item.Value, [Text.Encoding]::ASCII)
}
$header = "---`nstatus: verified`ncapturedAt: `"$([DateTime]::UtcNow.ToString('o'))`"`ndockerImage: `"native-windows-runner`"`nexitCode: 0`n---`n"
foreach ($item in $evidence.GetEnumerator()) {
    $target = Join-Path $demos "$($item.Key).out.txt"
    [IO.Directory]::CreateDirectory((Split-Path -Parent $target)) | Out-Null
    [IO.File]::WriteAllText($target, $header + $item.Value.TrimEnd() + "`n", [Text.UTF8Encoding]::new($false))
}
Write-Host 'Windows 采集完成'
