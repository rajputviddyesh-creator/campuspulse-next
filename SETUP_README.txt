CampusPulse — Windows setup (Vite command fix)

1. Extract this ZIP completely with File Explorer > Extract All. Do not run from the ZIP preview.
2. Open the extracted CampusPulse folder. package.json and START_CAMPUSPULSE.bat should be directly inside it.
3. Double-click START_CAMPUSPULSE.bat. It checks Node.js, installs dependencies if needed, and starts Vite by calling its JavaScript entry point directly. This avoids relying on the Windows node_modules/.bin/vite.cmd shim.
4. When the terminal says VITE ready, open http://localhost:5173/ in Chrome.
5. Keep the terminal window open while using the app. Press Ctrl+C to stop it.

You can also use the VS Code terminal in this folder:
  npm.cmd install
  npm.cmd run dev

The npm scripts now invoke Vite and TypeScript directly through Node, rather than using their .bin command shims.

Requirements: Node.js LTS and an internet connection for first-time dependency installation.
Student login and registration are not required. Local prototype data remains browser-local unless a cloud backend is configured.
