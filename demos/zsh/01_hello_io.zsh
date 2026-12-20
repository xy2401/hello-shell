#!/usr/bin/env zsh
# Demo 01: hello I/O - stdout vs stderr, and capturing a child's non-zero exit code via $?.
echo "stdout: hello from zsh"
echo "stderr: this line goes to stderr" >&2
# ls owns the failure code. Record the actual implementation alongside it.
if command ls --version 2>&1 | grep -q 'GNU coreutils'; then
  echo 'lsProvider=GNU'
elif command ls --help 2>&1 | grep -q BusyBox; then
  echo 'lsProvider=BusyBox'
else
  echo 'Unrecognized ls implementation' >&2
  exit 1
fi
ls /nonexistent-dir-hello-shell >/dev/null 2>&1
childExitCode=$?
echo "childExitCode=$childExitCode"
echo "scriptExitCode=0"
exit 0
