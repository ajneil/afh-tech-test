FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

RUN npx prisma generate

# DATABASE_URL is needed at build time so Next.js can import Prisma-using modules
# during static analysis. The value here is a placeholder — no real DB connection
# is made at build time. The real URL is injected at runtime via docker-compose.
ARG DATABASE_URL=postgresql://postgres:postgres@localhost:5432/checkin
ENV DATABASE_URL=${DATABASE_URL}

RUN npm run build

EXPOSE 3000

CMD ["sh", "-c", "npx prisma migrate deploy && npm start"]
