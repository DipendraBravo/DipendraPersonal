# Project Context — DipendraPersonal

Yo file future AI/dev lai project chito bujhna banako ho.

## 1) Project Summary

- Yo repo **Dipendra Tamang ko personal portfolio website** ho.
- **Main focus = `frontend/` (React + TypeScript)**.
- **`backend/` cha, tara test/demo jasto ho** (portfolio frontend sanga currently integrated chaina). Backend lai normally change garnu pardaina unless user le specifically backend kaam magyo bhane.

## 2) Tech Stack

### Frontend (`frontend/`)
- React 18 + TypeScript (`react-scripts` / CRA setup)
- `react-router-dom` v7
- UI styling: custom CSS (`src/styles/portfolio.css`, `App.css`, `index.css`) + component classes
- Browser utilities:
  - PDF to Word: `pdfjs-dist` + `docx`
  - Image Compressor: browser Canvas API
- Static assets/public files: `frontend/public/` (includes `Dipendra-Tamang-CV.pdf`)

### Backend (`backend/`) — demo/test
- Spring Boot 3.4.4, Java 17, Maven
- Dependencies: Spring Web, Spring Data JPA, PostgreSQL driver, Lombok
- Package: `com.dipendratamang.webapp`

## 3) Repo Structure (important parts)

```text
.
├── README.md                     # minimal
├── PROJECT_CONTEXT.md            # yo handoff file
├── frontend/
│   ├── package.json
│   ├── public/
│   │   └── Dipendra-Tamang-CV.pdf
│   └── src/
│       ├── App.tsx               # routes + layout
│       ├── pages/
│       │   ├── Home.tsx          # main portfolio page
│       │   └── UtilitiesPage.tsx  # free browser tools
│       ├── components/
│       │   ├── Navbar/
│       │   ├── Footer/
│       │   └── Effects/           # ScrollReveal, IncidentSimulator
│       ├── data/
│       │   └── portfolioData.ts  # MAIN content source (profile, experience, projects, skills, etc.)
│       ├── utils/
│       │   └── pdfToWord.ts      # PDF -> DOCX conversion logic
│       └── styles/
│           └── portfolio.css
└── backend/
    ├── pom.xml
    └── src/main/
        ├── resources/application.properties
        └── java/com/dipendratamang/webapp/
            ├── WebappApplication.java
            ├── controller/       # HelloController, BookingController
            ├── service/          # BookingService
            ├── repository/       # BookingRepository
            ├── model/            # Booking
            ├── dto/              # BookingRequestDto, AvailabilityResponseDto
            └── cors/             # CorsConfig
```

## 4) Frontend Behavior (main app)

### Routes (`frontend/src/App.tsx`)
- `/` -> `HomePage` (portfolio)
- `/utilities` -> `UtilitiesPage` (free tools; tab via `?tool=`)
- `*` -> simple 404 page

### SEO (domain: `dipendratamang.com.np`)
- `frontend/public/index.html`: title, description, keywords (includes "Dipen", "Dipendra Tamang"), canonical, Open Graph, Twitter card, JSON-LD `Person` (alternateName: Dipen/Dipendra) + `WebSite`
- `frontend/public/robots.txt` + `frontend/public/sitemap.xml`
- `frontend/public/manifest.json` (real name/theme)
- `frontend/src/hooks/useSeo.ts`: per-route dynamic title, meta description, canonical & OG tags (used in `Home.tsx`, `UtilitiesPage.tsx`, `App.tsx` 404)

### AI Copilot Chat (keyless free model)
- Tab `?tool=ai-chat` in `UtilitiesPage.tsx`, featured card on `Home.tsx`, project entry in `portfolioData.ts`, highlighted pulsing "AI Copilot · Free" CTA in `Navbar.tsx` (desktop + mobile)
- `frontend/src/components/Chat/AiChat.tsx`: chat UI, suggested prompts, safe markdown-lite formatter, copy/clear/stop, rate-limit countdown
- `frontend/src/utils/aiChat.ts`: keyless free providers with automatic fallback (all CORS-enabled, no API key):
  1. `https://api.free.ai/v1/chat/completions` (`auto` → Qwen3-30B-A3B-Instruct, stronger ChatGPT-like quality)
  2. `https://api.apisfreellm.com/v1/chat/completions` (`free-ai`, 35B)
  3. `https://api.apiaifree.com/v1/chat/completions` (`free-ai`, 35B)
  4. `https://text.pollinations.ai/` (`openai-fast`, plain text fallback, ~45s cooldown)
- System prompt built from `portfolioData.ts` so answers stay accurate about Dipendra/Dipen; **website UI and AI replies are English-only** (international audience)
- HTTP 402/429/403 handled gracefully with retry/cooldown UI; a provider-side 403 is not caused by the portfolio prompt

### Home page (`frontend/src/pages/Home.tsx`)
Contains:
- Hero/bento intro + CV download/preview modal
- Current role highlight card
- Stats card
- Featured "PDF to Word" utility card
- `IncidentSimulator` interactive card
- Marquee skills strip
- Interactive experience/career explorer (select company/role)
- Skills filter/group view
- Projects section
- Certifications + Education
- Contact banner (CV download, copy email, phone)

### Content source of truth
Most portfolio content is centralized in:
- `frontend/src/data/portfolioData.ts`

Edit this file for:
- profile info (name, email, phone, links, CV path)
- experiences
- projects
- skill groups
- certifications
- education

### Utilities page (`frontend/src/pages/UtilitiesPage.tsx`)
Two tools (tab via `?tool=` query param):
- `pdf-to-word` (default): uploads/selects PDF and converts to `.docx` in browser
- `image-compressor`: compress/resize image in browser (JPEG/WebP/PNG), preview + download
  - Modes: **Quality** slider (10-100%) and **Target Size (KB)** (auto quality binary-search to hit desired file size)
  - Output format, max-width resize, quick presets, and live before/after size comparison (in KB too)

Both are client-side only (no server upload).

## 5) Backend (demo/test, not primary)

Backend looks like a small booking demo API.

### Endpoints
- `GET /api/hello` -> returns `"Hello World"`
- `POST /api/bookings` -> create booking
- `GET /api/bookings/availability?date=YYYY-MM-DD&from=...&to=...` -> seat availability map

### Booking logic (quick)
- Total seats: `11`
- Prevents duplicate booking for same route + date + seat
- Uses PostgreSQL via Spring Data JPA

### Config
- `backend/src/main/resources/application.properties`
- CORS currently allows all (`CorsConfig` + `cors.allowed-origins=*`)

## 6) How to Run

### Frontend
From `frontend/`:
```bash
npm install
npm start
```

Build:
```bash
npm run build
```

Notes:
- `package.json` has `"proxy": "http://localhost:8080"` (not currently important for portfolio UI).
- Build script uses Windows-style `set NODE_OPTIONS=--openssl-legacy-provider ...`.

### Backend (only if needed)
From `backend/`:
```bash
mvnw spring-boot:run
```
(or `./mvnw spring-boot:run` on Unix-like shells)

## 7) Known Gotchas / Cleanup Notes

- `README.md` is minimal; use this file as the real project handoff.
- Backend `application.properties` contains **hardcoded DB credentials**. If backend is ever used for real, move secrets to environment variables / secret manager and rotate credentials.
- Frontend source has some encoding/mojibake characters in a few strings (e.g., dash/bullet artifacts like `�?"`, `A�`). Be careful when editing text; prefer clean Unicode characters.
- Root has `package-lock.json` but no root `package.json` (frontend has its own package files).
- Portfolio is mostly static/content-driven; for most UI/content requests, start in `frontend/src/data/portfolioData.ts` and `frontend/src/pages/Home.tsx`.

## 8) Good Starting Points (for future AI)

- **Change portfolio text/content:** `frontend/src/data/portfolioData.ts`
- **Change homepage layout/sections:** `frontend/src/pages/Home.tsx`
- **Change navbar/footer:** `frontend/src/components/Navbar/Navbar.tsx`, `frontend/src/components/Footer/Footer.tsx`
- **Change/add utility tools:** `frontend/src/pages/UtilitiesPage.tsx` (+ `frontend/src/utils/`)
- **Change CV file:** replace `frontend/public/Dipendra-Tamang-CV.pdf` (and keep `PROFILE.cvUrl/cvFileName` in sync)
- **Backend work (only if requested):** start at `backend/src/main/java/com/dipendratamang/webapp/controller/` and `service/`
