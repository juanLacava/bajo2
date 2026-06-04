FROM node:20-slim

RUN apt-get update && \
    apt-get install -y --no-install-recommends \
        ffmpeg \
        aubio-tools \
        ca-certificates && \
    rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package.json ./
COPY . .

RUN mkdir -p uploads data podcasts && \
    chown -R node:node /app

USER node

ENV NODE_ENV=production
ENV PORT=5173
EXPOSE 5173

VOLUME ["/app/uploads", "/app/data", "/app/podcasts"]

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD node -e "fetch('http://127.0.0.1:'+process.env.PORT+'/api/config').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "server.js"]
