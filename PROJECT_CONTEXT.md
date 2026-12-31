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
  - PDF to Word: `pdfjs-dist` + `docx` (lazy-loaded on demand)
  - PDF Toolkit (merge, split/extract, organize & rotate, PDF→images, watermark & page numbers, images→PDF): `pdf-lib` (dynamic `import()`) + `pdfjs-dist` (dynamic `import()` for thumbnails and PDF→images, worker from cdnjs)
  - Image Compressor: browser Canvas API
  - Photo Studio (passport/visa/Loksewa photo maker at 300 DPI with A4 print sheets + bulk image converter/EXIF stripper): browser Canvas API
  - Screenshot Beautifier (gradient mockups, window frame, Ctrl+V paste, 2× PNG): browser Canvas API
  - QR Code Generator: `qrcode` (dynamic `import()`)
  - Nepali Date Converter (BS ↔ AD, 2000–2090 BS): `nepali-date-converter`
  - Nepal Hub (land area converter Ropani/Aana/Paisa/Dam & Bigha/Kattha/Dhur, Romanized Nepali → Unicode typing, loan EMI & Nepal income tax estimator): pure TypeScript
  - Dev Toolbox (12 sub-tools): native Web Crypto / Canvas / Intl APIs (no extra deps)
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
│       ├── App.tsx               # routes + layout + lazy code-splitting + CommandPalette
│       ├── pages/
│       │   ├── Home.tsx          # main portfolio page (FAQ, contact mailto, notes preview, vCard)
│       │   ├── UtilitiesPage.tsx  # free browser tools (/utilities/:toolId)
│       │   ├── NotesPage.tsx      # engineering notes list (/notes)
│       │   ├── NoteDetailPage.tsx # note article (/notes/:slug)
│       │   └── CvPage.tsx         # printable online CV (/cv)
│       ├── components/
│       │   ├── Navbar/
│       │   ├── Footer/
│       │   ├── Chat/AiChat.tsx    # AI Copilot chat UI
│       │   ├── CommandPalette/    # Ctrl/Cmd+K search & actions
│       │   ├── Content/MarkdownLite.tsx
│       │   ├── Tools/             # PdfToolkit, PhotoStudio, ScreenshotBeautifier, NepalHub, QrCodeTool, NepaliDateTool, DevToolbox + DevProTools (Diff/JWT/Regex/Cron/JsonYaml)
│       │   └── Effects/           # ScrollReveal, IncidentSimulator
│       ├── data/
│       │   ├── portfolioData.ts  # MAIN content source (profile, experience, projects, skills, etc.)
│       │   ├── tools.ts          # tool registry (label, SEO, FAQs, accent)
│       │   └── notes.ts          # notes/blog articles
│       ├── hooks/
│       │   ├── useSeo.ts         # per-route title/description/canonical/OG
│       │   └── useJsonLd.ts      # per-page JSON-LD injection
│       ├── utils/
│       │   ├── pdfToWord.ts      # PDF -> DOCX conversion logic
│       │   ├── pdfTools.ts       # merge/split/organize/watermark/PDF→images/images→PDF via pdf-lib + pdfjs-dist
│       │   ├── aiChat.ts         # keyless free AI providers + streaming
│       │   └── vcard.ts          # vCard download + share links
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
- `/` -> `HomePage` (portfolio: hero, featured AI chat, experience, skills, projects, notes preview, certs/education, FAQ, mailto contact)
- `/utilities` -> redirects/defaults to `/utilities/pdf-to-word` (legacy `?tool=` links auto-redirect)
- `/utilities/:toolId` -> `UtilitiesPage` (canonical URL per tool; `pdf-to-word | image-compressor | ai-chat | pdf-toolkit | qr-code | nepali-date | dev-toolbox | photo-studio | screenshot-beautifier | nepal-hub`)
- `/notes` -> `NotesPage` (engineering notes list, Blog JSON-LD)
- `/notes/:slug` -> `NoteDetailPage` (article, BlogPosting JSON-LD)
- `/cv` -> `CvPage` (printable online CV, Person JSON-LD, print / save PDF / vCard)
- `*` -> simple 404 page
- Routes for utilities/notes/cv are `React.lazy` code-split chunks.
- `CommandPalette` (`Ctrl/Cmd+K`) mounted in `AppLayout`: jumps to pages/tools/notes + actions (download CV, save vCard, copy email).
- Each tool page has per-tool SEO + JSON-LD (`SoftwareApplication`, `FAQPage`, `BreadcrumbList`) and an FAQ section + "More free tools" links.

### SEO (domain: `dipendratamang.com.np`)
- `frontend/public/index.html`: title, description, keywords (includes "Dipen", "Dipendra Tamang"), canonical, Open Graph, Twitter card, JSON-LD `Person` (alternateName: Dipen/Dipendra) + `WebSite`
- `frontend/public/robots.txt` + `frontend/public/sitemap.xml`
- `frontend/public/manifest.json` (real name/theme)
- `frontend/src/hooks/useSeo.ts`: per-route dynamic title, meta description, canonical & OG tags (used in `Home.tsx`, `UtilitiesPage.tsx`, `App.tsx` 404)

### AI Copilot Chat (keyless free model)
- Route `/utilities/ai-chat`, featured card on `Home.tsx`, project entry in `portfolioData.ts`, highlighted pulsing "AI Copilot · Free" CTA in `Navbar.tsx` (desktop + mobile)
- `frontend/src/components/Chat/AiChat.tsx`: chat UI, suggested prompts, safe markdown-lite formatter, copy/clear/stop, rate-limit countdown, **localStorage chat sessions** (multiple chats sidebar, new/delete, last 30 saved), **export chat to `.md`**, **voice input** (Web Speech API, Chrome/Edge), streaming tokens with stop button
- `frontend/src/utils/aiChat.ts`: streaming (SSE) + non-stream fallback, keyless free providers with automatic fallback (all CORS-enabled, no API key):
  1. `https://api.free.ai/v1/chat/completions` (`auto` → Qwen3-30B-A3B-Instruct, stronger ChatGPT-like quality)
  2. `https://api.apisfreellm.com/v1/chat/completions` (`free-ai`, 35B)
  3. `https://api.apiaifree.com/v1/chat/completions` (`free-ai`, 35B)
  4. `https://text.pollinations.ai/` (`openai-fast`, plain text fallback, ~45s cooldown)
- System prompt built from `portfolioData.ts` so answers stay accurate about Dipendra/Dipen; **website UI and AI replies are English-only** (international audience)
- HTTP 402/429/403 handled gracefully with retry/cooldown UI; a provider-side 403 is not caused by the portfolio prompt

### Home page (`frontend/src/pages/Home.tsx`)
Contains:
- Hero/bento intro + CV download/preview modal + Online CV link + Save Contact (.vcf)
- Current role highlight card
- Stats card
- Featured free utilities / AI Copilot cards
- `IncidentSimulator` interactive card
- Marquee skills strip
- Interactive experience/career explorer (select company/role)
- Skills filter/group view
- Projects section
- Engineering Notes preview (3 latest notes)
- Certifications + Education
- FAQ accordion + `FAQPage` JSON-LD
- Contact banner (email, phone, Save Contact .vcf) + "Quick Message" form that opens a pre-filled `mailto:` draft (no backend)
- Footer: vCard + WhatsApp/Email share buttons + share links (WhatsApp/LinkedIn/X)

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
Ten tools, each with its own canonical URL `/utilities/<toolId>` (tabs navigate between them; old `?tool=` links redirect):
- `pdf-to-word` (default): uploads/selects PDF and converts to `.docx` in browser
- `image-compressor`: compress/resize image in browser (JPEG/WebP/PNG), preview + download
  - Modes: **Quality** slider (10-100%) and **Target Size (KB)** (auto quality binary-search to hit desired file size)
  - Output format, max-width resize, quick presets, and live before/after size comparison (in KB too)
- `ai-chat`: AI Copilot chat (see above)
- `pdf-toolkit`: 6 modes — **Merge** (multi-PDF, reorder), **Split / Extract** (`1-3,5`), **Organize & Rotate** (page thumbnails, reorder, rotate 90°, delete/restore, rotate all), **PDF → Images** (PNG/JPG, 1×–3×, page range, download all), **Watermark & Numbers** (text/opacity/size/color/angle + page numbering style/position/size), **Images → PDF** (JPG/PNG/WebP) — via lazy-loaded `pdf-lib` + `pdfjs-dist`
- `qr-code`: QR generator for text/URL, email, phone, SMS, WiFi; size/error-correction/margin/colors; PNG + SVG download — via lazy-loaded `qrcode`
- `nepali-date`: Bikram Sambat ↔ AD converter (2000–2090 BS), today cards, copy result
- `dev-toolbox`: 12 sub-tools — JSON format/minify/validate, Base64 encode/decode (UTF-8), password generator (`crypto.getRandomValues`, strength meter), hash (SHA-256/SHA-1/SHA-512 via SubtleCrypto), word counter, unit converter (length/weight/data/time/temperature incl. Tola), case converter (UPPER/lower/Title/Sentence/camel/snake/kebab), Diff Checker (LCS line diff, optional JSON pretty-format), JWT Decoder (header/payload claims + iat/nbf/exp status, signature shown not verified), Regex Tester (flags, presets, match indexes), Cron Explainer (5-field explanation + next 5 local runs), JSON ↔ YAML converter
- `photo-studio`: Passport/Visa/Loksewa photo maker (Nepal 35×45 mm, US 51×51 mm, Schengen 35×45 mm, Loksewa 35×35 mm at 300 DPI; zoom/offset/background/face guide overlay preview-only; single JPG/PNG or A4 print sheet with 6/8/12 copies & optional cut lines) + Bulk Image Converter (WebP/JPG/PNG, max width, quality, strips EXIF/GPS via canvas)
- `screenshot-beautifier`: upload or Ctrl+V paste screenshot; 7 gradient presets, padding/corner radius/shadow sliders, window-dots frame + title, aspect ratio (auto/16:9/4:3/1:1); download 2×/1× PNG or copy image to clipboard
- `nepal-hub`: 3 tabs — Land Area Converter (Ropani–Aana–Paisa–Dam ↔ Bigha–Kattha–Dhur ↔ sq.ft/sq.m/acre/hectare; factors 5476 / 342.25 / 85.5625 / 21.390625 / 72900 / 3645 / 182.25), Romanized Nepali → Unicode transliteration (caps T/D/N/S for retroflex, `*`=ं, `^`=ँ, `|`=।), Loan EMI Calculator + Nepal Income Tax Estimator (slabs 1/10/20/30/36%, single 5L / couple 6L first slab; labeled estimate only)

All are client-side only (no server upload). New-batch files: `utils/pdfTools.ts`, `components/Tools/PdfToolkit.tsx`, `PhotoStudio.tsx`, `ScreenshotBeautifier.tsx`, `NepalHub.tsx`, `DevProTools.tsx` + `DevToolbox.tsx` wiring; registry in `data/tools.ts`; sitemap updated.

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
- Earlier mojibake in `UtilitiesPage.tsx` was fixed; source is UTF-8 clean now. Still use `write`/`edit` tools (not PowerShell string replacements) for Unicode symbols (`—`, `·`, `↔`, `✓`, `→`).
- Root has `package-lock.json` but no root `package.json` (frontend has its own package files).
- Portfolio is mostly static/content-driven; for most UI/content requests, start in `frontend/src/data/portfolioData.ts` and `frontend/src/pages/Home.tsx`.
- `frontend/src/components/Content/MarkdownLite.tsx` renders note markdown safely (headings, lists, checklists, quotes, code fences, inline bold/code — no raw HTML).
- Print styles for `/cv` live in `frontend/src/styles/portfolio.css` (`@media print` hides `header, footer, .no-print`, strips padding from `.cv-sheet`).
- `frontend/src/utils/vcard.ts` builds the `.vcf` and share URLs (WhatsApp/Telegram/LinkedIn/X/mailto).
- Bundle: tools pages lazy-loaded; `pdf-lib` and `qrcode` dynamically imported only when used. Build output main chunk ~81.5 kB gzip + route chunks.

## 8) Good Starting Points (for future AI)

- **Change portfolio text/content:** `frontend/src/data/portfolioData.ts`
- **Change homepage layout/sections:** `frontend/src/pages/Home.tsx`
- **Change navbar/footer:** `frontend/src/components/Navbar/Navbar.tsx`, `frontend/src/components/Footer/Footer.tsx`
- **Change/add utility tools:** `frontend/src/data/tools.ts` (registry/SEO/FAQs), `frontend/src/pages/UtilitiesPage.tsx`, `frontend/src/components/Tools/*`, `frontend/src/utils/*` — then add URL to `frontend/public/sitemap.xml`, `CommandPalette.tsx`, and `Navbar.tsx`/`Footer.tsx` as needed
- **Add/edit notes:** `frontend/src/data/notes.ts` (markdown-lite body) + `frontend/public/sitemap.xml`
- **Change CV file:** replace `frontend/public/Dipendra-Tamang-CV.pdf` (and keep `PROFILE.cvUrl/cvFileName` in sync); online CV at `frontend/src/pages/CvPage.tsx`
- **Update online CV / printable resume:** `frontend/src/pages/CvPage.tsx`
- **Backend work (only if requested):** start at `backend/src/main/java/com/dipendratamang/webapp/controller/` and `service/`
