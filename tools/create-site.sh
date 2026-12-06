#!/usr/bin/env bash
#
# 从 myw3 模板创建一个派生站点，并保留与模板共享的 Git 历史。
#
# 用法：
#   tools/create-site.sh <站点名> [目标目录]
#
# 示例：
#   tools/create-site.sh gdw3
#   tools/create-site.sh aiw3 ~/gdvzz/aiw3
#
# 环境变量：
#   TEMPLATE_REPO  模板仓库地址（默认 git@githubvzz.com:gdvzz/myw3.git）
#   SITE_OWNER     新仓库所属账号（默认 gdvzz）
#   SITE_HOST      SSH 别名（默认 githubvzz.com）
#
# 说明：
#   - 目标仓库需先在 GitHub 建好空仓库（不要勾选 README / .gitignore / License）。
#   - 模板是 SHA-256 对象格式，目标仓库也必须为 SHA-256。
#   - 脚本会把模板远程命名为 template，把 origin 指向新仓库。
set -euo pipefail

TEMPLATE_REPO="${TEMPLATE_REPO:-git@githubvzz.com:gdvzz/myw3.git}"
SITE_OWNER="${SITE_OWNER:-gdvzz}"
SITE_HOST="${SITE_HOST:-githubvzz.com}"

usage() {
  cat <<'EOF'
用法：tools/create-site.sh <站点名> [目标目录]

参数：
  站点名      新仓库名，例如 gdw3、aiw3
  目标目录    可选，默认 ~/gdvzz/<站点名>

环境变量：
  TEMPLATE_REPO  模板仓库地址（默认 git@githubvzz.com:gdvzz/myw3.git）
  SITE_OWNER     新仓库所属账号（默认 gdvzz）
  SITE_HOST      SSH 别名（默认 githubvzz.com）
EOF
}

if [[ $# -lt 1 || $# -gt 2 ]]; then
  usage
  exit 1
fi

site_name="$1"
target="${2:-$HOME/gdvzz/$site_name}"

if [[ -e "$target" ]]; then
  echo "错误：目标目录已存在：$target" >&2
  exit 1
fi

echo "==> 克隆模板：$TEMPLATE_REPO"
git clone "$TEMPLATE_REPO" "$target"
cd "$target"

# 保留模板历史，后续用 merge 同步；origin 指向真正要发布的站点仓库。
git remote rename origin template
site_remote="git@${SITE_HOST}:${SITE_OWNER}/${site_name}.git"
git remote add origin "$site_remote"
git config merge.ours.driver true

local_format="$(git rev-parse --show-object-format)"

echo
echo "==> 已创建：$target"
echo "    template   = $(git remote get-url template)"
echo "    origin     = $(git remote get-url origin)"
echo "    对象格式   = ${local_format}"
echo "    当前分支   = $(git branch --show-current)"
echo
echo "接下来："
echo "  1. 修改 lib/site-config.ts、content/ 等站点资料"
echo "  2. npm run dev 预览"
echo "  3. git add -A && git commit -m \"Customize site\""
echo "  4. git push -u origin main"
echo "  5. GitHub 仓库 Settings → Pages → Source 选择 GitHub Actions"
echo

# 若目标空仓库已存在，直接完成首次推送；否则给出提示。
# 注意：空仓库的 ls-remote 输出为空但退出码为 0，不能用 --exit-code 判断。
if remote_refs="$(git ls-remote origin 2>/dev/null)"; then
  if [[ -n "$remote_refs" ]]; then
    echo "提示：origin 已有提交，未自动推送。确认后再执行 git push -u origin main。"
  else
    echo "==> origin 是空仓库，推送模板初始提交"
    if ! git push -u origin HEAD:main; then
      echo "推送失败。若提示 hash algorithm，请确认目标仓库为 SHA-256 对象格式。" >&2
      exit 1
    fi
  fi
else
  echo "提示：暂时无法访问 origin（仓库可能尚未创建）。"
  echo "      建好空仓库 ${SITE_OWNER}/${site_name} 后执行：git push -u origin main"
fi
