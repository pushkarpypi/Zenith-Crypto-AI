# <div align="center"><img src="public/logo.png" width="200" alt="Zenith Crypto AI Logo"/><br/>Zenith Crypto AI</div>

<div align="center">

[![Vercel](https://img.shields.io/badge/Vercel-Deployed-black?logo=vercel&style=for-the-badge)](https://www.zenithcryptoai.in)
[![Framework](https://img.shields.io/badge/Framework-TanStack%20Start-FF4154?logo=react&style=for-the-badge)](https://tanstack.com/start)
[![Database](https://img.shields.io/badge/Database-Neon%20PostgreSQL-00E599?logo=postgresql&style=for-the-badge)](https://neon.tech)
[![AI Engine](https://img.shields.io/badge/AI%20Engine-Multi--Provider-5C5C5C?style=for-the-badge)](https://ai.google.dev)
[![License](https://img.shields.io/badge/License-MIT-44CC11?style=for-the-badge)](LICENSE)

**The most resilient, AI-powered cryptocurrency trading signal platform. Powered by Gemini, Grok, and DeepSeek.**

[Live Platform](https://www.zenithcryptoai.in) · [Documentation](#-getting-started) · [API Reference](#-api-infrastructure)

</div>

---

## ⚡ What is Zenith Crypto AI?

Zenith Crypto AI is a professional-grade trading intelligence platform designed for the 2026 market. It leverages a state-of-the-art **Multi-AI Fallback Engine** to provide high-probability trading signals with unprecedented uptime and resilience.

### 🤖 The Multi-AI Fallback Engine
Unlike standard platforms that rely on a single model, Zenith uses a sophisticated routing layer:
1.  **Primary:** **Google Gemini 2.0 Flash** — Speed and precision for high-frequency analysis.
2.  **Secondary:** **xAI Grok 3 Mini** — Deep technical analysis and sentiment nuance.
3.  **Tertiary:** **DeepSeek Chat** — Consistent, logical fallback for uninterrupted service.

---

## ✨ Core Features

- 🎯 **Advanced Signal Generation** — Real-time Spot, Futures, Options (Call/Put), Bull-Bear Spreads, and Hedging strategies.
- 🔄 **Autonomous Paper Trading** — Test strategies with a $10,000 virtual wallet using live Binance market data.
- 🧠 **AI-Powered Sentiment** — Real-time news analysis processing hundreds of headlines to calculate the Fear & Greed index.
- 📡 **Instant Telegram Alerts** — Critical signals pushed directly to secure Telegram channels with leverage and risk parameters.
- 💼 **Professional Portfolio Tracking** — Track win rates, streaks, and risk-reward ratios with a premium dashboard.

---

## 🛠️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | [TanStack Start](https://tanstack.com/start) (Full-stack SSR + React 19) |
| **Backend** | [Neon PostgreSQL](https://neon.tech) (Serverless SQL Infrastructure) |
| **AI Infrastructure** | Centralized Routing (Gemini, Grok, DeepSeek) |
| **Market Data** | Real-time [Binance API](https://binance.github.io/binance-api-docs/) integration |
| **Styling** | [Tailwind CSS v4](https://tailwindcss.com) + [shadcn/ui](https://ui.shadcn.com) |
| **Persistence** | Neon with Row-Level Security (RLS) |

---

## 🚀 Getting Started

### Prerequisites

- [Bun](https://bun.sh) (Recommended) or [Node.js](https://nodejs.org) ≥ 20
- A [Neon](https://neon.tech) database instance
- AI Provider Keys (Gemini, Grok, and DeepSeek)

### Installation

```bash
# Clone the repository
git clone https://github.com/pushkarpypi/zenith-crypto-ai.git

# Install dependencies
bun install

# Initialize environment
cp .env.example .env.local

# Run development server
bun run dev
```

### Production Deployment

Zenith is optimized for **Vercel**. Deploy with a single command:

```bash
vercel --prod
```

---

## 🔐 Environment Setup

Ensure your `.env.local` contains the following critical variables:

```env
# Database
NEON_DATABASE_URL=postgresql://...

# AI Keys
GEMINI_API_KEY=...
GROK_API_KEY=...
DEEPSEEK_API_KEY=...

# Auth & Security
JWT_SECRET=...
```

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

<div align="center">
Built for professional traders by the Zenith Team. 📈
<br/>
© 2026 Zenith Crypto AI.
</div>
