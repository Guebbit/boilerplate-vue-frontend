# Base image layer. This defines the OS and preinstalled node (+ npm)
# Official node 26 built on Alpine Linux (small).
FROM docker.io/library/node:26.14.0-alpine@sha256:454d0b047f8c94058fee4e5c4c05c6ff84eb61989321c334cbb6f343f295a9eb

# Sets the working directory inside the image to /app in the container
WORKDIR /app

# Copies package.json and package-lock.json from the host folder into the /app in the image
# .npmrc rides along: its legacy-peer-deps decides what `npm ci` expects in the lockfile.
COPY package*.json .npmrc ./

# Install all dependencies (including devDependencies for Vite dev server)
RUN npm ci --ignore-scripts

# Copy all the project files
COPY . .

# The generated contract code is gitignored, so it is not in the copy: rebuild it here, because
# `--ignore-scripts` above skipped `postinstall`.
RUN npm run regenerate

# 8080 is THIS repo's port, not Vite's — Vite's own default is 5173. It is set in vite.config.ts
# from VITE_APP_PORT, which compose also uses for the published mapping, so the two cannot drift.
# EXPOSE is documentation either way: it publishes nothing, and changing VITE_APP_PORT without
# touching this line still works. Keep them in step so the file does not lie.
EXPOSE 8080

# Images default commands to be executed at RUNTIME. Must be in JSON array format.
CMD ["npm", "run", "dev"]