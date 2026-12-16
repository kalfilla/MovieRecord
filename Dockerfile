FROM node:22-bookworm AS web
WORKDIR /src
COPY apps/web/package*.json ./
RUN npm ci --ignore-scripts
COPY apps/web/ ./
RUN npm run build
FROM maven:3.9-eclipse-temurin-21 AS backend
WORKDIR /src/apps/backend
COPY apps/backend/ ./
COPY --from=web /src/dist /src/apps/web/dist
RUN mvn -B clean package
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=backend /src/apps/backend/target/MovieRecord.jar /app/MovieRecord.jar
USER 10001:10001
ENTRYPOINT ["java","-jar","/app/MovieRecord.jar"]
