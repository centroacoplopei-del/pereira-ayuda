# Pereira Ayuda

Tablero ciudadano, móvil y accesible para consultar centros de acopio y necesidades verificadas en Pereira. La información ciudadana entra a moderación y nunca cambia directamente los datos públicos.

## 1. Ejecutar localmente

Necesitas Node.js 20 o superior. Duplica `.env.example` como `.env.local`, completa las variables y ejecuta:

```bash
npm install
npm run dev
```

Abre `http://localhost:3000`. Sin variables de Supabase la interfaz muestra datos ficticios marcados como demostración. Nunca publiques el contenido de `supabase/seed.sql` como información real.

## 2. Crear el repositorio en GitHub

1. En GitHub pulsa **New repository**.
2. Usa el nombre sugerido `pereira-ayuda`; no agregues README ni `.gitignore` desde GitHub.
3. Desde esta carpeta ejecuta:

```bash
git add .
git commit -m "Primera versión de Pereira Ayuda"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/pereira-ayuda.git
git push -u origin main
```

## 3. Configurar Supabase

1. Crea un proyecto en [Supabase](https://supabase.com/dashboard) y guarda bien la contraseña de base de datos.
2. En **Project Settings → API** copia Project URL y la clave `anon`/publishable.
3. Abre **SQL Editor**, pega todo `supabase/migrations/202608120001_initial.sql` y pulsa **Run**. Esto crea enums, tablas, índices, triggers, vista pública, auditoría y políticas RLS.
4. Para desarrollo solamente, ejecuta `supabase/seed.sql`. No lo ejecutes en producción: todos sus lugares son ficticios.
5. En **Authentication → URL Configuration**, configura Site URL con tu dominio y agrega `http://localhost:3000` como Redirect URL de desarrollo.

### Crear el primer administrador

1. En **Authentication → Users → Add user**, crea el usuario manualmente y marca el correo como confirmado.
2. Copia su UUID.
3. En SQL Editor ejecuta, reemplazando los valores:

```sql
insert into public.profiles (id, full_name, role, active)
values ('UUID-DEL-USUARIO', 'Nombre del administrador', 'admin', true);
```

No hay registro público. Para editores y verificadores repite el proceso usando `editor` o `verifier`.

### Evidencias opcionales

El esquema guarda `evidence_url`, pero la primera versión no sube archivos para reducir superficie de abuso. Si se habilita después, crea un bucket privado, limita tipo/tamaño y entrega archivos administrativos mediante URLs firmadas. Nunca uses un bucket público para teléfonos o evidencias.

## 4. Variables de entorno

```env
NEXT_PUBLIC_SUPABASE_URL=https://TU-PROYECTO.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=TU_CLAVE_PUBLICABLE
NEXT_PUBLIC_SITE_URL=https://tu-dominio.com
SUPABASE_SERVICE_ROLE_KEY=
```

`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` y `NEXT_PUBLIC_SITE_URL` pueden llegar al navegador. La anon key no sustituye RLS; las políticas son la protección real. `SUPABASE_SERVICE_ROLE_KEY` es privada, omisible en este MVP y **jamás** puede tener prefijo `NEXT_PUBLIC_`, escribirse en el código o usarse en un componente cliente.

## 5. Desplegar en Vercel

1. En [Vercel](https://vercel.com/new) elige **Import Git Repository** y conecta GitHub.
2. Selecciona `pereira-ayuda`; Vercel detectará Next.js.
3. En **Environment Variables** agrega las tres variables `NEXT_PUBLIC_*` para Production, Preview y Development.
4. Pulsa **Deploy**. Al finalizar abre `/`, un centro y `/admin/login`.
5. En **Settings → Domains** agrega el dominio; luego actualiza `NEXT_PUBLIC_SITE_URL` y la Site URL/Redirect URLs en Supabase.
6. Cada `git push` a `main` genera un nuevo despliegue. Si cambias variables, usa **Deployments → Redeploy**.

## 6. Verificación antes de publicar

```bash
npm run lint
npm run typecheck
npm run build
```

Ejecuta `supabase/security-tests.sql` en un proyecto de pruebas. La matriz esperada es:

| Prueba | Resultado |
|---|---|
| anon inserta/actualiza/elimina `centers` | Denegado |
| anon lee `citizen_reports`, `audit_logs` o perfiles | Denegado |
| anon crea reporte/propuesta con campos válidos | Permitido, estado pendiente |
| admin administra todo | Permitido |
| editor crea/actualiza centros y necesidades | Permitido; usuarios y borrado denegados |
| verifier actualiza estado/necesidades y revisa reportes | Permitido; crear/borrar centros y usuarios denegado |
| clave service-role en `.next/static` | Cero coincidencias |

Además, prueba desde 360 px de ancho: búsqueda, filtros, detalle, “qué no llevar”, ubicación, compartir, reporte y actualización rápida. Revisa que contactos con `contact_public = false` nunca aparezcan en `centers_public`.

## Decisiones de seguridad

- RLS está activo en todas las tablas; la interfaz no es una barrera de autorización.
- La vista pública filtra centros activos/verificados y enmascara teléfonos privados.
- Los Server Actions vuelven a validar autenticación; Supabase aplica el rol nuevamente en PostgreSQL.
- Los formularios tienen límites, Zod y honeypot. Para tráfico elevado agrega rate limiting en Vercel Firewall/Upstash antes de promocionarlos ampliamente.
- Auditoría registra cambios de centros, necesidades y moderación, sin IP por privacidad.
- Configuración de frescura centralizada en `src/lib/config.ts`.

## Alcance de esta versión

La lista es la experiencia principal. Mapa, geolocalización y carga de evidencias quedan preparados por coordenadas/campos pero deliberadamente fuera del camino crítico. La plataforma no reemplaza instrucciones oficiales y no debe publicar datos reales sin una fuente verificada.
