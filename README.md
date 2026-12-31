# Gió hoa đăng (Lantern Wind)

A one-gesture sliding puzzle: swipe to call the wind, and bring every lantern to its dock. Includes a level editor with a live solver and a playtest log. Vietnamese and English.

**Play:** https://gio-hoa-dang.vercel.app

- Design document: [docs/GDD.md](docs/GDD.md)
- `src/core.ts`: rules · `src/solver.ts`: full-search solver and random bot · `src/levels.ts`: levels
- `tools/search.ts`: finds candidate levels, which were then selected and ordered

```sh
npm install
npm test
npm run build   # writes dist/index.html, open it in a browser
```

Built with Claude Code as coding partner: the prototype, the solver and levels 1–12.
