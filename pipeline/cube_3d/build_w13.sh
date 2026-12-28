# 13주차: base + 공통 모형 + w12의 손(makeGripHand) + 13주차 장면
cd "$(dirname "$0")" && { cat src/base.js src/w810_body.js; sed -n "/^const SKIN = /,/^  return g; }/p" src/w12_scenes.js | sed 's/0.34, 0.4, 4.0, 24/0.34, 0.5, 11, 24/; s/set(0, 0, 2.4)/set(0, 0, 5.9)/'; cat src/w13_scenes.js; } > src/w13.js && npx esbuild src/w13.js --bundle --loader:.jpg=dataurl --outfile=w13.bundle.js --log-level=warning
