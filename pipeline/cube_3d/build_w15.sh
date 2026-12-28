# 15주차 총알블록: base + 공통 모형 + 장면
cd "$(dirname "$0")" && cat src/base.js src/w810_body.js src/w15_scenes.js > src/w15.js && npx esbuild src/w15.js --bundle --outfile=w15.bundle.js --log-level=warning
