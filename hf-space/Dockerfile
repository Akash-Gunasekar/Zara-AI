# Runs the published Zara server image on a Hugging Face Docker Space.
FROM ghcr.io/akash-gunasekar/zara-ai/app:latest
USER root
RUN apt-get update \
  && apt-get install -y --no-install-recommends gosu tini curl ca-certificates \
  && rm -rf /var/lib/apt/lists/*
# The shared start scripts live in the repository, not in the app image.
RUN install -d /app/infra/railway /app/infra/render \
  && curl -fsSL https://raw.githubusercontent.com/Akash-Gunasekar/Zara-AI/main/infra/railway/start.sh -o /app/infra/railway/start.sh \
  && curl -fsSL https://raw.githubusercontent.com/Akash-Gunasekar/Zara-AI/main/infra/render/start.sh -o /app/infra/render/start.sh \
  && chmod 755 /app/infra/railway/start.sh /app/infra/render/start.sh
COPY --chmod=755 start.sh /app/hf-start.sh
ENV NODE_ENV=production
EXPOSE 5173
ENTRYPOINT ["/usr/bin/tini", "-g", "--"]
CMD ["bash", "/app/hf-start.sh"]
