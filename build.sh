#!/bin/sh
# Render and Vercel run this. It copies the website from "src" into "public", the folder that goes online.
# Only known website file types are copied. Hidden files, links and test folders stay out.
# It needs only cp, awk and sed. The Vercel build machine does not promise other tools, such as find.
set -e
cd "$(dirname "$0")"
rm -rf public
mkdir public

# $1 is a folder inside src with a slash at the end, or empty for src itself
copy() {
  for f in "src/$1"*; do
    name=${f#src/}
    if [ -L "$f" ]; then
      echo "not copied (link): $name"
    elif [ -d "$f" ]; then
      case "/$name" in
        */[Tt]ests|*/node_modules) ;;
        *) mkdir "public/$name"; copy "$name/" ;;
      esac
    else
      case "$name" in
        *.html|*.css|*.js|*.woff2|*.png|*.jpg|*.gif|*.webp|*.svg|*LICENSE.txt|robots.txt|vault/*.txt) cp "$f" "public/$name" ;;
        *) echo "not copied: $name" ;;
      esac
    fi
  done
}
copy ""

# the bait records are made here, so the repo does not need 240 more files
mkdir public/vault/records
awk -v out=public/vault/records -f scripts/records.awk

# stop if an important file is missing
for f in index.html 404.html robots.txt lunar.css lunar.js pats.css pats.js nowruz.css nowruz.js monitor/index.html hotel-front-desk/index.html date-converter/index.html vault/env.txt vault/config.txt vault/db.txt vault/api.txt vault/vault.js vault/records/240.html; do
  test -f "public/$f" || { echo "ERROR: public/$f is missing"; exit 1; }
done

# The link preview needs a full address. index.html has the Render one. On Vercel, use the main domain of
# the project, so the preview works on the vercel.app address and on a custom domain.
if [ -n "$VERCEL" ]; then
  site=${VERCEL_PROJECT_PRODUCTION_URL:-sepehr.tech}
  sed "s#https://sepehr-site.onrender.com/#https://$site/#g" src/index.html > public/index.html
fi
echo "OK: website built."
