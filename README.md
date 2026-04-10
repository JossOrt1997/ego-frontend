# ida-frontend

Frontend Angular adaptado para la replica de backend en `ida-backend`.

## Alcance funcional

- Login y registro de empresa/usuario.
- CRUD de clientes (`/api/v1/clientes`).
- CRUD de productos (`/api/v1/productos`).
- CRUD de almacenes (`/api/v1/almacenes`).
- CRUD de categorias (`/api/v1/categorias`).
- Reporte de inventario y ajustes (`/api/v1/inventario`, `/api/v1/inventario/ajustar`).
- Ventas POS (`/api/v1/ventas`).

## Requisitos

- Node.js 22+
- npm 10+
- Backend corriendo en puerto `8080`

## Ejecutar en desarrollo

```bash
npm ci
npm start
```

La app queda en `http://localhost:4200` y usa proxy de `/api` hacia `http://127.0.0.1:8080`.

## Build

```bash
npm run build
```

## Docker

```bash
docker build -t ida-frontend .
docker run --rm -p 8081:80 ida-frontend
```

## Orquestacion full stack

Desde `ida-frontend` puedes controlar frontend + backend + bd y ramas git de ambos repos:

```bash
./scripts/egoctl.sh up
./scripts/egoctl.sh logs
./scripts/egoctl.sh down
```

Comandos de ramas en ambos repos (`ego-frontend` y `ego-backend`):

```bash
./scripts/egoctl.sh branch ensure
./scripts/egoctl.sh branch main
./scripts/egoctl.sh branch develop
./scripts/egoctl.sh branch feature mi-cambio
./scripts/egoctl.sh branch status
./scripts/egoctl.sh branch push
```

## Flujo de ramas sugerido

- `main`: produccion
- `develop`: integracion continua
- `feature/*`: desarrollo por funcionalidad

Con cada push/PR a `main` o `develop`, GitHub Actions ejecuta build del frontend.
