# Build context: repository root (the back-end inherits from the root pom.xml)
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /workspace
COPY pom.xml ./pom.xml
COPY back-end/pom.xml ./back-end/pom.xml
RUN mvn -B -q -f back-end/pom.xml dependency:go-offline
COPY back-end/src ./back-end/src
RUN mvn -B -q -f back-end/pom.xml package -DskipTests

FROM eclipse-temurin:17-jre
RUN groupadd --system spring && useradd --system --gid spring spring
WORKDIR /app
COPY --from=build /workspace/back-end/target/*.jar app.jar
USER spring:spring
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
