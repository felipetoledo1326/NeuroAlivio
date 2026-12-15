# NeuroAlivio

Plataforma web/PWA para que una kinesióloga registre pacientes adultos mayores, su evaluación funcional, sesiones del programa de ejercicio Vivifrail, agenda y reportes de avance.

> Este repositorio contiene solo la **infraestructura base** (estructura, configuración y modelo de dominio). Las pantallas y los casos de uso completos vienen después.

```
NEUROALIVIO/
├── back/    API .NET 8, arquitectura limpia (Domain ← Application ← Infrastructure ← Api)
└── front/   Angular 20 + PWA, arquitectura limpia (domain ← application ← infrastructure ← presentation)
```

## Requisitos

- .NET SDK 8 o superior (el proyecto apunta a `net8.0`; funciona con el SDK 9 y el runtime 8 instalados)
- SQL Server (LocalDB sirve para desarrollo: `sqllocaldb info`)
- Node.js ≥ 20.19 y npm
- Angular CLI 20 (se usa vía `npx ng`; no hace falta instalarlo global)

## Back

### User Secrets (nunca se versionan)

Desde `back/`:

```powershell
$p = "src/NeuroAlivio.Api"
dotnet user-secrets set "ConnectionStrings:Default" "Server=(localdb)\MSSQLLocalDB;Database=NeuroAlivio;Trusted_Connection=True;TrustServerCertificate=True;MultipleActiveResultSets=true" --project $p
dotnet user-secrets set "Jwt:Key" "<clave aleatoria de al menos 32 caracteres>" --project $p
# Administrador inicial (Belén Ignacia Campos Cáceres):
dotnet user-secrets set "Seed:AdminEmail" "<correo>" --project $p
dotnet user-secrets set "Seed:AdminPassword" "<contraseña de al menos 10 caracteres>" --project $p
```

La API no arranca sin `Jwt:Key`. El administrador solo se crea si `Seed:AdminEmail` y `Seed:AdminPassword` existen.

### Base de datos local y migración

```powershell
cd back
dotnet tool restore
dotnet tool run dotnet-ef database update --project src/NeuroAlivio.Infrastructure --startup-project src/NeuroAlivio.Api
```

La migración inicial (`Persistence/Migrations`) incluye la semilla de umbrales, catálogo de ejercicios del programa B y configuración de la consulta. Los roles y el usuario administrador se crean al arrancar la API en Desarrollo (después de aplicar la migración).

Nueva migración: `dotnet tool run dotnet-ef migrations add <Nombre> --project src/NeuroAlivio.Infrastructure --startup-project src/NeuroAlivio.Api --output-dir Persistence/Migrations`

### Levantar, compilar y probar

```powershell
cd back
dotnet build
dotnet test
dotnet run --project src/NeuroAlivio.Api --launch-profile http   # http://localhost:5080
```

- Swagger (solo Desarrollo): <http://localhost:5080/swagger>
- Health check: <http://localhost:5080/health>
- `POST /api/auth/login` → JWT. `GET /api/pacientes` (paginado, roles Administrador/Kinesiologo).
- `GET /api/agenda/ical-token` devuelve la URL de suscripción iCal **personal** del usuario conectado (`POST /api/agenda/ical-token/rotar` la regenera y deja inválida la anterior). `GET /api/agenda/ical/{token}` entrega el `.ics` con tipo de cita e iniciales del paciente. Para suscribir desde el teléfono, la API debe ser accesible desde él.
- `GET/POST /api/agenda` (citas del día / crear, con repetición semanal hasta fin de ciclo) y `POST /api/sesiones` (idempotente por `id`, pensado para la cola offline del front).

### Endpoints

| Área | Endpoint | Roles |
|---|---|---|
| Auth | `POST /api/auth/login` | anónimo |
| Pacientes | `GET /api/pacientes` (paginado) · `POST /api/pacientes` (ingreso: ficha, antecedentes, evaluaciones, SPPB y programa Vivifrail propuesto) · `GET /api/pacientes/{id}` (ficha) · `PUT /api/pacientes/objetivos/{id}` | Administrador, Kinesiólogo |
| Sesión | `GET /api/pacientes/{id}/sesion/preparar` (semana, n.º de sesión, dosificación sugerida, ejercicios del plan) · `POST /api/sesiones` (idempotente por `id`; una bandera roja o PA sobre el umbral suspende la sesión; `avanzaSemana` mueve el plan) | Administrador, Kinesiólogo |
| Panel | `GET /api/panel` (incluye alerta de inasistencias seguidas: «No asistió» consecutivas ≥ umbral, por defecto 2) | Administrador, Kinesiólogo |
| Reportes | `GET /api/reportes/cohorte` · `GET /api/reportes/pacientes/{id}?periodo=mes\|todo` | Administrador, Kinesiólogo |
| Agenda | `GET /api/agenda?fecha=` · `GET /api/agenda/semana?desde=` · `GET /api/agenda/pacientes?busqueda=` (id, nombre e iniciales, hasta 50; sin datos clínicos) · `POST /api/agenda` (repetición semanal; rechaza solapes; máximo 8 h por cita) · `PUT /api/agenda/{id}/confirmacion` | todos los autenticados (Recepción sin datos clínicos) |
| Configuración | `GET /api/configuracion` · `PUT /api/configuracion` · `PUT /api/configuracion/umbrales/{clave}` | GET: autenticados · PUT: Administrador |

Un Kinesiólogo que no es Administrador solo ve a sus pacientes (y las citas de ellos).
- Logs: consola y `logs/neuroalivio-AAAAMMDD.log`.

## Front

```powershell
cd front/neuroalivio-web
npm install
npx ng serve            # http://localhost:4200, con proxy /api → http://localhost:5080
npx ng lint             # incluye las reglas de capas (domain ← application ← infrastructure ← presentation)
npx ng test --watch=false
npx ng build
```

### Pantallas

| Ruta | Pantalla | Acceso |
|---|---|---|
| `/login` | Inicio de sesión | público |
| `/panel` | Panel (resumen, agenda de hoy, alertas, pacientes en programa) | Administrador, Kinesiólogo |
| `/pacientes`, `/pacientes/nuevo`, `/pacientes/:id` | Lista, ingreso (con vista previa SPPB/programa) y ficha | Administrador, Kinesiólogo |
| `/sesiones?paciente=:id` | Registrar sesión (dosificación sugerida, banderas rojas, cola offline) | Administrador, Kinesiólogo |
| `/agenda` | Agenda semanal, nueva cita, confirmación, URL iCal personal | todos los roles |
| `/reportes` | Cohorte y reporte por paciente | Administrador, Kinesiólogo |
| `/configuracion` | Configuración y umbrales (edita solo Administrador) | Administrador, Kinesiólogo (lectura) |

### Configuración: qué aplica el sistema

| Ajuste | Efecto |
|---|---|
| Programas habilitados · Componente E · Isométricos | El ingreso rechaza un programa o bloque deshabilitado; sin Componente E el plan no lo incluye. |
| Duración del ciclo · Plan de reevaluación · Acción ante baja adherencia | Plan nuevo, alertas del panel y textos de la alerta de adherencia. |
| Sesiones por semana y duraciones de cita | Valores por defecto de Nuevo paciente y Agenda. |
| Privacidad en el calendario · Sincronizar calendario | Contenido del feed iCal: tipo e iniciales, solo «Atención» o nombre completo; vacío si la sincronización está apagada. |
| **Verificación en dos pasos** | TOTP (app autenticadora) para **todos** los usuarios. Con el ajuste activo, quien no la tenga configurada debe activarla al ingresar (QR + 8 códigos de recuperación de un solo uso); los códigos erróneos cuentan para el bloqueo de cuenta (5 intentos). |
| Cierre por inactividad | El front cierra la sesión tras N minutos sin actividad. Además, un 401 en medio de la sesión vuelve al login. |
| Trabajo sin conexión | Apagado: las sesiones no se encolan sin red, se informa el error. |
| Respaldo | Servicio en segundo plano: ejecuta `BACKUP DATABASE` diario (un respaldo por día de Santiago) o semanal. Requiere `Respaldo:Carpeta` (carpeta accesible al servicio de SQL Server; sin ella queda desactivado) y opcionalmente `Respaldo:Comprimir` (no disponible en Express/LocalDB) y `Respaldo:RevisarCadaMinutos`. No borra respaldos antiguos. |
| Conservación de fichas | Mínimo 15 años (validado). |
| Recordatorios, avisos, resumen semanal, reporte al médico, push, tiempo entre pacientes, atención a domicilio | Se guardan, **aún sin efecto**: requieren un canal de envío (WhatsApp/correo) u otra integración. |

> Con la verificación en dos pasos activa, la pérdida del teléfono y de los códigos de recuperación solo se resuelve con acceso a la base de datos (desactivar `TwoFactorEnabled` del usuario).

### Probar la PWA

El service worker **no corre con `ng serve`**. Hay que compilar y servir estático:

```powershell
cd front/neuroalivio-web
npx ng build
npx http-server dist/neuroalivio-web/browser -p 8080 -c-1
```

Abrir <http://localhost:8080>, y en DevTools → Application revisar Manifest y Service Workers. En `dist/neuroalivio-web/browser/` deben existir `manifest.webmanifest` y `ngsw.json`. Para que `/api` funcione desde ese servidor estático, la API debe aceptar el origen en `Cors:Origenes` y `environment.apiUrl` debe apuntar a ella.

## Reglas de arquitectura

- Dependencias siempre hacia el dominio. Sin EF Core en Domain ni Application.
- Sin MediatR ni AutoMapper: servicios de aplicación y mapeo manual.
- Fichas clínicas con borrado lógico (`EliminadoEn`); se conservan mínimo 15 años.
- Auditoría `RegistroAcceso` llenada por un interceptor de EF Core.
- Recepción solo accede a agenda, nunca a datos clínicos.
- Las reglas `ClasificadorVivifrail`, `CalculoSppb` y `CalculoLogroSesion` están duplicadas en back y front con los mismos casos de prueba; si cambia una, cambiar ambas.

## Despliegue (Vercel + Supabase + API en contenedor)

Arquitectura: **front** estático en Vercel → rewrite `/api/*` → **API .NET** en contenedor (Render, Railway, Fly…) → **PostgreSQL** en Supabase.
El front sigue llamando a `/api` (mismo origen), por eso no hay problemas de CORS.

> **Datos de salud:** antes de cargar datos reales de pacientes revisa el *Procedimiento Acceso Herramientas IA en SalfaCorp*, la residencia de los datos (región de Supabase y del host de la API) y el contrato de encargado de tratamiento con cada proveedor. Para pruebas usa solo datos ficticios.

### Proveedor de base de datos
- `Database:Provider = SqlServer` (por defecto; desarrollo local, migraciones en `NeuroAlivio.Infrastructure/Persistence/Migrations`).
- `Database:Provider = Postgres` (Supabase; migraciones en `NeuroAlivio.Migrations.Postgres`). Los respaldos los gestiona Supabase, por lo que el respaldo interno se desactiva.

Nueva migración de Postgres (desde `back/`, con `Database__Provider=Postgres` y una cadena cualquiera en `ConnectionStrings__Default`; no se conecta):
```
dotnet ef migrations add <Nombre> --configuration Release --project src/NeuroAlivio.Migrations.Postgres --startup-project src/NeuroAlivio.Api --output-dir Migrations
```

### Variables de entorno de la API
| Variable | Valor |
|---|---|
| `Database__Provider` | `Postgres` (ya es el valor por defecto del Dockerfile) |
| `ConnectionStrings__Default` | cadena **Session pooler** de Supabase (acepta formato `postgresql://…`) |
| `Jwt__Key` | secreto aleatorio de 32+ caracteres |
| `Cors__Origenes__0` | URL de Vercel, p. ej. `https://neuroalivio.vercel.app` |
| `Database__MigrarAlIniciar` | `true` (aplica migraciones al iniciar) |
| `Seed__AdminEmail`, `Seed__AdminPassword` | administrador inicial (ejecuta el seed al primer arranque) |

Nunca subas estos valores al repositorio.

### Pasos
1. Crear proyecto en Supabase (región cercana) y copiar la cadena *Session pooler* (Connect → Session pooler).
2. Subir el repo a un GitHub **privado** (lo haces tú).
3. En el host de contenedores: nuevo servicio Docker desde el repo, directorio/contexto `back`, Dockerfile `back/Dockerfile`, y las variables de arriba. Anota la URL pública.
4. Editar `front/neuroalivio-web/vercel.json`: reemplazar `REEMPLAZAR-URL-DE-LA-API.onrender.com` por la URL de la API; commit y push.
5. En Vercel: importar el repo con *Root Directory* `front/neuroalivio-web` (el resto lo toma `vercel.json`). Copiar la URL de Vercel a `Cors__Origenes__0` y redeployar la API.
6. Abrir la URL de Vercel e iniciar sesión con el administrador del seed; luego quita `Seed__AdminPassword` si lo deseas.
