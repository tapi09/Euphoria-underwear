# Euphoria Underwear - E-commerce Completo

E-commerce profesional de lencería femenina con Next.js 14 + Spring Boot 3.
Sistema de autenticación seguro con JWT, gestión de admin, y procesamiento de pagos con MercadoPago.

## 📋 Tabla de Contenidos

- [Stack Tecnológico](#stack-tecnológico)
- [Requisitos Previos](#requisitos-previos)
- [Instalación](#instalación)
- [Variables de Entorno](#variables-de-entorno)
- [Guía de Login](#guía-de-login)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [API Endpoints](#api-endpoints)
- [Testing](#testing)
- [Deployment](#deployment)

## Stack Tecnológico

### Backend
- **Java 21** con Spring Boot 3.3.5
- **Spring Security 6.x** + JWT (JJWT 0.12.5)
- **MySQL 8** con Flyway migrations
- **Lombok** para reducir boilerplate
- **MercadoPago SDK** para pagos

### Frontend
- **Next.js 14** (App Router)
- **React 18** + TypeScript
- **Tailwind CSS** para estilos
- **Zustand** para state management
- **React Hot Toast** para notificaciones

### Características Clave
- ✅ Autenticación JWT segura (BCrypt strength=12)
- ✅ Roles (ADMIN, USER)
- ✅ Bootstrap de admin automático
- ✅ CORS configurado
- ✅ Validación de datos en cliente y servidor
- ✅ Manejo de errores global
- ✅ Tests de integración

## Requisitos Previos

```bash
# Java 21 o superior
java -version

# Maven 3.8+
mvn -version

# Node.js 18+ y npm
node --version
npm --version

# MySQL 8+
mysql --version

# Docker (opcional, para base de datos)
docker --version
docker-compose --version
```

## Instalación

### 1. Clonar y Configurar

```bash
git clone <repo-url>
cd euphoria-underwear

# Copiar .env de ejemplo (ya existe)
cat .env  # Revisar variables
```

### 2. Base de Datos

#### Opción A: Docker Compose (Recomendado)
```bash
docker-compose up -d mysql

# Esperar 30 segundos a que MySQL inicie
sleep 30

# Verificar que está corriendo
docker ps | grep mysql
```

#### Opción B: MySQL Local
```bash
mysql -u root -p
CREATE DATABASE euphoria_db;
CREATE USER 'Caro'@'localhost' IDENTIFIED BY 'Carolina1234';
GRANT ALL PRIVILEGES ON euphoria_db.* TO 'Caro'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### 3. Backend

```bash
cd euphoria-backend

# Compilar
mvn clean compile

# Ejecutar tests
mvn test

# Iniciar servidor
mvn spring-boot:run
```

El backend se inicia en `http://localhost:8080`

**Logs esperados:**
```
✓ Admin ya existe (admin@euphoria.com). Saltando creación.
O
✅ Admin creado exitosamente!
```

### 4. Frontend

```bash
cd euphoria-frontend

# Instalar dependencias
npm install

# Desarrollo
npm run dev

# Producción
npm run build
npm start
```

El frontend se inicia en `http://localhost:3000`

## Variables de Entorno

Todas las variables se configuran en el archivo `.env` en la raíz del proyecto.

### Backend (Spring Boot)

```bash
# === BASE DE DATOS ===
DB_HOST=${DB_HOST}              # Host de MySQL
DB_PORT=${DB_PORT}               # Puerto de MySQL
MYSQL_DATABASE=${MYSQL_DATABASE} # Nombre de BD
MYSQL_USER=${MYSQL_USER}            # Usuario de BD
MYSQL_PASSWORD=${MYSQL_PASSWORD} # Password de BD

# === ADMIN BOOTSTRAP ===
ADMIN_BOOTSTRAP_ENABLED=${ADMIN_BOOTSTRAP_ENABLED} # Crear admin al iniciar
ADMIN_EMAIL=${ADMIN_EMAIL} # Email del admin
ADMIN_PASSWORD=${ADMIN_PASSWORD} # Password del admin (CAMBIAR EN PROD)
ADMIN_FIRST_NAME=${ADMIN_FIRST_NAME} # Nombre del admin
ADMIN_LAST_NAME=${ADMIN_LAST_NAME} # Apellido del admin

# === SEGURIDAD ===
JWT_SECRET=404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970
JWT_EXPIRATION=86400000  # 24 horas en ms

# === MERCADO PAGO ===
MERCADOPAGO_ACCESS_TOKEN=TEST-1234567890-123456-abcdefgh
MERCADOPAGO_PUBLIC_KEY=TEST-12345678-1234-1234-1234-123456789012
MERCADOPAGO_WEBHOOK_SECRET=your_webhook_secret

# === CORS ===
CORS_ORIGINS=http://localhost:3000  # Orígenes permitidos
FRONTEND_URL=http://localhost:3000  # URL del frontend

# === EMAIL ===
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-app-password
```

### Frontend (Next.js)

Configurado en `euphoria-frontend/.env.local`:

```bash
NEXT_PUBLIC_API_URL=http://localhost:8080
```

## Guía de Login

### Login Automático

Al iniciar el proyecto con `ADMIN_BOOTSTRAP_ENABLED=true`:

1. Se crea automáticamente un usuario admin
2. Email: `admin@euphoria.com`
3. Password: `Admin123!` (del archivo .env)

### Probar Login

#### Opción 1: Frontend (Recomendado)
```
1. Abrir http://localhost:3000/login
2. Email: admin@euphoria.com
3. Password: Admin123!
4. Click en "Iniciar Sesión"
```

#### Opción 2: cURL
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@euphoria.com",
    "password": "Admin123!"
  }'
```

#### Opción 3: Script Bash
```bash
./test-login.sh admin@euphoria.com Admin123!
```

**Response exitoso (200):**
```json
{
  "success": true,
  "message": "Login exitoso",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiJ9...",
    "userId": 1,
    "email": "admin@euphoria.com",
    "firstName": "Admin",
    "lastName": "Euphoria",
    "role": "ADMIN"
  }
}
```

**Response error (401):**
```json
{
  "success": false,
  "error": "Credenciales inválidas"
}
```

## Estructura del Proyecto

```
euphoria-underwear/
├── euphoria-backend/               # Spring Boot Backend
│   ├── src/main/java/com/euphoria/
│   │   ├── controller/            # REST Controllers
│   │   ├── service/               # Lógica de negocio
│   │   ├── entity/                # JPA Entities
│   │   ├── dto/                   # Data Transfer Objects
│   │   ├── repository/            # JPA Repositories
│   │   ├── security/              # JWT y autenticación
│   │   ├── config/                # Configuración (Security, etc)
│   │   ├── exception/             # Excepciones custom
│   │   └── bootstrap/             # Data initialization
│   ├── src/main/resources/
│   │   ├── application.yml        # Configuración principal
│   │   └── db/migration/          # Flyway migrations
│   ├── src/test/                  # Tests de integración
│   └── pom.xml
│
├── euphoria-frontend/              # Next.js Frontend
│   ├── app/                       # Rutas y layouts
│   │   ├── login/                 # Página de login
│   │   ├── admin/                 # Panel de admin
│   │   ├── productos/             # Catálogo
│   │   └── ...
│   ├── components/                # React components reutilizables
│   ├── lib/                       # Utilities (API client, validators)
│   ├── store/                     # Zustand stores (auth, cart)
│   ├── types/                     # TypeScript types
│   └── public/                    # Archivos estáticos
│
├── .env                           # Variables de entorno
├── docker-compose.yml             # Docker Compose config
├── LOGIN_DEBUGGING_GUIDE.md       # Guía de debugging
└── README.md                      # Este archivo
```

## API Endpoints

### Autenticación

```
POST   /api/auth/register          # Registrar usuario
POST   /api/auth/login             # Login usuario
```

### Admin (Requiere rol ADMIN)

```
GET    /api/admin/users            # Listar todos los usuarios
GET    /api/admin/orders           # Listar todos los pedidos
PATCH  /api/admin/users/{id}/toggle-status
PATCH  /api/admin/users/{id}/role
```

### Productos (Público)

```
GET    /api/products               # Listar productos
GET    /api/products/{id}          # Obtener producto
```

### Órdenes (Requiere autenticación)

```
GET    /api/orders                 # Mis órdenes
POST   /api/orders                 # Crear orden
```

## Testing

### Backend (JUnit + Spring Test)

```bash
cd euphoria-backend

# Todos los tests
mvn test

# Solo tests de Auth
mvn test -Dtest=AuthIntegrationTest

# Tests de productos
mvn test -Dtest=ProductIntegrationTest

# Tests de carrito
mvn test -Dtest=CartIntegrationTest

# Tests de órdenes
mvn test -Dtest=OrderIntegrationTest

# Test específico
mvn test -Dtest=AuthIntegrationTest#testAdminLoginSuccess

# Tests con coverage
mvn test -Djacoco.skip=false
```

### Frontend (Vitest)

```bash
cd euphoria-frontend

# Instalar dependencias (si no están)
npm install

# Ejecutar tests
npm test

# Tests con UI
npm run test:ui

# Coverage
npm run test:coverage
```

### Tests Incluidos

#### Backend
- ✅ AuthIntegrationTest - Login, registro, validación
- ✅ ProductIntegrationTest - CRUD productos, filtros, paginación
- ✅ CartIntegrationTest - Carrito, agregar, actualizar, remover
- ✅ OrderIntegrationTest - Órdenes, estados, permisos

#### Frontend
- ✅ cartStore.test.ts - Tests del store de carrito
- ✅ authStore.test.ts - Tests del store de autenticación
- ✅ ProductCard.test.tsx - Tests del componente ProductCard

## Deployment

### Producción

#### Paso 1: Cambiar Variables de Entorno

```bash
# .env (PRODUCCIÓN)
ADMIN_BOOTSTRAP_ENABLED=false  # No crear admin en prod
JWT_SECRET=<generar-con-openssl>
MERCADOPAGO_ACCESS_TOKEN=<token-real>
# ... resto de variables
```

Generar JWT_SECRET seguro:
```bash
openssl rand -base64 32
```

#### Paso 2: Build Backend

```bash
cd euphoria-backend
mvn clean package -DskipTests
# JAR estará en: target/underwear-backend-1.0.0.jar
```

#### Paso 3: Build Frontend

```bash
cd euphoria-frontend
npm install
npm run build
```

#### Paso 4: Docker

```bash
docker-compose -f docker-compose.yml up -d
```

## Troubleshooting

### Login retorna "Credenciales inválidas"

1. Verificar que BD está corriendo:
   ```bash
   docker ps | grep mysql
   ```

2. Verificar que admin existe:
   ```bash
   docker-compose exec mysql mysql -u Caro -pCarolina1234 euphoria_db
   SELECT * FROM users WHERE email='admin@euphoria.com';
   ```

3. Revisar logs del backend:
   ```bash
   docker-compose logs euphoria-backend | tail -100
   ```

### "Database connection refused"

```bash
# Reiniciar MySQL
docker-compose restart mysql
sleep 10
docker-compose up -d euphoria-backend
```

### Tests fallan en local

```bash
# Asegurar que MySQL no esté corriendo en local (conflicto con Docker)
sudo systemctl stop mysql

# Correr tests
mvn test
```

## Notas Importantes

⚠️ **NUNCA**:
- Guardar passwords en plain text
- Commitear .env con secretos reales
- Usar JWT_SECRET default en producción
- Cambiar `spring.jpa.hibernate.ddl-auto: create-drop` en producción

✅ **SIEMPRE**:
- Usar BCryptPasswordEncoder para passwords
- Validar entrada en cliente Y servidor
- Usar HTTPS en producción
- Rotar JWT_SECRET periódicamente
- Mantener Spring Boot y dependencias actualizadas

## Documentación Adicional

- [LOGIN_DEBUGGING_GUIDE.md](./LOGIN_DEBUGGING_GUIDE.md) - Guía técnica completa
- [Spring Security](https://spring.io/projects/spring-security)
- [JJWT](https://github.com/jwtk/jjwt)
- [Next.js](https://nextjs.org/docs)

## Licencia

Proprietary - Euphoria Underwear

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