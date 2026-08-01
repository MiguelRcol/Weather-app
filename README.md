# Atmos — Weather App

Atmos is a responsive weather application that shows current conditions and a five-day forecast for any city in the world. It is built with modular JavaScript, semantic HTML, CSS, and Webpack, using the Visual Crossing Timeline Weather API.

The interface starts in English and can be switched to Spanish at any time.

Live preview 

https://miguelrcol.github.io/Weather-app/

## Features

- Search weather by city or location.
- Current temperature, feels-like temperature, humidity, wind, rain probability, UV index, sunrise, and sunset.
- Five-day forecast with local SVG weather icons.
- English and Spanish interfaces with instant switching.
- Celsius/km/h and Fahrenheit/mph unit systems.
- Automatic light and dark themes based on the searched location.
- Manual Light and Dark theme overrides.
- Dynamic weather backgrounds for clear, cloudy, rainy, snowy, stormy, and nighttime conditions.
- A solar SVG atmosphere with distinct dawn, morning, afternoon, dusk, and night scenes based on each location's local time.
- Specific loading, network, authentication, rate-limit, and location errors.
- Last location, language, units, and theme preference stored in the browser.
- Responsive layout for desktop, tablet, and mobile.
- Keyboard navigation, visible focus states, ARIA status updates, and reduced-motion support.

## Design direction

Atmos uses an editorial, instrument-inspired interface rather than a traditional card dashboard. Current conditions are treated as the primary reading, supporting metrics are separated by precise rules, and the forecast behaves like a compact weather table. The visual system intentionally avoids decorative glass panels, animated gradient blobs, excessive corner rounding, and card-heavy layouts.

The palette is built around warm bone and charcoal surfaces with one weather-aware accent. Light and dark modes have independent colors instead of simply inverting the same interface. A restrained atmospheric SVG adds Apple-inspired color fields, solar forms, and subtle cyberpunk signal lines without competing with the data.

The final interaction pass follows relevant principles from Apple's
[Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/):
clear content hierarchy, system typography, restrained translucent materials,
comfortable control targets, visible interaction states, and support for
reduced motion, reduced transparency, and increased contrast. Atmos remains an
independent web design and doesn't reproduce Apple assets or product UI.

## Automatic theme behavior

The default theme preference is `Auto`. Atmos uses the current time in the searched location's timezone and compares it with that day's sunrise and sunset:

- Between sunrise and sunset: Light theme.
- Before sunrise or after sunset: Dark theme.

The atmospheric scene uses finer solar periods—dawn, morning, afternoon, dusk,
and night—and refreshes once per minute while the page remains open.

The theme button cycles through `Auto → Light → Dark`. A small `A` badge indicates that automatic mode is active. Manual preferences are preserved between visits.

## Tech stack

- JavaScript ES Modules
- HTML5 and responsive CSS
- Webpack 5
- Visual Crossing Timeline Weather API
- Node.js built-in test runner

## Getting started

### Requirements

- Node.js 22.22.2 or newer
- A [Visual Crossing Weather API](https://www.visualcrossing.com/weather-api) key

### Installation

```bash
git clone https://github.com/MiguelRcol/Weather-app.git
cd Weather-app
npm install
cp .env.example .env
```

Add your API key to `.env`:

```dotenv
VISUAL_CROSSING_API_KEY=your_api_key
```

Start the development server:

```bash
npm run dev
```

## Available scripts

```bash
npm run dev     # Start the Webpack development server
npm run build   # Create an optimized production bundle in dist/
npm test        # Run the automated test suite
```

## Project structure

```text
Weather-app/
├── public/
│   └── index.html
├── src/
│   ├── assets/icons/       # Local SVG weather icons
│   ├── modules/
│   │   ├── dom.js          # Safe DOM rendering and UI interactions
│   │   ├── i18n.js         # English and Spanish translations
│   │   ├── theme.js        # Automatic location-aware theme logic
│   │   ├── weatherApi.js   # Visual Crossing API client
│   │   ├── weatherData.js  # Data normalization and unit formatting
│   │   └── weatherIcons.js # Weather icon, label, and background mapping
│   ├── index.js            # Application state and main flow
│   └── styles.css          # Responsive light and dark design system
├── tests/                  # Unit and API behavior tests
└── webpack.config.js
```

## Testing

The suite covers:

- API URL creation and error classification.
- Weather data normalization.
- Celsius/Fahrenheit and km/h/mph conversion.
- Date formatting.
- English and Spanish translations.
- Automatic day/night resolution across timezones.
- Manual theme overrides and theme cycling.
- Search form wiring, loading/error/weather rendering, and language/unit toggles (against the real `public/index.html` markup via `jsdom`).

Tests run with Node's built-in test runner plus a small ESM loader (`tests/loaders/`) that stubs `.svg` imports, since Webpack's asset handling for icons isn't available outside a bundler.

Run it with:

```bash
npm test
```

## API key security

The `.env` file prevents the API key from being committed to Git. Because Atmos is a static frontend application deployed to GitHub Pages, Webpack must still include that key in the browser bundle — GitHub Pages cannot run server-side code, so there is no way to hide it from users who inspect the network tab.

To limit the blast radius while staying on GitHub Pages:

- In your Visual Crossing account, check whether your plan supports restricting the key by allowed domain/referrer, and if so, restrict it to your GitHub Pages domain.
- Use a key with a low request-per-day limit dedicated to this project, not a key shared with other apps.
- Rotate the key periodically, and immediately if you see unexpected usage.
- If a key has ever been committed to the repository, revoke it and create a new one before publishing.

If you outgrow these limits, the key can only be fully hidden by adding a small backend or serverless function (Netlify/Vercel/Cloudflare Functions) that proxies the Visual Crossing request — this requires moving off GitHub Pages for the API call.

## Continuous integration and deployment

`.github/workflows/deploy.yml` runs on every push and pull request against the
published production branch (`codex/atmos-premium-mvp`, with `main` also
supported):

1. Installs dependencies and runs the test suite (`npm test`).
2. Builds the production bundle (`npm run build`).
3. On pushes to either supported production branch, publishes `dist/` to
   GitHub Pages.

To enable it:

1. In the repository, add a secret named `VISUAL_CROSSING_API_KEY` under **Settings → Secrets and variables → Actions**.
2. Under **Settings → Pages**, set **Source** to **GitHub Actions**.
3. Push to the default branch — the site will be published at
   `https://<username>.github.io/Weather-app/`.

## Production build

```bash
npm run build
```

Webpack writes the optimized static application to `dist/`, ready to be deployed to GitHub Pages (or any static host such as Netlify, Vercel, or Cloudflare Pages).

## Spanish summary

Atmos es una aplicación meteorológica responsive con interfaz en inglés y español, conversión de unidades, pronóstico de cinco días y temas claro/oscuro. El modo automático determina el tema usando la hora, zona horaria, amanecer y atardecer de la ciudad consultada.

## License

ISC
