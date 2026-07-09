# ScamShield AI 🛡️

ScamShield AI is an enterprise-grade, full-stack, AI-powered scam detection platform where users can safely paste and analyze suspicious phishing emails, SMS spam, fake WhatsApp messages, fraudulent job advertisements, and untrusted URLs. Powered by the state-of-the-art Google Gemini 3.5 Flash model and built on a secure Express + React architecture, ScamShield AI delivers precision social engineering forensics with milliseconds latency.

---

## Key Features

1. **Premium Modern Landing Page**: Highly polished, dark SaaS aesthetics featuring interactive stat boards, testimonials, detailed FAQs, secure query cards, and a fully functional Guest Scanner demo.
2. **Interactive Scam Scanner**: Pasted message texts are parsed instantly. Indicators of cognitive manipulation, threat urgencies, payment requests, or fake credentials are identified and displayed.
3. **Advanced Forensic Reports**:
   - **Risk Gauge**: Real-time risk probability score (0-100%).
   - **Threat Level Badge**: Dynamic Low, Medium, High, and Critical categorization.
   - **Forensic Diagnosis**: Text breakdown detailing the social engineering vectors used.
   - **Source Highlights**: Interactive original-text overlays that color-code and isolate fraudulent terms or links.
   - **Safe Suggested Action**: Templated templates or copyable safe responses.
   - **Actionable Safety Tips**: Direct educational protective steps based on the specific scam type.
4. **Secure JWT Authentication**: Register, login, and authenticate users with private password hashing (bcrypt) and signed session tokens (JWT).
5. **Dashboard Analytics (Recharts)**: Interactive, beautifully rendered charts:
   - Risk Trend line chart over time.
   - Threat distribution pie charts.
   - Core KPI counters (Total Scans, Average Risk Score, High-Risk Blocks).
6. **Detailed Historical Log**: Fully filterable history table supporting search-by-term, category dropdowns, threat level thresholds, row expansion, and deletion.
7. **Account Configuration**: Smooth full-name updates and double-pass password alteration gates.
8. **Responsive Cross-Device Layout**: Perfect mobile-responsive viewports utilizing Tailwind CSS and beautiful Framer Motion slide-fade transitions.

---

## Tech Stack

### Frontend
- **React (v19)**: Component-driven interface architecture.
- **Vite**: Rapid, file-watching bundler.
- **Tailwind CSS**: Modern utility styling framework.
- **Recharts**: Fluent svg-rendered statistical analytics charting.
- **Framer Motion / Motion**: Soft micro-animations and route-entry triggers.
- **Lucide React**: Crisp vector-drawn security icon packages.

### Backend & Database
- **Node.js & Express**: High-concurrency routing and API proxies.
- **JWT Authentication**: Signed session authorization.
- **Bcryptjs**: Pure JavaScript secure password encryption.
- **Local JSON DB (Pure JS)**: Atomic file-based persistent JSON database, providing zero-configuration durable data persistence out of the box.

### AI Engine
- **@google/genai SDK**: Modern, high-performance TypeScript client utilizing **Gemini 3.5 Flash** with strict structured JSON schemas.

---

## Directory Structure

```text
├── data/                      # Local JSON Database directory
│   └── db.json                # Main persistent user & analysis logs
├── src/
│   ├── components/
│   │   ├── AuthPage.tsx       # Auth Cards (Login / Signup / Forgot)
│   │   ├── Dashboard.tsx      # Main dashboard stats, scanner, history
│   │   ├── LandingPage.tsx    # Premium SaaS homepage & interactive demo
│   │   └── ToastContainer.tsx # Premium custom popup notifications
│   ├── contexts/
│   │   └── AuthContext.tsx    # Theme, token management, & global notifications
│   ├── types.ts               # Shared TypeScript schemas
│   ├── App.tsx                # Hash-router and loading gates
│   ├── index.css              # Global Tailwind configuration
│   └── main.tsx               # Main DOM anchor
├── server.ts                  # Primary Express full-stack entry point
├── package.json               # Package coordinates and build scripts
└── .env.example               # Environmental variable guidelines
```

---

## Installation & Setup

Follow these simple instructions to install and spin up the full-stack ScamShield AI application locally.

### 1. Prerequisites
Ensure you have **Node.js (v18+)** and **npm** installed on your system.

### 2. Install Dependencies
Navigate to the root directory of the project and execute:
```bash
npm install
```

### 3. Environmental Variables
Create a `.env` file in the root of your project:
```bash
cp .env.example .env
```
Populate the file with your credentials:
```env
# Required for Gemini AI scanning capabilities. Retrieve from Google AI Studio.
GEMINI_API_KEY="YOUR_GEMINI_API_KEY"

# Private key to sign JWT. Put a long random string.
JWT_SECRET="your-super-long-secure-random-secret-key"
```

### 4. Run Development Server
To launch the full-stack server under hot-reloading:
```bash
npm run dev
```
The application will boot up and run on:
- **Localhost Link**: [http://localhost:3000](http://localhost:3000)

### 5. Compile for Production Build
To create a optimized, static production bundle and package the backend server:
```bash
npm run build
```
Launch the compiled production applet:
```bash
npm run start
```
