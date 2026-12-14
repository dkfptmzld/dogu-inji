cd "$(dirname "$0")" && cat src/base.js src/w810_body.js src/w12_scenes.js > src/w12.js && npx esbuild src/w12.js --bundle --outfile=w12.bundle.js --log-level=warning
