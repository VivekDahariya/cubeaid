# 🧩 CubeAid

### A modern manual Rubik's Cube solving assistant with 3D step-by-step visualization

CubeAid allows users to manually enter Rubik's Cube colors, validate the cube state, and explore algorithm-generated solving steps through an interactive 3D interface — without relying on cameras or image recognition.

🌐 **Live Demo:** https://cubeaid.vercel.app/

---

# ⚠ Current Status (v1)

CubeAid v1 successfully demonstrates the complete architecture of a manual cube-solving system:

- Manual face-by-face cube entry
- Fixed cube orientation guidance
- Cube state validation
- Kociemba-based solving engine integration
- Interactive 3D cube visualization

The current version requires strict adherence to the defined cube orientation while entering a physical cube.

The Kociemba solver itself works correctly; however, translating every possible real-world physical cube orientation into a perfectly matching internal facelet representation is an ongoing area of improvement.

This project is actively being improved to achieve a more robust and orientation-independent cube entry experience.

---

# ✨ Screenshots

### 🏠 Landing Page

![Landing Page](./screenshots/home.png)

### 🎨 Cube Input

![Cube Input](./screenshots/input.png)

### 🧠 Solution Guide & 3D Cube

![Solver](./screenshots/solver.png)

---

# 🚀 Features

## 🎨 Manual Cube Input

- Paint each sticker using a simple color palette.
- No camera permissions.
- No image recognition errors.
- Clear face-by-face entry workflow.

---

## 🧭 Guided Cube Orientation

CubeAid follows a fixed cube coordinate system:

| Color | Face |
|-------|------|
| 🟩 Green | Front |
| 🟥 Red | Right |
| 🟦 Blue | Back |
| 🟧 Orange | Left |
| ⬜ White | Up |
| 🟨 Yellow | Down |

The interface provides orientation instructions to help users maintain consistent cube positioning during input.

---

## 🧪 Cube Validation

Before attempting a solve, CubeAid verifies:

- All 54 stickers are filled.
- Every color appears exactly 9 times.
- Center colors match the expected orientation.
- The cube represents a mathematically valid state.

---

## 🧠 Kociemba-Based Solving Engine

CubeAid integrates the Kociemba two-phase solving algorithm through the `rubik-solver` package.

The solving engine operates on a 54-character facelet representation generated from the user's manual cube input.

---

## 🧊 Interactive 3D Visualization

- Fully rotatable Three.js Rubik's Cube.
- Displays the current cube state.
- Shows generated solving steps visually.
- Built using React Three Fiber.

---

# 🏗️ System Pipeline

```
User Manual Input
        ↓
Cube Orientation Rules
        ↓
Facelet String Conversion
        ↓
Cube Validation
        ↓
Kociemba Solver Engine
        ↓
Move Generation
        ↓
3D Visualization
```

---

# 🛠 Tech Stack

## Frontend

- React
- TypeScript
- Vite
- Tailwind CSS

## Cube Engine

- rubik-solver
- Kociemba Two-Phase Algorithm

## 3D Graphics

- Three.js
- React Three Fiber
- Drei

---

# 📦 Installation

Clone the repository:

```bash
git clone https://github.com/VivekDahariya/cubeaid.git
```

Go to the project directory:

```bash
cd cubeaid
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

---

# 🏭 Production Build

Create a production build:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

---

# 🚀 Deployment

CubeAid is deployed using Vercel.

To deploy your own instance:

1. Fork the repository.
2. Import it into Vercel.
3. Vercel automatically detects the Vite configuration.
4. Deploy with default settings.

No environment variables are required.

---

# 📈 Future Improvements

- 📷 Camera-based cube scanning.
- 🔄 Orientation-independent physical cube input.
- 🎞 Smooth move-by-move cube animations.
- 📱 Progressive Web App (PWA) support.
- 🌍 Multi-language support.
- 📊 Solve history and statistics.
- ⚡ Further performance optimizations.

---

# 🤝 Contributing

Contributions, issues, and suggestions are welcome.

Feel free to fork the repository and submit a pull request.

---

# 📄 License

This project is licensed under the MIT License.

---

# 👨‍💻 Developer

Built with ❤️ by **Vivek Dahariya**

GitHub:
https://github.com/VivekDahariya
