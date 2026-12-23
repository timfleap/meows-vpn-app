#!/usr/bin/env bash
# Собирает out/cartoon-kit.zip и out/guide.pdf для ребят.
set -euo pipefail
cd "$(dirname "$0")"; K=out/cartoon-kit; rm -rf out; mkdir -p $K/04-zero-gravity/src
cp kit/* prompt.md $K/; printf 'node_modules/\nout/\n__pycache__/\n' > $K/.gitignore
cp ../04-zero-gravity/package*.json $K/04-zero-gravity/; cp ../04-zero-gravity/src/kit.js $K/04-zero-gravity/src/
for d in 06-last-call 07-last-call-2; do (cd .. && tar cf - --exclude=out --exclude=__pycache__ $d) | tar xf - -C $K; done
node -e "const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage();await p.goto('file://'+process.cwd()+'/guide.html');await p.evaluate(()=>document.fonts.ready);await p.pdf({path:'out/guide.pdf',preferCSSPageSize:true});await b.close()})()"
cp out/guide.pdf $K/; (cd out && zip -qr cartoon-kit.zip cartoon-kit); rm -rf $K; ls -la out
