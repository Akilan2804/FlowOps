# Build stage
FROM maven:3.9.6-eclipse-temurin-17-focal AS build
WORKDIR /app
COPY pom.xml .
COPY src ./src
RUN mvn clean package -DskipTests

# Run stage
FROM eclipse-temurin:17-jre-focal
WORKDIR /app
COPY --from=build /app/target/flowops-backend-*.jar app.jar
ENTRYPOINT ["java", "-Xmx220m", "-Xms64m", "-XX:+UseSerialGC", "-XX:MaxMetaspaceSize=120m", "-XX:ReservedCodeCacheSize=48m", "-XX:MaxDirectMemorySize=32m", "-Xss512k", "-XX:+ExitOnOutOfMemoryError", "-Dspring.profiles.active=prod", "-jar", "app.jar"]
