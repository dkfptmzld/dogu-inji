# dogu-inji — offline teaching kit for senior cognitive activities

**License:** MIT

dogu-inji is a free, offline-first teaching kit for **tool-based cognitive activities** (도구인지 활동). These are structured exercises with simple props, such as cubes and rubber bands, that help older adults keep memory, attention and hand–eye coordination active.

Senior centers and community halls often have no reliable internet. So the whole kit is **one HTML file plus a folder of videos** that instructors copy to a USB stick and open in any browser.

## Screenshots

<img src="docs/screenshots/menu.png" alt="Weekly program menu: 52 programs, each with its own lesson" width="760">

<p>
  <img src="docs/screenshots/lesson-title.png" alt="Lesson title slide with the props to prepare" width="375">
  <img src="docs/screenshots/lesson-3d.png" alt="3D demonstration of the color-cube activity" width="375">
</p>

*The weekly menu (52 programs, 11 with demo videos so far), a lesson's opening slide listing the props, and a 3D demonstration of the "color cube" activity. Large type is used so it can be shown on a TV in a senior center.*

## What's inside

| Path | What it is |
|---|---|
| `deliverable/도구인지활동.html` | The slide-style tutorial: each activity with goals, steps and tips for instructors |
| `deliverable/videos/` | Short demonstration videos for each activity, including 3D renders |
| `pipeline/` | Scripts that build the kit: 3D cube animations (three.js + Playwright) and a single-file mobile version (`python pipeline/build_mobile.py`) |

## Use it in a class

1. Download this repository (Code → Download ZIP).
2. Copy the `deliverable/` folder to a USB stick.
3. On any computer, open `deliverable/도구인지활동.html` in a browser. No internet needed.

## Roadmap

- More activity sets: sports, recreation and cognitive modules
- Large-type and narration modes for older learners
- English documentation so other instructors can translate and adapt the kit

## Related

- [iruri](https://github.com/dkfptmzld/iruri): the operations platform these instructors use for class logs and settlement.

## License

Code and original teaching materials are released under the [MIT License](LICENSE). Third-party materials kept for reference, such as files in `originals/`, keep their own rights.

---

## 한국어 안내

### 도구인지 활동 (이루리 실버 스포츠)

어르신 도구인지 수업용 오프라인 튜토리얼. USB에 담아 인터넷 없이 브라우저로 여는 HTML 한 장 + 영상 폴더.

- 결과물: `deliverable/도구인지활동.html` + `deliverable/videos/`
- 휴대폰용 한 파일: `python pipeline/build_mobile.py` → `휴대폰용/도구인지활동_휴대폰용.html` (저장소에는 넣지 않음)
- 3D 영상: `pipeline/cube_3d` (three.js + Playwright 렌더, `npm i` 후 사용)
- 작업 방법·결정 이력·남은 일: [`CLAUDE.md`](CLAUDE.md)
