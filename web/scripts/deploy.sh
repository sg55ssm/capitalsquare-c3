#!/usr/bin/env bash
# Build web và đăng lên GitHub Pages (nhánh gh-pages) — không cần GitHub Actions.
# Dùng: cd web && npm run deploy
set -euo pipefail
cd "$(dirname "$0")/.."
REMOTE=$(git -C .. remote get-url origin)
npm run build
touch dist/.nojekyll
cd dist
rm -rf .git
git init -q -b gh-pages
git add -A
git -c user.name="${GIT_AUTHOR_NAME:-deploy}" -c user.email="${GIT_AUTHOR_EMAIL:-deploy@localhost}" commit -q -m "Deploy $(date +%Y-%m-%d\ %H:%M)"
git push -q -f "$REMOTE" gh-pages
rm -rf .git
echo "Đã đăng lên gh-pages. GitHub Pages sẽ cập nhật sau ~1 phút."
