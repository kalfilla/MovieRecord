FROM maven:3.9-eclipse-temurin-25 AS backend
WORKDIR /src/apps/backend
COPY apps/backend/ ./
RUN mvn -B clean package
FROM eclipse-temurin:25-jre
RUN apt-get update \
  && apt-get install -y --no-install-recommends ffmpeg mediainfo curl \
  && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY --from=backend /src/apps/backend/target/MovieRecord.jar /app/MovieRecord.jar
EXPOSE 8080
USER 10001:10001
HEALTHCHECK --interval=30s --timeout=5s --start-period=45s --retries=3 \
  CMD curl -fsS http://127.0.0.1:8080/actuator/health || exit 1
ENTRYPOINT ["java","-jar","/app/MovieRecord.jar"]
