# Aptly-SQL

Extract the entire ZIP. Open a terminal in the folder containing this README.
With Python 3 installed, run the following on Windows.

    py -m http.server 8001 --bind 127.0.0.1 --directory dist

On macOS or Linux replace py with python3. Open http://127.0.0.1:8001/ in your browser. Press Ctrl+C in the terminal to stop.

The HTML and styles are in dist/index.html. Edit dist/app.js for the practice workflow. No build step is needed.
Edit dist/lessons.js for exercises and dist/engine.js for grading. The SQLite worker requires HTTP. The bundled sql.js license is in dist/LICENSE.txt.

Progress stays in the browser for this local address. Your hosted history is separate.
The original Sites hosting manifest identifies the published project. Omit it for independent hosting and serve only dist.
