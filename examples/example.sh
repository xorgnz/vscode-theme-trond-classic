#!/usr/bin/env bash
# A normal comment
set -euo pipefail

readonly NAME="world"
COUNT=3
declare -a ITEMS=(alpha beta "gamma delta")
declare -A COLORS=([red]="#ff0000" [green]="#00ff00")
export PATH="$HOME/.local/bin:${PATH}"

usage() {
    echo "Usage: $0 [-h] [-v] [--name NAME] files..." >&2
    exit "${1:-1}"
}

log() {
    local level="$1"; shift
    printf '[%s] %s\n' "$level" "$*"
}

while getopts ":hv" opt; do
    case "$opt" in
        h) usage 0 ;;
        v) VERBOSE=1 ;;
        *) usage ;;
    esac
done
shift $((OPTIND - 1))

if [[ -z "${1:-}" ]]; then
    log ERROR "no files given"
    usage
elif [ -f "$1" ] && [ ! -L "$1" ]; then
    log INFO "regular file: $1"
else
    log WARN "something else"
fi

for item in "${ITEMS[@]}"; do
    echo "item: ${item^^} (${#item} chars)"
done

for ((i = 0; i < COUNT; i++)); do
    echo "i=$i"
done

while read -r line; do
    [[ "$line" =~ ^#.*$ ]] && continue
    echo "$line" | grep -E "^[a-z]+" | sed -e 's/foo/bar/g' | awk '{print $1}'
done < input.txt

result=$(find . -name '*.sh' -type f -print0 | xargs -0 wc -l)
files=`ls -1`
sum=$(( 2 + 3 * 4 ))
echo "Result: $result, sum: $sum, status: $?, pid: $$, args: $@ / $#"

cat <<EOF > out.txt
Heredoc with $NAME and $(date +%F)
  indented line
EOF

cat <<'RAW'
No expansion of $NAME here
RAW

{ echo one; echo two; } 2>/dev/null &
(cd /tmp && ls) || true
trap 'rm -f "$TMP"; exit' INT TERM EXIT
TMP=$(mktemp)
curl --silent --fail -H "Accept: application/json" "https://example.com/api?q=1" -o "$TMP"
