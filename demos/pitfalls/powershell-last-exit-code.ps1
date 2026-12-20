# $LASTEXITCODE belongs to native processes; $? reports the latest PowerShell command.
$missingPath = Join-Path ([System.IO.Path]::GetTempPath()) ([System.IO.Path]::GetRandomFileName())
& pwsh -NoProfile -Command 'exit 7'
$nativeExit = $LASTEXITCODE
Get-Content -LiteralPath $missingPath -ErrorAction SilentlyContinue
$cmdletSucceeded = $?
$afterCmdletExit = $LASTEXITCODE
Write-Output "nativeExit=$nativeExit"
Write-Output "cmdletSucceeded=$($cmdletSucceeded.ToString().ToLower())"
Write-Output "afterCmdletLastExit=$afterCmdletExit"
