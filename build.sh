#!/bin/sh
# Render and Vercel run this. It copies the website from "src" into "public", the folder that goes online.
# Only known website file types are copied. Everything else is listed in the build log.
set -e
cd "$(dirname "$0")"
root=$PWD
rm -rf public
mkdir public
cd src
cp -P ./*.html ./*.css ./*.js robots.txt "$root/public/"
for d in */; do
  d=${d%/}
  case "$d" in tests|node_modules) continue ;; esac
  cp -RP "./$d" "$root/public/"
done
cd "$root"
# the bait records are made here, so the repo does not need 240 more files
mkdir -p public/vault/records
awk -v out=public/vault/records -f scripts/records.awk
find public -name '.*' ! -name . -prune -exec rm -rf {} +
find public -type d \( -iname tests -o -name node_modules \) -prune -exec rm -rf {} +
find public -type l -print -exec rm -f {} +
find public -type f ! \( -name '*.html' -o -name '*.css' -o -name '*.js' -o -name '*.woff2' -o -name '*.png' -o -name '*.jpg' -o -name '*.gif' -o -name '*.webp' -o -name '*.svg' -o -name '*LICENSE.txt' -o -path 'public/robots.txt' -o -path 'public/vault/*.txt' \) -print -exec rm -f {} +
for f in index.html lunar.css lunar.js pats.css pats.js nowruz.css nowruz.js monitor/index.html hotel-front-desk/index.html date-converter/index.html vault/env.txt vault/config.txt vault/db.txt vault/api.txt vault/vault.js vault/records/240.html; do
  test -f "public/$f"
done
# Vercel uses the sepehr.tech address, Render its own
if [ -n "$VERCEL" ]; then
  sed 's#https://sepehr-site.onrender.com/#https://sepehr.tech/#g' public/index.html > index.tmp
  mv index.tmp public/index.html
fi
echo "OK: website built, $(find public -type f | wc -l | tr -d ' ') files."
