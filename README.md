<p align="center">
  <img src="build/icon-256.png" width="88" alt="Dropy icon">
</p>

<h1 align="center">Dropy</h1>

<p align="center">
  A floating, always-on-top Windows widget for catching random ideas and tasks the second they show up —<br>
  tag them with one click, let the app guess the category, and see everything later as a mind map.
</p>

<p align="center">
  <a href="https://github.com/IbrahimAyed1/idea-drop/releases/latest"><b>Download for Windows</b></a> ·
  <a href="#features">Features</a> ·
  <a href="#build-from-source">Build from source</a> ·
  <a href="#العربية">العربية</a>
</p>

<p align="center">
  <img src="docs/screenshot-map.png" alt="Mind map view: ideas and tasks branching out around colored tags" width="100%">
</p>

## Why

Ideas arrive at the worst time — mid-meeting, mid-commit, mid-anything. Opening a notes app breaks focus, so most of them are lost. Dropy sits in the corner of your screen (or hides in the tray), takes one line of text, files it, and gets out of your way. When you're ready to think, the mind map shows what you've collected and what you've finished.

<p align="center">
  <img src="docs/screenshot-bubble.png" alt="The floating capture bubble suggesting the Work tag and detecting a task" width="400">
</p>

## Features

- **Floating capture bubble** – frameless, always on top, lives in the bottom-right corner.
- **Global hotkeys** – `Alt+Shift+I` opens the bubble from anywhere, `Alt+Shift+M` opens the mind map.
- **Tag pills** – click a colored tag, or type `#tag` inline. A `#new-tag` is created automatically.
- **Auto-categorize** – while you type, the most likely tag is outlined (keyword hints + what you've filed before). If you don't pick one, the suggestion is used.
- **Sub-tasks and sub-ideas** – after saving, click **+ Sub-item** to keep adding items under it, or add them from the item's panel on the map. Sub-items share their parent's tags, branch off it on the map, and parent tasks show progress like `2/3`.
- **Idea vs. task detection** – phrases like *"call…", "fix…", "need to… tomorrow"* (and some Arabic ones like *"لازم"*) are saved as tasks; start with `idea:` / `task:` (or `فكرة:` / `مهمة:`) to force the type, or switch it with one click.
- **Mind map** – radial map around your tags: dots are ideas, squares are tasks, checked squares are done. Pan, zoom, search, filter by type or by the last 7/30 days, and click a tag to focus on it.
- **Edit in place** – click any item to edit text, switch idea/task, re-tag, mark done, or delete.
- **Tray icon** – quick capture, open the map, *Start with Windows*, quit. Closing the window just hides it.
- **Private by default** – everything stays on your machine. No account, no server, no telemetry.
- **RTL-friendly** – text fields auto-detect direction, so Arabic notes display correctly.

## Install

1. Go to [Releases](https://github.com/IbrahimAyed1/idea-drop/releases/latest).
2. Download **`Dropy-Setup-x.y.z.exe`** (installer) or **`Dropy-x.y.z-win-x64.zip`** (portable – unzip and run `Dropy.exe`).
3. Windows SmartScreen may warn because the app isn't code-signed yet: click **More info → Run anyway**.

## Keyboard

| Action | Keys |
| --- | --- |
| Open the capture bubble | `Alt+Shift+I` |
| Open the mind map | `Alt+Shift+M` |
| Save | `Enter` |
| New line | `Shift+Enter` |
| Stop adding sub-items / back to the bubble / close the editor | `Esc` |

## Build from source

Requires Node.js 20+.

```bash
git clone https://github.com/IbrahimAyed1/idea-drop.git
cd idea-drop
npm install
npm start          # run in development
npm run dist       # Windows installer + zip in ./dist (run on Windows)
npm run dist:zip   # portable zip only (works on any OS)
```

Pushing a tag like `v1.0.1` runs the GitHub Actions workflow, which builds the Windows installer and attaches it to a GitHub Release.

## How it's built

The whole UI is one dependency-free HTML file, [`src/index.html`](src/index.html): plain JavaScript, hand-drawn SVG for the mind map, no framework.

The page talks to the desktop through a small API (`claude.use("desktop")`: window options, placement, global shortcuts, tray). In this repo, [`electron/preload.js`](electron/preload.js) implements that API on top of Electron. The same page also runs as a [Claude](https://claude.ai) artifact, where Claude's desktop app provides the API and syncs ideas to your account.

```
src/index.html       the app (UI, tagging, mind map, storage)
src/fonts/           Geist variable font (SIL OFL 1.1)
electron/main.js     window, hotkeys, tray, placement
electron/preload.js  desktop API bridge for the page
build/               app icons
```

Data is stored in the app's local storage (`%APPDATA%/Dropy`).

## Roadmap ideas

- Export / import (JSON, Markdown)
- Reminders for open tasks
- Optional sync (e.g. Supabase)
- Drag items between tags on the map

Contributions are welcome — open an issue or a pull request.

## Privacy

Dropy keeps everything on your PC and sends nothing anywhere. See [PRIVACY.md](PRIVACY.md).

## License

[MIT](LICENSE) © Ibrahim Ayed. The Geist font is licensed under the [SIL Open Font License 1.1](src/fonts/OFL-Geist.txt).

---

<div dir="rtl">

## العربية

**Dropy** نافذة صغيرة عائمة فوق كل البرامج على Windows، تلتقط فيها أي فكرة أو مهمة خلال ثانية.

- اضغط `Alt+Shift+I` من أي مكان، اكتب الفكرة، ثم Enter.
- اختر الوسم (Tag) بضغطة، أو اكتب `#اسم_الوسم`. التطبيق يقترح الوسم المناسب تلقائياً ويميّز المهمة من الفكرة.
- بعد ما تحفظ أي فكرة أو مهمة، اضغط **+ Sub-item** وضيف تحتها مهام أو أفكار فرعية.
- اضغط `Alt+Shift+M` لترى كل أفكارك ومهامك كخريطة ذهنية حول الوسوم، مع المهام المنجزة.
- كل البيانات محفوظة على جهازك فقط.

**التثبيت:** حمّل ملف الإعداد من صفحة [Releases](https://github.com/IbrahimAyed1/idea-drop/releases/latest).

</div>
