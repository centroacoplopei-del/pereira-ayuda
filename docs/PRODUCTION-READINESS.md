# Preparación para producción

## Arquitectura y rutas

| Ruta | Clase | Caché | Autorización |
|---|---|---|---|
| `/` | Pública de lectura | Data Cache, 60 s; tags `centers`, `needs`, `categories`, `public-stats` | RLS anónima |
| `/necesidades` | Pública de lectura | Reutiliza el mismo conjunto cacheado | RLS anónima |
| `/centros/[slug]` | Pública de lectura | 60 s; tag adicional `center:{slug}` | RLS anónima |
| `/reportar/[centro]` | Pública de escritura | No cachear la mutación | Validación Zod, honeypot, límite durable, RLS |
| `/nuevo-centro` | Pública de escritura | No cachear la mutación | Validación Zod, honeypot, límite durable, RLS |
| `/admin/login` | Pública dinámica | Sin caché privada | Rate limit de aplicación + límites de Supabase Auth |
| `/admin/*` | Privada dinámica | Nunca usa el caché público | Sesión, perfil activo, rol y RLS |

No existen rutas `/api/*`. Las escrituras se realizan con Server Actions. Los datos públicos salen de Server Components; el navegador solo recibe el conjunto necesario para búsqueda y filtros locales, sin consultas por tecla.

## Seguridad

Todas las tablas expuestas (`profiles`, `centers`, `categories`, `center_needs`, `citizen_reports`, `center_submissions`, `announcements`, `audit_logs`) tienen RLS. `anon` solo lee información pública verificada y puede insertar reportes/propuestas pendientes. No puede leer reportes, perfiles ni auditoría, ni modificar centros. `authenticated` queda limitado por políticas a `admin`, `editor` y `verifier`; las acciones vuelven a comprobar sesión y rol en servidor.

La vista `centers_public` usa `security_invoker`. Los grants están declarados explícitamente. La clave `service_role` no se usa en la aplicación. Solo URL y clave publicable llevan `NEXT_PUBLIC_`. Configure `RATE_LIMIT_SECRET` con un valor aleatorio de al menos 32 bytes en Vercel; no debe llegar al navegador.

Los formularios tienen límites de longitud, enums/UUID validados, honeypot y contador atómico en Postgres. El límite es deliberadamente tolerante con redes compartidas. Si aparece abuso distribuido, activar Cloudflare Turnstile y verificar el token en servidor antes de insertar. No se renderiza HTML aportado por usuarios ni se aceptan redirecciones externas.

Los headers incluyen CSP compatible con páginas estáticas, bloqueo de iframes, `nosniff`, política de referencia y permisos restringidos. En producción no se usa `unsafe-eval`. `unsafe-inline` se conserva para compatibilidad con el runtime estático de Next.js; endurecerlo con hashes/SRI solo después de probarlo en staging.

## Rendimiento y frescura

Las lecturas públicas usan una sola consulta PostgREST con relaciones embebidas y columnas explícitas; se eliminó el patrón de dos consultas globales y el filtrado N×M. El caché queda stale a los 30 s, revalida a los 60 s y expira a los 5 min para permitir recuperación breve ante fallos. Cada registro sigue mostrando su `last_verified_at` real.

Las Server Actions llaman `updateTag` después de una escritura correcta. Un centro invalida `centers`, `needs`, `public-stats` y `center:{slug}`. El panel administrativo consulta Supabase directamente con la sesión y no comparte el caché público.

Los índices cubren el listado público por estado/verificación, necesidades por centro/estado, colas de moderación y claves foráneas. No se usa Realtime ni conexión Postgres directa desde Vercel.

## Tráfico y prueba de caché

El escenario de miles de aperturas del mismo enlace se absorbe mediante el prerender/CDN de Vercel y la Data Cache. Para probar staging, haga dos solicitudes consecutivas y revise `x-vercel-cache` (`MISS`, luego `HIT` o `STALE`) y `age`. Después de cambiar un centro desde admin, repita la solicitud: el contenido debe actualizarse prácticamente de inmediato.

Ejecute `npm run load:test` solo en local. Admite `LOAD_REQUESTS`, `LOAD_CONCURRENCY` y `LOAD_PATHS`. Para staging requiere además `ALLOW_STAGING_LOAD_TEST=true`; nunca se debe apuntar a producción. Correlacione 100 solicitudes con los logs de Supabase para confirmar que no hay 100 consultas equivalentes.

## Monitoreo y recuperación

En Vercel revise Functions, errores 5xx, duración, transferencia y proporción HIT/MISS. En Supabase revise API Requests, Database Health, CPU, conexiones, consultas lentas, Auth y Advisors. Configure alertas disponibles en el plan antes de una emergencia.

Revise en Supabase los backups automáticos y practique una restauración en un proyecto separado. Active point-in-time recovery solo si el plan y el riesgo lo justifican. Exporte periódicamente centros y necesidades. La UI debe preferir `active=false`; una eliminación definitiva debe reservarse a admin, exigir confirmación y conservar auditoría.

Considere escalar el plan cuando CPU/conexiones permanezcan altas, aparezcan límites de API, la recuperación requerida supere el backup disponible o la transferencia prevista exceda la cuota. No introduzca Redis, Realtime ni conexiones directas mientras CDN/Data Cache y Data API sean suficientes.
