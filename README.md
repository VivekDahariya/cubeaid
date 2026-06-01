# CubeAid

A manual Rubik's Cube solver — no camera, no scanning errors, just accurate step-by-step solutions.

## Features

- **Manual cube input** — paint each face with a color palette
- **Smart validation** — checks sticker counts, piece combinations, and solvability
- **Kociemba solver** — powered by [rubik-solver](https://www.npmjs.com/package/rubik-solver)
- **3D visualization** — Three.js virtual cube shows each move
- **Step-by-step guidance** — human-readable move descriptions

## Fixed Orientation

| Color  | Face   |
|--------|--------|
| Green  | Front  |
| Red    | Right  |
| Blue   | Back   |
| Orange | Left   |
| White  | Up     |
| Yellow | Down   |

## Tech Stack

- React + TypeScript + Vite
- Tailwind CSS
- rubik-solver (Kociemba two-phase algorithm, ESM-native)
- Three.js + React Three Fiber

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Deploy to Vercel

1. Push this repo to GitHub
2. Import the project in [Vercel](https://vercel.com)
3. Vercel auto-detects Vite — no extra config needed

Or use the CLI:

```bash
npm i -g vercel
vercel
```

## License

MIT
