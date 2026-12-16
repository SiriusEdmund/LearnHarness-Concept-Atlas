#!/bin/zsh
# Upgrade an existing macOS installation using two adjacent local checkouts.
set -eu
cd "${0:A:h}"
data="$HOME/Library/Application Support/LearnHarness/data"
plugin="$data/plugins/concept-atlas/dist"
teacher="$data/prompts/teacher"
prompts="../Learnharness-prompt-GraphicTeachingMethod/prompts/teacher"
if /usr/bin/pgrep -x LearnHarness >/dev/null 2>&1; then
  echo "请完全退出 LearnHarness 后重新运行。"
  exit 1
fi
typeset -a files destinations
for name in main.js backend.cjs manifest.json; do
  files+=("concept-atlas/dist/$name")
  destinations+=("$plugin/$name")
done
for name in 10-planning.md 20-teaching.md; do
  files+=("$prompts/$name")
  destinations+=("$teacher/$name")
done
for f in "${files[@]}" "${destinations[@]}"; do
  [[ -s "$f" && ! -L "$f" ]] || { echo "找不到所需的常规文件 $f。未更改任何内容。"; exit 1; }
done
umask 077
backup=$(/usr/bin/mktemp -d "$HOME/Library/Application Support/LearnHarness/atlas-backup.XXXXXXXX")
echo "旧版本备份保存在 $backup"
for f in "${destinations[@]}"; do /bin/cp -p "$f" "$backup/${f:t}"; done
rollback() {
  for f in "${destinations[@]}"; do /bin/cp -p "$backup/${f:t}" "$f"; done
  echo "更新未完成，已恢复旧版。"
}
trap 'rollback; exit 1' INT TERM HUP
for ((i=1; i<=${#files}; i++)); do
  if ! /bin/cp "${files[i]}" "${destinations[i]}" || ! /usr/bin/cmp -s "${files[i]}" "${destinations[i]}"; then
    rollback
    exit 1
  fi
done
trap - INT TERM HUP
echo "Concept Atlas 0.6.1 与规划、教学提示词已更新。重新启动 LearnHarness 即可。"
