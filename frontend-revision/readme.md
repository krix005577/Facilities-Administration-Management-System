- No browser persistence/storage API is used by the source.
- `public/legacy-script.js` is removed.
- Initial records are embedded directly in `index.html` inside `<body>` under `#fa-embedded-html-data`.
- The data is represented as normal HTML text, for example:
  `<p><strong>id:</strong> 19</p><p><strong>contractType:</strong> Lease Contract</p>`
- React only reads that HTML and keeps any temporary edits in memory for the current page session.
- Login accounts are also embedded directly in `index.html`.
- No separate data JavaScript/JSON file is used.

The login screen is a frontend-only role preview. It does not validate or store demo credentials. The selected role controls UI visibility in runtime memory only. Replace the submit handler in `src/App.jsx` with the backend authentication API when the backend is connected.
