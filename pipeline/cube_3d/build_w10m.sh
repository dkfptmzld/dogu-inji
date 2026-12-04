cd "$(dirname "$0")" && cat src/base.js src/w810_body.js src/mirror_cards.js src/w10m_scenes.js > src/w10m.js && npx esbuild src/w10m.js --bundle --outfile=w10m.bundle.js --log-level=warning
