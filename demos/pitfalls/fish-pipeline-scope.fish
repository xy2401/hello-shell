#!/usr/bin/env fish
# Both loops update the existing outer variable. A new local would shadow it.
set -l count 0
printf 'one\ntwo\n' | while read -l line
    set count (math $count + 1)
end
echo "afterPipeline=$count"

set count 0
for line in (printf 'one\ntwo\n')
    set count (math $count + 1)
end
echo "afterCapture=$count"
