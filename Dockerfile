FROM node:22-bookworm AS web
WORKDIR /src
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/web/package.json apps/web/package.json
RUN npm install --global pnpm@12.29.0 && pnpm install --frozen-lockfile
COPY apps/web/ apps/web/
RUN pnpm --filter movierecord-web run build
FROM maven:3.9-eclipse-temurin-21 AS backend
WORKDIR /src/apps/backend
COPY apps/backend/ ./
COPY --from=web /src/apps/web/dist /src/apps/web/dist
RUN mvn -B clean package
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=backend /src/apps/backend/target/MovieRecord.jar /app/MovieRecord.jar
USER 10001:10001
ENTRYPOINT ["java","-jar","/app/MovieRecord.jar"]
