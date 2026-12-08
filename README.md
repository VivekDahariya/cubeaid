# 🧩 CubeAid

### A manual Rubik's Cube solving assistant with a validated solver and animated 3D step-by-step guidance

CubeAid lets you enter the colours of a real Rubik's Cube by hand, checks that the cube can actually exist, and then walks you through a solution one move at a time on an interactive 3D cube. It needs no camera and no image recognition, and it runs entirely in the browser: no backend, no database, no paid API.

🌐 **Live Demo:** https://cubeaid.vercel.app/

---

# 📌 Current Status

| Area | Status |
|------|--------|
| Manual face-by-face entry with a live reference net | Implemented and tested |
| Quick Fill (type a scramble to fill all faces) | Implemented and tested |
| Piece-level validation (before solving) | Implemented and tested |
| Kociemba solving + independent solution check | Implemented and tested |
| Shortest solutions for nearly-solved cubes (≤ 8 moves) | Implemented and tested |
| Animated 3D move-by-move guidance | Implemented, tested and checked by hand in the browser |
| Orientation-independent entry (any way of holding the cube) | Not implemented (see Limitations) |

All checks are plain Node scripts under `scripts/` (see [Testing](#-testing)). There is no automated browser test suite and no CI.

---

# ✨ Screenshots

A walk through the whole flow, from the landing page to a solved cube. After the landing page, every screen uses one example: the Quick Fill scramble `U R2 B D' L2 F`, which the app solves in 6 steps.

### 1 · Landing page

![Landing page](./screenshots/01-landing.png)

The starting point. **Start Solving** opens the cube entry flow. **Contacts** and **What's New** open small popups.

### 2 · Cube entry: first face and the live reference net

![Cube entry, first face empty](./screenshots/02-entry-empty.png)

The entry screen on the first face (Green-centred, face 1 of 6). Only the locked centre sticker is filled. The **reference net** on the right unfolds the cube around the face being painted: unpainted squares are grey and only the six fixed centres are coloured. The orientation card says how to hold the cube, and the **Quick Fill** box at the bottom takes a scramble.

### 3 · Quick Fill: all six faces filled from a scramble

![Quick Fill after Fill Faces](./screenshots/03-quick-fill-filled.png)

After typing `U R2 B D' L2 F` and pressing **Fill Faces**, all six faces are filled at once and the app returns to the first face. The reference net now shows the whole cube, and a message confirms 6 faces were filled from 6 moves. Quick Fill only fills the faces: nothing is validated or solved yet.

### 4 · Last face, ready to check

![Last face of the entry flow](./screenshots/04-entry-last-face.png)

Stepping through with **Next Face** to the last face (Yellow-centred, face 6 of 6). The face being reviewed is outlined in the net, and the neighbour on each edge is named under it. On the last face, **Check Cube** replaces Next Face.

### 5 · Validation prompt

![Check Cube Configuration](./screenshots/05-check-cube.png)

Validation runs before the solver: sticker counts, centres, real corner and edge pieces, and twist, flip and parity checks.

### 6 · Cube valid

![Cube Configuration Valid](./screenshots/06-cube-valid.png)

The cube passed validation. **Generate Solution** builds the step-by-step solution, and **Back to Filling** returns to the entry screen.

### 7 · Solving: step 1 of 6

![Solve page, step 1 of 6](./screenshots/07-solve-step-1.png)

**Front Face Counterclockwise (F')**. The 3D cube shows the state before the move and turns the layer to be moved; here the animation is in progress. **Replay Move** repeats it, and the cube can be dragged to look around.

### 8 · Solving: step 6 of 6

![Solve page, step 6 of 6](./screenshots/08-solve-step-6.png)

**Top Face Counterclockwise (U')**, the last move. On the last step, **Finish** replaces Next Step.

### 9 · Cube solved

![Cube Solved in 6 Steps](./screenshots/09-cube-solved.png)

**Solved in 6 Steps.** The 6-move scramble is solved in 6 moves, which the shortest-solution search proves is the minimum. **Return Home** goes back to the landing page and **Solve Another Cube** starts a fresh entry.

---

# 🚀 Features

## 🎨 Manual Cube Input

- Paint each sticker with a colour palette, one face at a time, in a fixed order: Green, Red, Blue, Orange, White, Yellow.
- Centre stickers are pre-filled and locked.
- A **live reference net** sits beside the grid. It shows the cube unfolded around the face you are painting, with that face outlined. Faces you have already filled appear in it in their real position and rotation, so you can see which edge of your grid touches which neighbouring face. Unpainted squares are light grey and empty.
- Every face has a plain-language hold instruction, for example "Hold cube with White on top and Green facing you".

## ⚡ Quick Fill

Skip the painting: type a scramble and all six faces fill in at once. This is useful for trying the app, for demos, and for automated tests of the full flow.

- **Notation:** `U R F D L B` turn that face clockwise (Up, Right, Front, Down, Left, Back). Add `'` for counter-clockwise (`R'`) or `2` for a half turn (`R2`).
- **Format:** capital letters separated by spaces (commas and line breaks also work). Example: `U R2 B D' L2 F`.
- **Starting point:** a solved cube with White on top and Green in front. The moves are applied with the same cube library the solver uses, so the result is always a physically valid cube.
- **Stops at the filled grid:** Quick Fill only fills the faces and returns to the first face. You look through each face with **Next Face**, then press **Check Cube**. Validation and solving run exactly as for hand-entered cubes. Nothing is skipped.
- **Errors:** invalid input is rejected with a message naming the offending text. Lowercase letters, wide moves (`Rw`), slice moves (`M E S`), cube rotations (`x y z`) and more than 100 moves are not accepted.

## 🧭 Fixed Cube Orientation

| Colour | Face |
|--------|------|
| 🟩 Green | Front |
| 🟥 Red | Right |
| 🟦 Blue | Back |
| 🟧 Orange | Left |
| ⬜ White | Up |
| 🟨 Yellow | Down |

Faces are read row by row from their top-left corner:

- **Green, Red, Blue, Orange:** hold the cube with White on top and that colour facing you.
- **White:** hold the cube with Green facing you and read the White face as seen from above.
- **Yellow:** turn the cube so Yellow faces you and Green is on top.

## 🧪 Cube Validation

Validation runs before the solver, in this order:

1. All 54 stickers are filled.
2. Every colour appears exactly 9 times.
3. Each centre matches its face.
4. **Piece checks:** the stickers must form 8 real corners and 12 real edges, each present exactly once (for example "Impossible Corner: red-red-green" or "Duplicate Edge: green-red").
5. **Solvability checks:** corner twist, edge flip and permutation parity must all be consistent (for example "One Corner Is Twisted In Place" or "Two Pieces Are Swapped").

If every sticker count is right but a face was entered rotated, the piece checks catch it and suggest checking each face against the reference.

**Why the piece checks matter:** the solving library returns a move list even for impossible cubes, and on some impossible states (such as a rotated face) its search never finishes and freezes the browser tab. CubeAid therefore rejects impossible cubes before the solver sees them.

## 🧠 Solving

- **Shortest first:** a meet-in-the-middle search looks up to 4 moves forward from your cube and 4 moves back from a solved cube. When a solution of 8 moves or fewer exists, this finds a **provably shortest** one. A cube one turn from solved is solved in 1 move.
- **Kociemba fallback:** otherwise the Kociemba two-phase algorithm (`rubik-solver`) solves it. It is fast, and for a fully scrambled cube it usually returns 18–22 moves, but it does **not** guarantee the shortest solution.
- **Independent check:** every solution is replayed on a fresh copy of your cube and must end solved, otherwise it is rejected.
- Solver tables take about a second to build the first time you generate a solution.

## 🧊 Animated 3D Guidance

- A rotatable Three.js cube built with React Three Fiber.
- At each step the cube shows the state **before** the move; the text names the move, and the layer to turn rotates in place (0.5 s for a quarter turn, 0.8 s for a half turn). The animation ends exactly at the solver's resulting state.
- **Replay Move** repeats the animation. Drag to look around at any time.
- Respects the system "reduce motion" setting.
- The starting view and lighting are tuned so the top, front and right faces are all visible and sticker colours look true.

---

# 🏗️ How It Works

```
Manual input or Quick Fill
        ↓
Six face grids (in the fixed orientation)
        ↓
54-character facelet string (U R F D L B order)
        ↓
Validation: counts → centres → pieces → twist / flip / parity
        ↓
Solving: shortest search (≤ 8 moves) → else Kociemba
        ↓
Replay check: the moves must really solve this cube
        ↓
Parsed moves → animated 3D step-by-step guide
```

## Facelet representation

The solver works on a 54-character string in the order **U R F D L B**, nine stickers per face, each face read row by row from its top-left (U 0–8, R 9–17, F 18–26, D 27–35, L 36–44, B 45–53). Colours map to letters by face: White = U, Red = R, Green = F, Yellow = D, Orange = L, Blue = B.

## Project structure

```
src/
  components/
    landing/       Landing page, Contacts and What's New popups
    cube-entry/    Face grid, palette, live reference net, Quick Fill, entry flow
    solve/         Solve page and the 3D cube
    layout/ ui/    Shared layout, buttons, modal, spinner
  context/         App state (stage, faces, validation, solution) and useCube()
  constants/       Colours, face order, hold instructions
  utils/
    cubeStateConversion.ts   faces <-> facelet string
    cubeValidation.ts        sticker, centre and count checks
    cubePieces.ts            piece, twist, flip and parity checks
    scramble.ts              Quick Fill parser and scramble -> faces
    shortSolution.ts         meet-in-the-middle shortest search
    solver.ts                solving + replay check
    cubeNet.ts               reference-net layout from one adjacency table
    cubeLayers.ts            which cubies turn, and by what angle
    moveDescriptions.ts      move text for each step
scripts/           Node test scripts
```

---

# 🛠 Tech Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS
- **Cube engine:** `rubik-solver` (Kociemba two-phase algorithm)
- **3D:** Three.js, React Three Fiber, Drei
- **Hosting:** Vercel (static site)

---

# 🧪 Testing

Each script compiles the real `src/` code and prints `RESULT: N passed, M failed`. Run them from the project root:

| Command | What it checks |
|---------|----------------|
| `node scripts/verify-solver.cjs` | The solver solves scrambled cubes and rejects impossible ones |
| `node scripts/verify-validation.cjs` | Random real cubes are accepted; rotated faces, twisted corners, flipped edges and swapped pieces are rejected |
| `node scripts/verify-quickfill.cjs` | Scramble parsing, errors, and that Quick Fill cubes validate and solve |
| `node scripts/verify-short-solution.cjs` | Short solutions are shortest (against an independent brute-force search), never longer than Kociemba, and valid (takes about a minute) |
| `node scripts/verify-3d-mapping.cjs` | Facelets map to the right 3D cubie positions |
| `node scripts/verify-net-layout.cjs` | The reference net's neighbours and rotations are consistent across folds |
| `node scripts/verify-live-net.cjs` | The live net shows painted faces in the right place |
| `node scripts/verify-animation.cjs` | The animated layer turn ends exactly at the solver's after-state |

Type checking and linting:

```bash
npx tsc -b
npm run lint
```

What is **not** covered by automated tests: the visual look of the 3D scene, and the interface flow in a real browser. Those are checked by hand.

---

# ⚠ Limitations

- **Fixed orientation:** you must hold the physical cube the way each face's instruction says. Entering a face rotated or mirrored gives a different cube, which is normally caught by validation but cannot always be told apart from a genuinely different valid cube.
- **Solutions are not guaranteed shortest** beyond 8 moves. A fully scrambled cube typically gets 18–22 moves.
- **Solver runs on the main thread.** Generating a solution takes under a second after the one-time table build, during which the page shows a loading state.
- **Manual entry only:** there is no camera scanning.

---

# 📦 Installation

```bash
git clone https://github.com/VivekDahariya/cubeaid.git
cd cubeaid
npm install
npm run dev
```

The app opens at http://localhost:5173/.

# 🏭 Production Build

```bash
npm run build      # type-check, then build to dist/
npm run preview    # serve the production build locally
```

# 🚀 Deployment

CubeAid is a static site deployed on Vercel. To deploy your own copy: fork the repository, import it into Vercel, and deploy with the default Vite settings. `vercel.json` rewrites all routes to `index.html`. No environment variables are needed.

---

# 📈 Future Improvements

- 📷 Camera-based cube scanning.
- 🔄 Orientation-independent physical cube input.
- 📱 Progressive Web App (PWA) support.
- 🌍 Multi-language support.
- 📊 Solve history and statistics.
- 🧵 Run the solver in a Web Worker so the page never pauses.
- 🔎 Longer optimal-solution search for deeper cubes.

---

# 🤝 Contributing

Contributions, issues and suggestions are welcome. Fork the repository and open a pull request. Please run the type check, the linter and the test scripts above before submitting.

# 👨‍💻 Developer

Built by **Vivek Dahariya**

GitHub: https://github.com/VivekDahariya
