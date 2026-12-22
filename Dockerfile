FROM maven:3.9-eclipse-temurin-25 AS backend
WORKDIR /src/apps/backend
COPY apps/backend/ ./
RUN mvn -B clean package
FROM eclipse-temurin:25-jre
WORKDIR /app
COPY --from=backend /src/apps/backend/target/MovieRecord.jar /app/MovieRecord.jar
EXPOSE 8080
USER 10001:10001
ENTRYPOINT ["java","-jar","/app/MovieRecord.jar"]
