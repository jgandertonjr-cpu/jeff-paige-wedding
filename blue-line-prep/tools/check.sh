#!/bin/sh
# Provide BLP_SCHEDULE as the absolute path of the local profile.
# Usage from root: sh blue-line-prep/tools/check.sh origin/main <protected weeks>
# Keep all intermediate output private and fail on missing / partial comparisons.
set -eu
umask 077
: "${BLP_SCHEDULE:?Set BLP_SCHEDULE to an external schedule JSON}"
export TZ=America/New_York
REF="${1:-HEAD}"; WEEKS="${2:-4}"
T="$(cd "$(dirname "$0")" && pwd)"; D="$(mktemp -d)"
trap 'rm -rf "$D"' EXIT
ex(){ awk '/^const STORE="blp-v6";/{p=1} /^\/\* ── icons /{p=0} p' "$1" > "$2"; }
git show "$REF:src/blue-line-prep.html" > "$D/base.html"
ex "$D/base.html" "$D/base.js"
ex src/blue-line-prep.html "$D/new.js"

for engine in "$D/base.js" "$D/new.js"; do
  if grep -q '^const SCHEDULE_KEY=' "$engine"; then
    node "$T/prepare.cjs" "$engine"
  fi
done
case "$WEEKS" in ''|*[!0-9]*|0) echo "Invalid protected range" >&2; exit 2;; esac
[ "$WEEKS" -le 35 ] || exit 2
node "$T/dump.cjs" "$D/base.js" "$D/base.json" > "$D/base.log"
node "$T/dump.cjs" "$D/new.js" "$D/new.json" > "$D/new.log"
head -1 "$D/new.log"
grep -Eq '^days dumped per ctx: 245 [|] missing lib ids: none$' "$D/new.log"
node "$T/cmp.cjs" "$D/base.json" "$D/new.json" "$WEEKS" > "$D/comparison" || { cat "$D/comparison"; exit 1; }
cat "$D/comparison"
grep -Fxq "compared $((WEEKS * 56)) day-builds for weeks 1-$WEEKS: 0 differences" "$D/comparison"
run_suite(){
  suite="$1"
  dir="$2"
  log="$D/$suite.log"
  if ! node "$dir/$suite.cjs" "$D/new.js" > "$log"; then
    grep -v "^PASS " "$log" || :
    echo "$suite crashed or returned failure" >&2
    exit 1
  fi
  grep -v "^PASS " "$log" || :
  awk '/^PASS / {passes++;next}
       /^[0-9]+ passed, [0-9]+ failed$/ {summaries++;count=$1;errors=$3;next}
       NF {bad=1}
       END {exit !(passes>0 && summaries==1 && count==passes && errors==0 && !bad)}' "$log" || {
    echo "Invalid or failing $suite summary" >&2; exit 1;
  }
}
for name in unit impact fuzz capacity coaching loads; do run_suite "$name" "$T"; done
if [ -n "${BLP_PRIVATE_TESTS:-}" ]; then
  for name in unit impact fuzz capacity; do run_suite "$name" "$BLP_PRIVATE_TESTS"; done
fi
