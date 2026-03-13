# Todo Frontend

The frontend for the Todo app, built with **Next.js 16**, **React 19**, and **Tailwind CSS 4**.
This is part of the **Building and Deploying a Full-Stack MERN App on Azure with CI/CD** workshop series.

## Tech Stack

| Technology | Version |
| ---------- | ------- |
| Next.js    | 16.1.6  |
| React      | 19.2.3  |
| Tailwind   | 4       |
| pnpm       | 10.26.2 |

## Prerequisites

- Node.js v22+
- pnpm (`corepack enable && corepack prepare pnpm@10.26.2 --activate`)
- The [backend](../backend/) running on `http://localhost:5000`

## Getting Started

1. Install dependencies:

```bash
pnpm install
```

2. Create a `.env` file (or copy the existing one) with the backend URL:

```
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000
```

3. Start the development server:

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Environment Variables

| Variable                   | Purpose                                  | Default                  |
| -------------------------- | ---------------------------------------- | ------------------------ |
| `NEXT_PUBLIC_API_BASE_URL` | Base URL of the backend API              | `http://localhost:5000`  |

> Variables prefixed with `NEXT_PUBLIC_` are embedded into the client-side bundle at **build time**, so they must be set before running `pnpm build`.

## Available Scripts

| Command      | Description                        |
| ------------ | ---------------------------------- |
| `pnpm dev`   | Start the dev server (hot-reload)  |
| `pnpm build` | Create an optimised production build |
| `pnpm start` | Serve the production build         |

## Project Structure

```
frontend/
├── app/
│   ├── globals.css        # Global styles (Tailwind directives)
│   ├── layout.js          # Root layout (metadata, fonts)
│   └── page.js            # Main Todo UI (client component)
├── .dockerignore           # Files excluded from Docker builds
├── .env                    # Environment variables (not committed)
├── Dockerfile              # Container build recipe
├── jsconfig.json           # Path aliases (@/*)
├── next.config.mjs         # Next.js configuration
├── package.json
├── postcss.config.mjs      # PostCSS / Tailwind setup
└── README.md
```

---

## Dockerizing the Frontend

The following steps walk you through the **standard container workflow**: build an image, test it locally, then push it to Azure Container Registry (ACR).

### Step 1 — Build the Docker Image

```bash
docker build \
  --build-arg NEXT_PUBLIC_API_BASE_URL="http://localhost:5000" \
  -t todo-frontend .
```

| Flag            | What it does                                              |
| --------------- | --------------------------------------------------------- |
| `--build-arg`   | Passes the backend URL into the build so Next.js can bake it into the JS bundle |
| `-t todo-frontend` | Names (tags) the resulting image                       |
| `.`             | Tells Docker to use the current directory (where the Dockerfile lives) |

### Step 2 — Run the Container Locally

```bash
docker run -p 3000:80 todo-frontend
```

| Port | Meaning                              |
| ---- | ------------------------------------ |
| 3000 | Port on **your machine** (host)      |
| 80   | Port **inside the container** where Next.js listens |

Open [http://localhost:3000](http://localhost:3000) to verify the app works.

### Step 3 — Log in to Azure Container Registry

```bash
az acr login --name todoacr
```

This authenticates your local Docker CLI with ACR so you can push images.

### Step 4 — Tag the Image for ACR

```bash
docker tag todo-frontend todoacr-chhbdrh0gvdjehdv.azurecr.io/todo-frontend
```

Docker registries require images to be tagged with the full registry URL before pushing.

### Step 5 — Push the Image to ACR

```bash
docker push todoacr-chhbdrh0gvdjehdv.azurecr.io/todo-frontend
```

Docker uploads every layer of the image. Once complete, the image appears in the Azure Portal under **Container Registry → Repositories → todo-frontend**.

### Step 6 — Verify in Azure Portal

Navigate to:

```
Azure Portal → Container Registry → Repositories → todo-frontend
```

You should see `todo-frontend:latest`.

### Quick Reference (All Commands)

```bash
# Build Docker image
docker build \
  --build-arg NEXT_PUBLIC_API_BASE_URL="http://localhost:5000" \
  -t todo-frontend .

# Run container locally
docker run -p 3000:80 todo-frontend

# Login to Azure Container Registry
az acr login --name todoacr

# Tag image for ACR
docker tag todo-frontend todoacr-chhbdrh0gvdjehdv.azurecr.io/todo-frontend

# Push image to ACR
docker push todoacr-chhbdrh0gvdjehdv.azurecr.io/todo-frontend
```

### The Container Workflow (Big Picture)

```
Code  →  Dockerfile  →  Docker Image  →  Run Locally  →  Push to Registry  →  Deploy
```

This is the same workflow used in real production systems — the only difference in CI/CD is that a pipeline runs these commands automatically on every push.
