Quiz Show Scoreboard

What this is
- A simple 2-page website for a 3-contestant quiz show (Red / Yellow / Blue).
- Scoring buttons:
  - +10 for a correct answer
  - +20 for making the audience laugh
- Each contestant also has a custom box to add/subtract any integer (supports negatives).
- Names and scores persist in the browser (refresh won’t wipe them).

Files
- index.html        (enter contestant names)
- scoreboard.html   (scoring dashboard)
- styles.css        (styling)
- app.js            (logic + localStorage persistence)

How to use
1) Open index.html in a browser (double-click it).
2) Enter the three contestant names (Red, Yellow, Blue).
3) Click “Go to scoreboard”.
4) On the scoreboard:
   - Click “+10 Correct” or “+20 Laugh” to add points.
   - Use the Custom box to type a number (e.g. 5 or -3) and click Apply.
   - Totals are shown under each contestant’s name.

Reset options
- On the setup page: “Reset” clears names and scores back to defaults.
- On the scoreboard page: “Reset scores” sets all scores back to 0 (names stay).

Notes
- Works offline (no internet needed).
- Runs as plain HTML/CSS/JS (no frameworks).
