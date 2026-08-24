#!/bin/bash
# Phase B — run ONCE quirky.gg is live + attached to the playorbit project.
# Swaps the 20 deploy-domain strings, then you deploy.  Run from repo root.
set -e
FILES="common/config.js sitemap.xml robots.txt index.html $(ls apps/*/index.html)"
for f in $FILES; do
  [ -f "$f" ] && sed -i '' 's#playorbit\.pages\.dev#quirky.gg#g' "$f"
done
echo "swapped playorbit.pages.dev -> quirky.gg in code."
echo "remaining playorbit refs in code (should be none):"
grep -rn 'playorbit' $FILES 2>/dev/null || echo "  none ✅"
echo
echo "next: bump sw VERSION, then:"
echo "  npx -y wrangler@latest pages deploy . --project-name=playorbit --branch=main"
