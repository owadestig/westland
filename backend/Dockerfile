FROM python:3.12-slim AS base
WORKDIR /app
RUN pip install uv

FROM base AS dev
COPY . .
RUN uv pip install --system ".[dev]"

FROM base AS prod
COPY pyproject.toml .
RUN uv pip install --system .
COPY . .
