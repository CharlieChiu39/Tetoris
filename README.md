# Tetoris - HTML Canvas Tetris

Tetoris is a zero-dependency Tetris game built with HTML, CSS, and native JavaScript Canvas API. The project includes both a modular development version and a single-file submission version.

## Submission File

For assignment upload, use:

```text
submission.html
```

This file contains all HTML, CSS, and JavaScript in one file, so it can be opened directly in a browser without any extra assets, build tools, npm packages, or CDN dependencies.

## How to Run

Open `submission.html` directly with a browser.

You can also run the modular development version by opening:

```text
index.html
```

No installation is required.

## Controls

| Action | Key |
|---|---|
| Move left / right | Left / Right or A / D |
| Soft drop | Down or S |
| Rotate clockwise | Up or W |
| Rotate counterclockwise | Z |
| Hard drop | Space |
| Hold | C |
| Pause / resume | P |
| Restart | R |
| Toggle dark / light theme | T |
| Toggle sound | M |

The single-file version also includes on-screen control buttons for easier demonstration.

## Assignment Scoring Coverage

| Requirement | Score | Implementation |
|---|---:|---|
| Visual design | 10% | Colorful tetromino blocks, responsive layout, dark/light theme using CSS variables |
| Basic controls | 40% | Move, rotate, soft drop, hard drop, hold, DAS/ARR repeat handling |
| Game logic | 20% | Collision detection, lock behavior, wall kicks, top-out game over |
| Line clear and scoring | 15% | Full-line detection, line clear, score accumulation, level multiplier |
| Game flow | 5% | Start screen, pause, game over, restart |
| Bonus features | 10% | Sound effects, clear animation, particles, ghost piece, next queue, hold, level speed-up |

## Game Rules

- Board size: 10 columns x 20 rows.
- Pieces: standard 7 tetrominoes: I, O, T, S, Z, J, L.
- Randomizer: 7-bag piece queue.
- Rotation: SRS-style rotation with basic wall kicks.
- Scoring:
  - 1 line: 100 x level
  - 2 lines: 300 x level
  - 3 lines: 500 x level
  - 4 lines: 800 x level
- Level increases every 10 cleared lines.
- Game over occurs when a new piece collides immediately after spawning.

## Project Structure

```text
Tetoris/
|-- submission.html   Single-file assignment upload version
|-- index.html        Modular development entry
|-- style.css         Modular development styles
|-- js/
|   |-- main.js       Entry point and main loop
|   |-- game.js       State machine, scoring, level, piece flow
|   |-- board.js      Board matrix, collision, locking, line clear
|   |-- piece.js      Tetromino definitions, 7-bag, rotation data
|   |-- render.js     Canvas rendering for board, ghost, next, hold
|   |-- input.js      Keyboard input and repeat handling
|   |-- effects.js    Line clear flash and particles
|   `-- audio.js      Web Audio sound effects
`-- README.md
```

## Manual Test Checklist

- Start a new game and confirm the active piece appears on the board.
- Move left and right, including against both walls.
- Rotate pieces near walls to confirm wall kicks work.
- Use soft drop and hard drop.
- Use Hold once per falling piece.
- Clear one or more full rows and confirm score and line count update.
- Clear four rows at once and confirm Tetris scoring.
- Pause and resume the game.
- Restart after game over.
- Toggle light/dark theme and confirm block colors still render correctly.
- Toggle sound effects.

