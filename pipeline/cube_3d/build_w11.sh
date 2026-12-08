cd "$(dirname "$0")" && cat src/base.js src/w810_body.js src/w11_scenes.js > src/w11.js && npx esbuild src/w11.js --bundle --outfile=w11.bundle.js --log-level=warning
