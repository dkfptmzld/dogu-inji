# 15주차 요트다이스: base + 공통 모형 + 장면
cd "$(dirname "$0")" && cat src/base.js src/w810_body.js src/w15y_scenes.js > src/w15y.js && npx esbuild src/w15y.js --bundle --outfile=w15y.bundle.js --log-level=warning
