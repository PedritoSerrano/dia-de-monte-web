FROM node:22-slim AS compilar
WORKDIR /web
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# La dirección de la API queda escrita en la web: si cambia, hay que volver a compilar.
ARG API_URL
RUN test -n "$API_URL" && npx ng build --define "API_URL='$API_URL'"

FROM node:22-slim
# «Hoy» es el día de España, no el del servidor.
ENV NODE_ENV=production TZ=Europe/Madrid
WORKDIR /web
COPY --from=compilar /web/dist/fuerza-natural-web ./
USER node
EXPOSE 4000
CMD ["node", "server/server.mjs"]
