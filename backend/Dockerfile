FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
# Dependencies are cached in their own layer and downloaded again only when pom.xml changes
COPY pom.xml .
RUN mvn --batch-mode --quiet dependency:go-offline
COPY src ./src
# Tests run outside Docker with ./mvnw verify
RUN mvn --batch-mode --quiet package -DskipTests

FROM eclipse-temurin:21-jre
WORKDIR /app
RUN useradd --system --no-create-home internhub
COPY --from=build /app/target/internhub-backend.jar app.jar
USER internhub
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
