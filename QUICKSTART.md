# 🚀 QUICKSTART GUIDE

Guía rápida para levantar el proyecto en 5 minutos.

## Opción 1: Docker Compose (RECOMENDADO)

```bash
# 1. Verificar que Docker está instalado
docker --version
docker-compose --version

# 2. Situarse en la raíz del proyecto
cd /home/david/projects/euphoria-underwear

# 3. Levantar toda la stack
docker-compose up -d

# 4. Esperar 30 segundos (MySQL inicia)
sleep 30

# 5. Verificar que todo está corriendo
docker ps
docker-compose logs euphoria-backend | tail -20

# 6. Abrir en navegador
# Frontend: http://localhost:3000
# Backend: http://localhost:8080

# 7. Login
# Email: admin@euphoria.com
# Password: Admin123!
```

## Opción 2: Local (Maven + npm)

### Backend

```bash
# 1. Ir a backend
cd euphoria-backend

# 2. Compilar
mvn clean compile

# 3. Asegurar que MySQL está corriendo (local)
mysql -u root -p -e "SELECT 1"

# 4. Iniciar backend
mvn spring-boot:run

# Esperado:
# ✅ Admin creado exitosamente!
# ✅ Tomcat started on port 8080
```

### Frontend

```bash
# En otra terminal:
cd euphoria-frontend

npm install
npm run dev

# Esperado:
# ✅ Ready in 1234ms
# ✅ Local: http://localhost:3000
```

## Verificar que funciona

```bash
# Test 1: Backend health check
curl http://localhost:8080/actuator/health

# Response: {"status":"UP"}

# Test 2: Login
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@euphoria.com","password":"Admin123!"}'

# Response: {"success":true,"data":{"token":"eyJ...",...}}

# Test 3: Usar script
./test-login.sh

# Test 4: Frontend login
# Abrir http://localhost:3000/login
# Email: admin@euphoria.com
# Password: Admin123!
# Click "Iniciar Sesión"
```

## Problemas Comunes

| Problema | Solución |
|----------|----------|
| `Connection refused` en Backend | Verificar que MySQL está corriendo: `docker ps \| grep mysql` |
| `Address already in use :3000` | Cambiar puerto: `npm run dev -- -p 3001` |
| `Address already in use :8080` | Cambiar puerto en `application.yml`: `server.port: 8081` |
| `Cannot find module...` (Frontend) | Ejecutar `npm install` |
| Tests fallan | `mvn clean test -Dtest=AuthIntegrationTest` |
| Admin no existe | Verificar `.env` tiene `ADMIN_BOOTSTRAP_ENABLED=true` |

## Estructura Rápida

```
├── docker-compose.yml          ← Levanta MySQL + Backend + Frontend
├── .env                        ← Variables de entorno
├── euphoria-backend/
│   └── src/main/java/...      ← Spring Boot app
├── euphoria-frontend/
│   └── app/                    ← Next.js pages
└── README.md                   ← Documentación completa
```

## Próximos Pasos

✅ Login funciona
⬜ Admin Dashboard CRUD
⬜ Checkout + MercadoPago
⬜ Email notifications
⬜ Deployment

---

Para más detalles, ver [README.md](./README.md) o [LOGIN_DEBUGGING_GUIDE.md](./LOGIN_DEBUGGING_GUIDE.md)
