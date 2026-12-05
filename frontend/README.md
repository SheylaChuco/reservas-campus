# Openspace — Frontend

**Openspace** · Reservas de espacios del campus. Next.js (App Router) + Tailwind CSS + shadcn/ui. La documentación general del proyecto está en el [README de la raíz](../README.md).

```bash
npm install
cp .env.example .env.local   # NEXT_PUBLIC_API_URL apunta al backend
npm run dev                  # http://localhost:3002
```

## Imágenes

Las fotos de `public/images/` son JPG optimizados (calidad 80, progresivos, máximo 1600 px de ancho; `campus-hero` hasta 1920 px). Los PNG originales se guardan en `imagenes-originales/`, que no se sube al repositorio. Para regenerar los JPG:

```bash
npm run optimizar:imagenes
```

Si pones PNG nuevos en `public/images/`, el script los mueve primero a `imagenes-originales/`.

## Identidad

Los logos están en `public/logo/`: `openspace-logo.svg` (fondos claros), `openspace-logo-blanco.svg` (fondos oscuros) y `openspace-icon.svg` (solo el ícono, también usado como favicon en `src/app/icon.svg`).
