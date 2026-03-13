# ============================================================
# Dockerfile — Frontend (Next.js)
# ============================================================
# A Dockerfile is like a recipe that tells Docker how to build
# a container image for your app. Each instruction below adds
# a "layer" to that image. The final image is what Azure App
# Service (or any host) runs as a container.
# ============================================================


# STEP 1 — Pick a base image
# Every container starts FROM an existing image. Here we use
# the official Node.js 22 image built on Alpine Linux. Alpine
# is a super-small Linux distro (~5 MB), so our final image
# stays lightweight and downloads faster during deployment.
FROM node:22.22.0-alpine


# STEP 2 — Set the working directory
# WORKDIR creates the /app folder inside the container and
# makes it the default directory for every command that follows.
# Think of it like running "cd /app" before anything else.
WORKDIR /app


# STEP 3 — Accept the backend API URL at build time
# ARG defines a variable that only exists while the image is
# being built (not at runtime). Our CI/CD pipeline passes the
# backend URL here so Next.js can bake it into the frontend.
#
# ENV then promotes that value into a real environment variable
# so Next.js can read it during "pnpm build" (next build).
# Any variable prefixed with NEXT_PUBLIC_ is embedded into the
# client-side JavaScript bundle, making it available in the
# browser — that's a Next.js convention.
ARG NEXT_PUBLIC_API_BASE_URL
ENV NEXT_PUBLIC_API_BASE_URL=$NEXT_PUBLIC_API_BASE_URL

# Quick sanity check — prints the URL in the build logs so you
# can verify the correct value was injected by the pipeline.
RUN echo "[Dockerfile] NEXT_PUBLIC_API_BASE_URL is set to: $NEXT_PUBLIC_API_BASE_URL"


# STEP 4 — Install the pnpm package manager
# Node.js ships with npm, but this project uses pnpm (faster,
# saves disk space). "corepack" is a built-in Node.js tool that
# manages alternative package managers. This line enables it and
# pins pnpm to the exact version that matches our lockfile.
RUN corepack enable && corepack prepare pnpm@10.26.2 --activate


# STEP 5 — Copy dependency manifests first (for caching)
# We copy ONLY package.json and the lockfile before the rest of
# the code. Why? Docker caches each layer. If these two files
# haven't changed, Docker skips the "pnpm install" step on the
# next build — saving minutes of download time. This is called
# "layer caching" and is a key Docker optimization.
COPY package.json pnpm-lock.yaml ./


# STEP 6 — Install all dependencies
# Runs pnpm install inside the container, pulling every package
# listed in package.json (both production AND dev dependencies).
# Dev dependencies are needed here because Next.js requires them
# to compile/build the app in the next step.
RUN pnpm install


# STEP 7 — Copy the rest of the application code
# Now we copy everything else (components, pages, styles, etc.).
# Because this layer comes AFTER the install step, changing your
# source code won't invalidate the cached dependency layer — so
# rebuilds stay fast.
COPY . .


# STEP 8 — Build the Next.js production bundle
# "pnpm build" runs "next build" (defined in package.json).
# This compiles React components, generates optimized HTML/JS,
# and outputs everything into the .next/ folder. The
# NEXT_PUBLIC_API_BASE_URL value is embedded at this stage.
RUN pnpm build


# STEP 9 — Expose the port
# EXPOSE documents which port the container listens on. Azure
# App Service expects web apps to serve traffic on port 80 by
# default. Note: EXPOSE alone doesn't publish the port — it's
# metadata that Azure and Docker use to route traffic correctly.
EXPOSE 80

# Set the PORT environment variable so Next.js binds to port 80
# when it starts. Azure App Service can override this if needed.
ENV PORT=80


# STEP 10 — Start the application
# CMD is the command that runs when the container starts. Here
# it executes "pnpm start", which maps to "next start" in
# package.json. This launches the Next.js production server
# that serves your built app to users.
CMD ["pnpm", "start"]
