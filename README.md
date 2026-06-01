# CarDekho AI — Intelligent Car Research Platform

CarDekho AI is an AI-powered car research platform built for Indian buyers. It helps you discover the right vehicle through intelligent recommendations, advanced filtering, and side-by-side comparisons. Browse a curated catalog of 100 cars with detailed specs and reviews, then refine your search by budget, body type, fuel, safety, and use case. Conversational AI advisors and LangGraph-powered agents guide you from exploration to a confident shortlist.

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **UI:** shadcn/ui + Tailwind CSS
- **State:** Zustand
- **Database & Auth:** Supabase (PostgreSQL + Auth)
- **AI:** Azure OpenAI GPT-4o
- **Agents:** LangChain + LangGraph
- **Markdown:** react-markdown

## Features

- 100 cars with specs and reviews
- Advanced filtering (price, body type, fuel, safety, use case)
- AI-powered recommendations via LangGraph agents
- Conversational AI chat advisor
- Side-by-side car comparison
- Shortlisting with anonymous (localStorage) and authenticated (Supabase) sync
- AI Finder guided recommendation page
- User authentication (Supabase Auth)

## Prerequisites

- Node.js >= 20
- npm
- Supabase project
- Azure OpenAI resource

## Getting Started

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd cardekho
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment variables**

   Copy `.env.example` to `.env.local` and fill in your Supabase and Azure OpenAI credentials.

   ```bash
   cp .env.example .env.local
   ```

4. **Seed the database**

   Start the dev server (see step 5), then run:

   ```bash
   curl -X POST http://localhost:3001/api/seed
   ```

5. **Start the development server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
cardekho/
├── app/                 # Next.js App Router pages and API routes
│   ├── api/             # REST endpoints (cars, AI, seed, shortlist)
│   ├── cars/            # Car detail pages
│   ├── ai-recommend/    # AI Finder guided recommendation flow
│   ├── shortlist/       # User shortlist page
│   └── auth/            # Authentication page
├── components/          # React UI components (filters, cards, AI panels)
├── lib/
│   ├── agents/          # LangGraph graphs, chains, prompts, guardrails
│   ├── store/           # Zustand stores (filters, shortlist, AI state)
│   └── supabase/        # Supabase client and server helpers
└── data/                # Static car catalog (cars.json) and seed source
```

## Environment Variables

All required variables are documented in [`.env.example`](.env.example). Copy that file to `.env.local` and replace the placeholder values with your own credentials.

| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public anon key for client-side auth |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key for server-side operations |
| `AZURE_OPENAI_ENDPOINT` | Azure OpenAI resource endpoint |
| `AZURE_OPENAI_API_KEY` | Azure OpenAI API key |
| `AZURE_OPENAI_DEPLOYMENT_NAME` | Model deployment name (e.g. gpt-4o) |
| `AZURE_OPENAI_API_VERSION` | API version string |

## Architecture

```
User
  |
  v
Next.js Pages (app/)
  |
  v
API Routes (app/api/)
  |
  v
LangGraph Agents (lib/agents/)
  |
  v
Azure OpenAI (GPT-4o)
```

Pages and components call API routes for car data, AI recommendations, chat, comparison, and shortlist sync. API routes invoke LangGraph agent graphs in `lib/agents/`, which use Azure OpenAI for inference. Supabase backs persistent storage and authenticated shortlists when configured.
