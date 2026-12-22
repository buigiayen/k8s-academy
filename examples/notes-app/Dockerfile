# Official Node 24 Alpine manifest digest resolved 2026-12-22 via Docker Hub tags API.
FROM node:24-alpine@sha256:deb5d6677935319519001805859a80efb24b45a7e9e291f574809f3b938eba6f
WORKDIR /app
RUN mkdir /data && chown node:node /data /app
COPY --chown=node:node server.mjs ./
ENV NODE_ENV=production PORT=8080 DATA_DIR=/data
USER 1000:1000
EXPOSE 8080
HEALTHCHECK --interval=15s --timeout=3s CMD ["node","-e","fetch('http://127.0.0.1:8080/healthz').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
CMD ["node","server.mjs"]
