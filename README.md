Project: doc-converter-ui

## Overview

This repository contains a minimal Angular-based user interface for the DocConverter API. The UI provides a simple form to upload a document and request conversion (DOCX ↔ PDF). It is configured to call the API at `http://localhost:5072/api/convert` by default.

## Prerequisites

- Node.js (recommended LTS) and npm
- Angular CLI (optional for global commands)
- Git

## Recommended versions

- Node.js: latest LTS
- npm: bundled with Node.js
- When using the local package manager the project indicates `npm@11.13.0` in `package.json`.

## Clone

git clone https://your-repo-url.git
cd doc-converter/doc-converter-ui

## Install dependencies

npm install

## Available scripts

- `npm start` — start the dev server (`ng serve`) on port `4500`.
- `npm run build` — build the production bundle.
- `npm run watch` — build in watch mode.
- `npm test` — run unit tests.

## Configuration

The UI's API base URL is configured in `src/app/converter/converter.service.ts` as `http://localhost:5072/api/convert`. Update this value if your API runs on a different host or port. When running the Angular dev server, CORS must allow requests from `http://localhost:4500` (the backend CORS policy includes this origin by default).

## Running locally

1. Ensure the backend API is running (see DocConverter/README.md).
2. From the UI folder run:

npm start

3. Open a browser at `http://localhost:4500` and use the UI to upload files and download converted results.

## API usage (behind the scenes)

The UI performs a `POST` to `http://localhost:5072/api/convert/{mode}` with a `FormData` body containing a single field `file`. `{mode}` is either `docx-to-pdf` or `pdf-to-docx`.

Example curl (same as backend examples)

curl -X POST "http://localhost:5072/api/convert/docx-to-pdf" -F "file=@/path/to/input.docx" --output output.pdf

## Development notes

- The UI uses the native browser `fetch` through Angular's `HttpClient` (`withFetch()` configured in `app.config.ts`).
- For quick testing you can run the Angular dev server and call the API directly from the browser or via the UI.

## Troubleshooting

- If the UI is unable to contact the API, confirm the API is running and that CORS is configured correctly.
- Use browser devtools network tab to inspect requests and responses.

## Contributing

PRs are welcome. Please include a brief description of changes and testing steps.

## License

Specify license information here.
