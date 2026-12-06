#!/usr/bin/env bash
#
# 把 myw3 模板的新提交合并到当前派生站点。
#
# 用法：
#   tools/sync-template.sh                 # 严格模式：非站点自有文件冲突时停下
#   tools/sync-template.sh --prefer-site   # 冲突时优先保留本站版本
#
# 站点自有文件（content/**、lib/site-config.ts、public/CNAME）由
# .gitattributes 的 merge=ours 自动保留本站版本。
#
# 环境变量：
#   TEMPLATE_REMOTE  模板远程名（默认 template）
#   TEMPLATE_BRANCH  模板分支（默认 main）
#   TEMPLATE_REPO    模板仓库地址；远程不存在时自动添加
set -euo pipefail

TEMPLATE_REMOTE="${TEMPLATE_REMOTE:-template}"
TEMPLATE_BRANCH="${TEMPLATE_BRANCH:-main}"
TEMPLATE_REPO="${TEMPLATE_REPO:-git@githubvzz.com:gdvzz/myw3.git}"
PREFER_SITE=0

usage() {
  cat <<'EOF'
用法：tools/sync-template.sh [--prefer-site]

  --prefer-site   合并冲突时优先保留本站版本（非站点自有文件也一样）

环境变量：
  TEMPLATE_REMOTE  模板远程名（默认 template）
  TEMPLATE_BRANCH  模板分支（默认 main）
  TEMPLATE_REPO    模板仓库地址（远程不存在时使用）
EOF
}

for arg in "$@"; do
  case "$arg" in
    --prefer-site) PREFER_SITE=1 ;;
    -h|--help) usage; exit 0 ;;
    *) echo "未知参数：$arg" >&2; usage; exit 1 ;;
  esac
done

cd "$(git rev-parse --show-toplevel)"

if ! git remote get-url "$TEMPLATE_REMOTE" >/dev/null 2>&1; then
  echo "==> 添加模板远程 ${TEMPLATE_REMOTE} -> ${TEMPLATE_REPO}"
  git remote add "$TEMPLATE_REMOTE" "$TEMPLATE_REPO"
fi

if [[ -n "$(git status --porcelain)" ]]; then
  echo "错误：工作区有未提交改动，请先 commit 或 stash。" >&2
  git status --short >&2
  exit 1
fi

# .gitattributes 中的 merge=ours 需要这个本地驱动。
git config merge.ours.driver true

echo "==> 获取模板更新"
git fetch --prune "$TEMPLATE_REMOTE" "$TEMPLATE_BRANCH"

upstream="${TEMPLATE_REMOTE}/${TEMPLATE_BRANCH}"
if ! git rev-parse --verify --quiet "$upstream" >/dev/null; then
  echo "错误：找不到 ${upstream}，请检查模板远程与分支名。" >&2
  exit 1
fi

incoming_count="$(git rev-list --count "HEAD..${upstream}")"
if [[ "$incoming_count" == "0" ]]; then
  echo "==> 已是最新，没有需要同步的模板提交。"
  exit 0
fi

echo "==> 模板有 ${incoming_count} 个新提交："
git --no-pager log --oneline --decorate "HEAD..${upstream}"

added_content="$(git diff --name-only --diff-filter=A "HEAD..${upstream}" -- content || true)"
if [[ -n "$added_content" ]]; then
  echo
  echo "提示：模板新增了以下内容文件，合并后如不需要可删除："
  echo "$added_content" | sed 's/^/  - /'
fi

merge_args=(--no-ff --no-commit)
if [[ "$PREFER_SITE" == "1" ]]; then
  merge_args+=(-X ours)
  echo
  echo "==> 合并模式：冲突时优先保留本站版本"
else
  echo
  echo "==> 合并模式：仅站点自有文件自动保留本站版本，其他冲突需人工处理"
fi

if ! git merge "${merge_args[@]}" "$upstream"; then
  if [[ ! -f .git/MERGE_HEAD ]]; then
    echo "合并失败，已停止。" >&2
    exit 1
  fi
fi

conflicts="$(git diff --name-only --diff-filter=U || true)"
if [[ -n "$conflicts" ]]; then
  echo
  echo "存在需要人工处理的冲突："
  echo "$conflicts" | sed 's/^/  - /'
  echo
  echo "处理并 git add 后执行：git commit"
  echo "放弃本次同步：git merge --abort"
  exit 1
fi

if [[ ! -f .git/MERGE_HEAD ]]; then
  echo "==> 没有产生合并提交（可能已快进），无需提交。"
  exit 0
fi

git commit -m "chore: sync template ${TEMPLATE_REMOTE}/${TEMPLATE_BRANCH} ($(git rev-parse --short "$upstream"))"

echo
echo "==> 同步完成。推送前建议先验证："
echo "    npm run typecheck && npm run build:static"
echo "    如果模板改动了 lib/site-config.ts 的结构，请手动检查本站字段是否完整。"
