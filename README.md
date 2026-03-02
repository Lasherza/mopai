# MOP Analysis Agent

An AI-powered web application for analyzing Method of Procedure (MOP) documents in telecommunications infrastructure changes.

## What It Does

- Upload MOP documents (DOCX, TXT, MD, CSV, RTF) or paste content directly
- Select from 9 telecom technology domains for specialized analysis
- Receive AI-generated scoring (0-10) for Pre-Checks, Operation Steps, Rollback Steps, and Post-Checks
- Get detailed findings, recommendations, and risk assessment
- Export analysis results to PDF
- View and search analysis history

## Technology Domains

- IPCORE (BGP, OSPF, MPLS, Segment Routing)
- Packet Core (5G/4G, Huawei CloudCore)
- Radio Network (5G NR, LTE)
- Transmission Network (Optical, microwave)
- Billing and Revenue
- DevOps/OSS/BSS
- IT Infrastructure
- Cyber Security
- Data Engineering

---

## Lovable Project Info

**URL**: https://lovable.dev/projects/864f34b2-f777-4a63-abb6-df0975676793

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/864f34b2-f777-4a63-abb6-df0975676793) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

**Ubuntu/WSL Setup:**
```bash
# Install nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
source ~/.bashrc
nvm install --lts
```

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## Technologies

- **Frontend**: React 18, TypeScript, Vite
- **UI**: shadcn-ui, Tailwind CSS
- **State**: TanStack React Query
- **Backend**: Supabase (database, edge functions)
- **AI**: Claude Opus 4 (Anthropic)
- **Document Processing**: mammoth (DOCX), jspdf (PDF export)

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/864f34b2-f777-4a63-abb6-df0975676793) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)

---

## Repository Git Hooks 🔧

This repository uses a local `core.hooksPath` set to `.githooks` to provide helpful behaviors during commits. A `prepare-commit-msg` hook will populate a default commit message when a commit is attempted with an empty message, and we also include a `commit-msg` hook that guarantees non-empty messages by inserting a default message if a commit would otherwise be cancelled for being empty. These hooks help non-interactive commits (e.g., from editors or automation) succeed when a message isn't provided.

If you prefer not to use the bundled hooks, you can unset the repo hook path with:

```bash
git config --local --unset core.hooksPath
```

If you'd like to modify or add hooks, edit files under `.githooks/` and make them executable.
# mopai
