# 🌿 TrueGreen AI — Greenwashing Checker & Sustainability Assessor

[![React](https://img.shields.io/badge/React-19.0-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6.2-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.0-38BDF8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Google Gemini AI](https://img.shields.io/badge/Google_Gemini-3.5_Flash-8E75B2?logo=googlegemini&logoColor=white)](https://ai.google.dev/)
[![PWA Ready](https://img.shields.io/badge/PWA-Ready-10B981?logo=pwa&logoColor=white)](#-mobile-pwa--phone-installation)

**TrueGreen AI** is a state-of-the-art AI-powered greenwashing detector and sustainability transparency auditor. Cut through vague *"eco-friendly"*, *"100% natural"*, or *"carbon neutral"* marketing claims, parse fine-print ingredient lists, verify third-party certifications, and expose hidden greenwashing tactics across products, brands, food conglomerates, and live ESG news.

---

## ✨ Key Features

### 1. 🍃 Multimodal Product & PDF Analyzer
- **Text & Label Analysis**: Paste product marketing text, upload package photos, or drag & drop **PDF spec sheets** and ingredient disclosures.
- **Multimodal AI Vision**: Powered by Gemini 3.5 Flash (`@google/genai`) to parse barcodes, fine-print ingredient lists, and seal badges.
- **Four Sins of Greenwashing**: Evaluates products against the *Sin of Vagueness*, *Sin of No Proof*, *Sin of Irrelevance*, and *Sin of Lesser Evils*.
- **Verified Eco Alternatives**: Suggests 2–3 credible alternative products with certified credentials.

### 2. 📷 Live AR Camera & Barcode Scanner
- **Dual Camera Modes**: Toggle seamlessly between **🍃 Label & Barcode Scan** (single item) and **🧾 Grocery Receipt Audit** (batch grocery bill audit).
- **Supermarket Receipt AI Batch Auditor**: Snap a photo of any grocery bill or supermarket invoice to parse all line items, calculate a **Total Basket Sustainability Score (0–100)**, flag greenwashing per item, and recommend Eco-Swaps.
- **AR Viewport**: Live camera feed with mode-specific reticles, laser beam scanning, and alignment guides.
- **Camera Switcher**: One-tap toggle between rear/environment and front/user camera on mobile phones.


### 3. 🏢 Brand Assessment & Trust Score
- **Brand ESG Audit**: Search any brand (e.g. *Amul*, *Zara*, *Patagonia*, *Organic India*) to retrieve a Trust Score (0–100), verified certifications, red flags, and live ESG news controversies.
- **Hall of Fame & Shame**: Automated community leaderboard categorizing brands into *Trusted*, *Moderate*, and *Warning*.

### 4. ⚖️ Brand Head-to-Head Comparison
- **Sustainability Face-off**: Pit two competing brands side-by-side to compare Trust Scores, ESG practices, and pros/cons with an AI verdict.

### 5. 🔗 URL Page Scraper
- **E-Commerce Scraper**: Paste any product URL (Amazon, Flipkart, Patagonia, etc.) to extract page content, inspect sustainability claims, and verify cert badges automatically.

### 6. 🏛️ Food Lobby Exposé & Industry Dashboard
- **Food Lobby Exposé**: Unmask corporate food lobby tactics, Ultra-Processed Food (UPF) greenwashing, sugar lobby marketing, and active lawsuits across food conglomerates (*Nestlé*, *PepsiCo*, *Unilever*, etc.).
- **Sector Heatmap**: Interactive heatmap and charts covering 6 major food sectors (*Dairy*, *Beverages*, *Fast Food*, *Snacks*, *Confectionery*, *Organic & Natural*).

### 7. 👤 Profile & 1-Tap Social Sign-In
- **1-Tap OAuth**: Instant 1-tap sign-in with **Google** and **Apple** (with official brand icons).
- **Persistent Eco Badges**: Earn achievements (*Eco Detective*, *Greenwashing Master*, *Carbon Sentinel*) and track audit history across sessions.

### 8. 🎮 "Spot the Greenwashing" Quiz Challenge
- **Interactive Game**: Test eco-awareness through real-world greenwashing scenarios, earn streak badges, and share quiz scores.

### 9. 🤖 Hands-Free Voice Assistant ("Ask TG" Voice Mode)
- **Speech-to-Text (STT)**: Real-time hands-free voice query listening using browser-native `SpeechRecognition`. Speak questions aloud while shopping in stores.
- **Voice Response Narration (TTS)**: Reads TG's concise AI audit answers back to you via `SpeechSynthesis`.
- **3D Audio Visualizer**: Animated glowing 3D audio orb and wave spectrum analyzer reflecting listening, speaking, and analyzing states.

### 10. 🌐 Interactive 3D Conglomerate Transparency Matrix
- **WebGL Node Graph**: Built with Three.js to map parent food and consumer conglomerates (*Nestlé*, *PepsiCo*, *Unilever*, etc.) to their hidden sub-brands.
- **Orbital Layout & Raycasting**: Interactive 3D camera lerp transitions, transparency risk coloring, and hover raycasting.

### 11. 🔊 Web Audio API Sound FX System
- **Browser-Native Audio Synthesis**: Zero-latency micro-sound FX for AR camera scans, voice activation tones, audit success chimes, risk warning alerts, and badge unlock fanfares.
- **Header Sound Toggle**: Enable or mute audio feedback anytime with the **🔊 Sound On / 🔇 Muted** header control.

### 12. 🎴 PDF Audit Reports & Share Cards
- **PDF Report Generator**: Export comprehensive ESG audit reports with custom risk charts and claim checklists.
- **Social Share Cards**: Download summary cards to share audit findings.


---

## 📱 Mobile PWA & Phone Installation

TrueGreen AI is **100% mobile-optimized** for iOS and Android phones:
- **Responsive Mobile Layout**: Horizontal swipeable tab bars, mobile action grid, and touch-optimized buttons.
- **Native App Mode**: Includes a Web App Manifest (`manifest.json`) and mobile meta tags.

### Installing on iPhone (iOS / Safari):
1. Open `http://<YOUR_LOCAL_IP>:3000` in Safari.
2. Tap the **Share** icon at the bottom bar.
3. Select **"Add to Home Screen"**.

### Installing on Android (Chrome):
1. Open `http://<YOUR_LOCAL_IP>:3000` in Chrome.
2. Tap the **3-Dots Menu** at the top right.
3. Select **"Install App"** or **"Add to Home Screen"**.

---

## 🛠️ Tech Stack

- **Frontend**: React 19, Vite 6, Tailwind CSS 4, Motion (Framer Motion), Three.js (3D WebGL), Recharts, Lucide Icons, html2canvas, jsPDF.
- **Backend**: Node.js, Express 4, Multer.
- **AI Model**: Google Gemini API (`@google/genai` Gemini 3.5 Flash).
- **Audio & Web APIs**: Web Speech API (STT/TTS), Web Audio API, Web App Manifest.


---

## 🚀 Quick Start
### 1. Prerequisites
- Node.js (v18+)
- A Google Gemini API Key ([Get Key](https://aistudio.google.com/))

### 2. Installation
```bash
# Clone the repository
git clone https://github.com/amritanshu1005-bot/greenwashing-checker.git
cd greenwashing-checker

# Install dependencies
npm install
```

### 3. Environment Setup
Create a `.env` file in the root directory:
```env
GEMINI_API_KEY=your_gemini_api_key_here
```

### 4. Development Server
```bash
# Start dev server on local machine & Wi-Fi network
npm run dev
```
- **Desktop access**: `http://localhost:3000`
- **Mobile Phone access (same Wi-Fi)**: `http://<YOUR_LOCAL_IP>:3000`

### 5. Production Build
```bash
# Type check and build production bundle
npm run build
npm start
```

---

## 📄 License
This project is open source and available under the [Apache-2.0 License](LICENSE).
