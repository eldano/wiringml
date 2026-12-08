# WiringML

A declarative diagramming tool for documenting home electrical installations: write a YAML file, get an SVG diagram.

## How it works

Each YAML file declares a `schema`, which routes it through a three-stage pipeline: **parse → layout → render**.

| Schema   | Produces                                                                   |
| -------- | -------------------------------------------------------------------------- |
| `wiring` | Circuit schematics of components (switches, conduits, terminal blocks) joined by colored, auto-routed wires |
| `wall`   | Wall elevations with doors, windows and fixture placements                  |
| `room`   | Floor plans with walls, openings, door swings and dimensions                |

Each schema lives in its own folder under `src/schemas/`, so you can add a diagram type without touching the others.

## Usage

```bash
npm install

# Render one diagram to a standalone HTML page
node cli.js examples/LIV.S.yaml > LIV.S.html

# Browse all examples at http://localhost:3050 (reloads on changes)
npm start
```

## Technologies

- **Node.js**: CLI and a dependency-free HTTP dev server
- **js-yaml**: parses the diagram source files
- **SVG**: output format, generated as plain strings with no rendering library
- **elkjs**: installed for future automatic layout (not used yet)
- **nodemon**: restarts the dev server while you edit

See [ARCHITECTURE.md](ARCHITECTURE.md) for a detailed module breakdown.
