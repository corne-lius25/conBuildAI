# conBuildAI frontend

React + TypeScript + Vite. Uses simulated data in `src/data.ts`; it is not connected to a backend yet.

## Run

Open a terminal in this folder (the one containing `package.json`):

    npm install
    npm run build    # type-checks and builds; fix any errors it prints
    npm run dev      # then open http://localhost:5173/

## If the page is blank

1. Read the terminal output of `npm run dev` for errors.
2. Open the browser console (F12) and read the red errors.
3. Confirm `index.html` contains `<div id="root"></div>` and a script pointing to `/src/main.tsx`.
