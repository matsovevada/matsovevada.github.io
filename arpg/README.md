# Embergrave

A tiny top-down ARPG (Path of Exile / Diablo style, simplified) that runs in the browser. Plain HTML, CSS and JavaScript, no build step.

## Run it

Open `index.html` in a browser, or serve the folder (for example the VS Code "Live Server" extension, or `npx serve`).

## Controls

| Input | Action |
| --- | --- |
| WASD / arrows | Move |
| Left click | Slash |
| Right click | Fireball (12 mana) |
| Space | Dash |
| 1 | Health flask |
| I | Inventory |
| P | Passive tree |

## Layout

- `index.html`: page shell and UI panels
- `css/style.css`: panel styling
- `js/game.js`: all game code (items, passives, enemies, combat, rendering, save)

Progress is saved in `localStorage` under `embergrave_v1`.

## Ideas

Walls and dungeon rooms, more skills, item crafting, sound, more enemy types and bosses.
