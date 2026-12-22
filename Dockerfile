# Meridiano — immagine Node autonoma.
#   docker build -t meridiano .                                # alla radice del dominio
#   docker build --build-arg BASE_PATH=/meridiano/ -t meridiano .   # in una sottocartella
FROM node:22-bookworm-slim AS build
WORKDIR /app
ARG BASE_PATH=/
ENV BASE_PATH=$BASE_PATH
# indirizzo pubblico, per le anteprime dei link: --build-arg SITE_URL=https://esempio.org
ARG SITE_URL=
ENV SITE_URL=$SITE_URL
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build

FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production PORT=3000 HOST=0.0.0.0
COPY --from=build /app/.output ./.output
EXPOSE 3000
CMD ["node", ".output/server/index.mjs"]
