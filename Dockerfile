FROM node:20-alpine
# openssl is required by Prisma's query engine binaries
RUN apk add --no-cache openssl

EXPOSE 3000

WORKDIR /app

ENV NODE_ENV=production

COPY package.json package-lock.json* ./

RUN npm ci --omit=dev && npm cache clean --force

COPY . .

RUN npm run build

# DATABASE_URL must be supplied at runtime via environment variable, e.g.:
#   docker run -e DATABASE_URL=postgresql://user:pass@host:5432/dbname ...
# The setup script runs: prisma generate && prisma migrate deploy
CMD ["npm", "run", "docker-start"]
