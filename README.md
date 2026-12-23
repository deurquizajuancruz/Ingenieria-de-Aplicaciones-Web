# IAW  
Ingeniería de Aplicaciones Web  
Licenciatura en Sistemas  
Universidad Nacional de La Plata  
Cursada 2026

## Cómo levantar el proyecto

### Con Docker (recomendado)

Solo hace falta tener Docker instalado y en ejecución, y el puerto 5173 libre:

```bash
git clone https://github.com/deurquizajuancruz/Ingenieria-de-Aplicaciones-Web.git
cd Ingenieria-de-Aplicaciones-Web
docker compose up --build
```

La app queda en `http://localhost:5173`. Se levantan el frontend, el backend y MongoDB, sin configurar variables de entorno.

La búsqueda para aplicaciones externas usa la API Key que se genera desde la app:

```bash
curl -H "Authorization: <API Key>" "http://localhost:5173/api/search?q=palabra1+palabra2"
```

Para detenerla: `docker compose down`. Los datos se conservan; para borrarlos también, `docker compose down -v`.

### Sin Docker (desarrollo)

#### Backend (NestJS)

Desde la raíz del repositorio:

```bash
npm install
npm run start:dev
```

Necesita una base MongoDB y un archivo `.env` en la raíz con:

```
MONGODB_URI=
AUTH0_ISSUER=https://dev-mvv2g3uepitzwd5y.us.auth0.com/
AUTH0_AUDIENCE=http://localhost:3000
```

La API queda en `http://localhost:3000` y la documentación de Swagger en `http://localhost:3000/docs`.

#### Frontend (React + Vite)

En otra terminal:

```bash
cd frontend
npm install
npm run dev
```

Necesita un archivo `frontend/.env` con:

```
VITE_API_URL=http://localhost:3000
VITE_AUTH0_DOMAIN=dev-mvv2g3uepitzwd5y.us.auth0.com
VITE_AUTH0_CLIENT_ID=MJwbpeDNVhrqvxamW0aUMtJAn2jwRdUV
VITE_AUTH0_AUDIENCE=http://localhost:3000
```

La app queda en `http://localhost:5173`.
