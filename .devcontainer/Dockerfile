# Base image (See https://github.com/devcontainers/images/tree/main/src/base-ubuntu
# and https://mcr.microsoft.com/en-us/artifact/mar/devcontainers/base/tag/ubuntu26.04)
FROM mcr.microsoft.com/devcontainers/base:ubuntu26.04@sha256:e15941f70f26542ef9b0ef4bb64f88b8ecdfe8c3372e730ab6e405792805e742
ARG NODE_VERSION=v26.13.1
ARG NODE_CHECKSUM=5c063e46bab0fbc1c17cc445d7ff129cbdcd0471be6ed83b6ab864f8143bc864
# Keep in sync with playwright-core in package-lock.json
ARG PLAYWRIGHT_VERSION=1.65.1

# Install packages
RUN DEBIAN_FRONTEND=noninteractive apt-get update && \
  apt-get install --yes --no-install-recommends \
  curl \
  fonts-noto-color-emoji \
  libasound2t64 \
  libatk1.0-0t64 \
  libcairo-gobject2 \
  libcairo2 \
  libdbus-1-3 \
  libfontconfig1 \
  libfreetype6 \
  libgbm1 \
  libgdk-pixbuf-2.0-0 \
  libgtk-3-0t64 \
  libnspr4 \
  libnss3 \
  libpango-1.0-0 \
  libpangocairo-1.0-0 \
  libx11-6 \
  libx11-xcb1 \
  libxcb-shm0 \
  libxcb1 \
  libxcomposite1 \
  libxcursor1 \
  libxdamage1 \
  libxext6 \
  libxfixes3 \
  libxi6 \
  libxrandr2 \
  libxrender1 \
  && rm -rf /var/lib/apt/lists/*

# Install Node.js
RUN curl -fsSL "https://nodejs.org/dist/${NODE_VERSION}/node-${NODE_VERSION}-linux-x64.tar.xz" -o node.tar.xz && \
  echo "${NODE_CHECKSUM} *node.tar.xz" | sha256sum -c - && \
  tar -xf node.tar.xz -C /usr/local --strip-components=1 && \
  rm node.tar.xz

# Switch users
USER vscode
WORKDIR /home/vscode

# Configure cooldowns (See https://cooldowns.dev)
RUN echo "ignore-scripts=true" >> ~/.npmrc
RUN echo "min-release-age=7" >> ~/.npmrc

# Install the Chromium build matching the project's Playwright version
RUN npx --yes "playwright@${PLAYWRIGHT_VERSION}" install chromium

# Configure bashrc
RUN echo bind \'\"\\\\e[A\": history-search-backward\' >> ~/.bashrc
RUN echo bind \'\"\\\\e[B\": history-search-forward\' >> ~/.bashrc
