#!/usr/bin/env zsh
# zsh reports an unmatched glob unless the (N) null-glob qualifier is used.
setopt NOMATCH
work_dir=$(mktemp -d) || exit 1
trap 'rmdir -- "$work_dir"' EXIT
if ( print -r -- "$work_dir"/*.missing ) >/dev/null 2>&1; then
  print -r -- 'nomatch=expanded'
else
  print -r -- 'nomatch=error'
fi
matches=( "$work_dir"/*.missing(N) )
print -r -- "nullGlobCount=${#matches}"
