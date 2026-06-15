# Solar Optix

Solar Optix is a responsive residential solar sizing dashboard. It estimates the recommended panel count, system capacity, roof area, yearly energy generation, savings, installed cost, payback period, and carbon offset from a home's energy inputs.

The repository also includes a standalone C++ console calculator using the same core sizing approach.

## Live Demo

[Open Solar Optix](https://anandavel-tech.github.io/solar-optix/)

## Project Screenshots

### Interactive 3D Dashboard

[![Solar Optix interactive 3D dashboard](docs/solar-optix-dashboard.png)](https://anandavel-tech.github.io/solar-optix/)

### Parametric Design Controls

[![Solar Optix parametric design controls](docs/solar-optix-design-controls.png)](https://anandavel-tech.github.io/solar-optix/)

## Features

- Live solar array sizing
- Roof-fit validation
- Annual generation and savings estimates
- Installed-cost and simple-payback estimates
- Responsive dashboard for desktop and mobile
- Standalone C++ calculator
- ESLint and production-build scripts

## Requirements

- Node.js 20.19 or newer
- npm 9 or newer
- Optional: a C++17 compiler such as `g++` for the console calculator

## Run the Web App

```bash
npm install
npm run dev
```

Open the local URL displayed by Vite, normally `http://localhost:5173`.

## Verify the Project

```bash
npm run lint
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Run the C++ Calculator

With MinGW/GCC:

```bash
g++ -std=c++17 -Wall -Wextra -pedantic SolarOptix.cpp -o solar-optix
./solar-optix
```

On Windows PowerShell:

```powershell
g++ -std=c++17 -Wall -Wextra -pedantic SolarOptix.cpp -o solar-optix.exe
.\solar-optix.exe
```

## Project Structure

```text
solar-optix-complete/
|-- src/
|   |-- App.jsx
|   |-- index.css
|   |-- main.jsx
|   `-- solar.js
|-- SolarOptix.cpp
|-- eslint.config.js
|-- index.html
|-- package.json
|-- vite.config.js
`-- README.md
```

## Calculation Notes

The calculator uses peak sun hours, panel wattage, and a configurable system-loss percentage to estimate required panel count and annual generation. Installed cost uses a preliminary estimate of `$2.40/W`.

These results are intended for early planning only. A qualified solar professional should confirm the final design, structural suitability, electrical requirements, local incentives, and permitting.

## Push to GitHub

```bash
git init
git add .
git commit -m "Initial Solar Optix release"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
git push -u origin main
```
