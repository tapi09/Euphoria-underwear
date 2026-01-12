# Euphoria Underwear - E-commerce Completo

E-commerce profesional de lencería femenina con Next.js 14 + Spring Boot 3.

## Stack Tecnológico

**Frontend:**
- Next.js 14 (App Router)
- React 18
- TypeScript
- Tailwind CSS
- Zustand (State Management)

**Backend:**
- Java 21
- Spring Boot 3.2
- Spring Security + JWT
- MySQL
- Flyway Migrations
- MercadoPago SDK

## Instalación

### Backend
```bash
cd backend
# Configurar application.yml o .env
mvn clean install
mvn spring-boot:run
```

### Frontend
```bash
cd frontend
npm install
# Configurar .env.local
npm run dev
```

## Variables de Entorno

Ver archivos `.env.example` en cada directorio.

## Base de Datos
```bash
mysql -u root -p
CREATE DATABASE euphoria_db;
```

Las migraciones se ejecutan automáticamente con Flyway.

## Seguridad

- Passwords hasheados con BCrypt
- JWT para autenticación
- CORS configurado
- Rate limiting
- SQL Injection protection
- XSS protection

## Deploy

**Backend:** Docker + AWS EC2 / Heroku / Railway
**Frontend:** Vercel / Netlify
**Database:** AWS RDS / PlanetScale

## Licencia

Propietario - Euphoria Underwear © 2025
````