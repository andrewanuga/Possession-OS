# Tech steering

- Electron, plain JavaScript (CommonJS), no framework, no bundler.
- No native npm dependencies. OS access is PowerShell and built-in Windows tools only, wrapped in `src/native.js`.
- Keep logic pure and testable in `src/engine.js` and `src/tasks.js`; keep Electron and OS calls out of them.
- Renderer windows use `contextIsolation: true`, a preload bridge, and a strict CSP (`script-src 'self'`). No inline scripts.
- Tests use `node:test`. Run `npm test` after any change to `src/engine.js`, `src/tasks.js` or `test/`.
- Write tests first for new engine behavior.
