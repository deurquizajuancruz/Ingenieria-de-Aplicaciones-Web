# IAW  
Ingeniería de Aplicaciones Web  
Licenciatura en Sistemas  
Universidad Nacional de La Plata  
Cursada 2026

## Cómo levantar el proyecto

### Backend (NestJS)

Desde la raíz del repositorio:

```bash
npm install
npm run start:dev
```

Necesita un archivo `.env` en la raíz con:

```
MONGODB_URI=
AUTH0_ISSUER=
AUTH0_AUDIENCE=
```

La API queda en `http://localhost:3000` y la documentación de Swagger en `http://localhost:3000/docs`.

### Frontend (React + Vite)

En otra terminal:

```bash
cd frontend
npm install
npm run dev
```

Necesita un archivo `frontend/.env` con:

```
VITE_API_URL=
VITE_AUTH0_DOMAIN=
VITE_AUTH0_CLIENT_ID=
```

La app queda en `http://localhost:5173`.
