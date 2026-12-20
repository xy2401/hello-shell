#!/usr/bin/env bash
# Unquoted expansion performs word splitting and pathname expansion.
set -eu
work_dir=$(mktemp -d)
trap 'rm -f -- "$work_dir/alpha.txt" "$work_dir/beta.txt"; rmdir -- "$work_dir"' EXIT
touch "$work_dir/alpha.txt" "$work_dir/beta.txt"

value="hello world"
set -- $value
printf 'unquotedWords=%s\n' "$#"
set -- "$value"
printf 'quotedWords=%s\n' "$#"

(
    cd -- "$work_dir"
    pattern='*.txt'
    set -- $pattern
    printf 'expandedFiles=%s\n' "$#"
    set -- "$pattern"
    printf 'literalPatterns=%s\n' "$#"
)
