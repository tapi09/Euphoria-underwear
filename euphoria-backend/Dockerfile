# ═══════════════════════════════════════════════════════════
# STAGE 1: BUILD
# Compila la aplicación Spring Boot con Maven
# ═══════════════════════════════════════════════════════════
FROM maven:3.9-eclipse-temurin-21-alpine AS build

# Directorio de trabajo
WORKDIR /app

# Copiar archivos de configuración Maven
COPY pom.xml .

# Descargar dependencias (cacheado si pom.xml no cambia)
RUN mvn dependency:go-offline -B

# Copiar código fuente
COPY src ./src

# Compilar aplicación (skipeando tests para build más rápido)
RUN mvn clean package -DskipTests -B

# ═══════════════════════════════════════════════════════════
# STAGE 2: RUNTIME
# Imagen mínima para ejecutar la aplicación
# ═══════════════════════════════════════════════════════════
FROM eclipse-temurin:21-jre-alpine

# Metadata
LABEL maintainer="euphoria-underwear"
LABEL description="Backend Spring Boot - Euphoria Underwear"

# Instalar curl para healthchecks
RUN apk add --no-cache curl

# Crear usuario no-root por seguridad
RUN addgroup -g 1001 spring && \
    adduser -D -u 1001 -G spring spring

# Directorio de trabajo
WORKDIR /app

# Copiar JAR desde stage de build
COPY --from=build /app/target/*.jar app.jar

# Cambiar ownership
RUN chown -R spring:spring /app

# Cambiar a usuario no-root
USER spring

# Puerto de la aplicación
EXPOSE 8080

# Healthcheck
HEALTHCHECK --interval=30s --timeout=3s --start-period=60s --retries=3 \
  CMD curl -f http://localhost:8080/actuator/health || exit 1

# Comando de inicio con optimizaciones JVM
ENTRYPOINT ["java", \
    "-XX:+UseContainerSupport", \
    "-XX:MaxRAMPercentage=75.0", \
    "-Djava.security.egd=file:/dev/./urandom", \
    "-jar", \
    "app.jar"]

