# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

MOP Analysis Agent - An AI-powered web application for analyzing Method of Procedure (MOP) documents in telecommunications infrastructure changes. Users upload MOP documents, select a technology domain, and receive AI-generated analysis with scoring across Pre-Checks, Operation Steps, Rollback Steps, and Post-Checks.

## Local Setup (Ubuntu/WSL)

```bash
# Install nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
source ~/.bashrc

# Install Node.js LTS (includes npm)
nvm install --lts

# Install dependencies and run
npm install
npm run dev
```

App runs at http://localhost:8080

## Development Commands

```bash
npm run dev      # Start dev server (port 8080)
npm run build    # Production build
npm run lint     # Run ESLint
npm run preview  # Preview production build
```

No test framework is currently configured.

## Architecture

### Stack
- **Frontend**: React 18 + TypeScript + Vite (SWC compiler)
- **UI**: shadcn-ui components + Tailwind CSS
- **State**: TanStack React Query v5
- **Routing**: React Router v6
- **Backend**: Supabase (auth, database, edge functions)
- **Document Processing**: mammoth (DOCX parsing), jspdf (PDF export)

### Key Directories
```
src/
├── components/       # React components (AnalysisResults, UploadSection, Header)
│   └── ui/          # shadcn-ui primitives (50+ components)
├── pages/           # Route components (Index.tsx is main page)
├── integrations/    # Supabase client and auto-generated types
├── hooks/           # Custom hooks (use-toast, use-mobile)
├── types/           # TypeScript definitions (analysis.ts has core types)
└── lib/             # Utilities (cn function for Tailwind)

supabase/
├── functions/       # Edge functions (analyze-mop)
└── migrations/      # Database migrations
```

### Data Flow
1. User uploads DOCX or pastes text → parsed via mammoth
2. Form captures: domain, system, benefit of change
3. Content sent to `analyze-mop` Supabase function
4. AI analyzes and returns structured `AnalysisResponse`
5. Results saved to `mop_analyses` table, displayed to user

### Core Types
`SectionScore`: score (0-10), findings[], recommendations[]
`AnalysisResponse`: domain, system, overallScore, preChecks, operationSteps, rollbackSteps, postChecks, riskAssessment, summary

### Technology Domains
IPCORE, Packet Core, Radio Network, Transmission Network, Billing/Revenue, DevOps/OSS/BSS, IT, Cyber Security, Data Engineering

## Configuration Notes

- **Environment**: Ubuntu on WSL (Windows Subsystem for Linux)
- **Path alias**: `@/*` maps to `src/*`
- **TypeScript**: Strict mode disabled (noImplicitAny, strictNullChecks off)
- **ESLint**: no-unused-vars disabled
- **Env vars**: Pre-configured in `.env` (Supabase keys)
- **Git hooks**: `.githooks/` contains auto-commit message generation

## Lovable Platform

This is a Lovable project (lovable.dev). Can be edited via Lovable interface, local IDE, or GitHub. Deploy via Lovable's publish feature.
