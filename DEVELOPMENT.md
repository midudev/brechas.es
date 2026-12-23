# Desarrollo de brechas.es

La web está hecha con Astro y se ejecuta en un Worker de Cloudflare. Las fichas se leen de una base de datos D1. El formulario cifra el texto en el navegador y lo entrega al Worker.

## Puesta en marcha

Con Bun 1.5.0 y Node 26 (`cf` no funciona sobre Bun, y los scripts y Astro se ejecutan con Node), instala con `bun install`, crea la base de datos local con `bun run datos` y arranca con `bun run dev`. El desarrollo local usa almacenamiento simulado de Cloudflare. Antes de publicar, ejecuta `bun run check` y `bun run verificar`.

Formatea el código con `bun fmt` y revísalo con `bun lint`. La configuración de ambos está en `bunfig.toml`. Bun no formatea ni analiza los archivos `.astro`: sus tipos se comprueban con `bun run check`.

Los tests de extremo a extremo de `e2e/` usan `bun test` y happy-dom en lugar de un navegador, y tardan un par de segundos. Compila antes con `bun run build` y lánzalos con `bun run e2e`, que ejecuta `bun test --isolate`: sin aislarlos, las páginas compartirían el motor de búsqueda. Arrancan la vista previa de esa compilación con la base de datos local, abren cada página con su HTML y sus scripts compilados y comprueban la búsqueda y los filtros del registro, el buscador de la portada, «Mis empresas», los botones de las fichas y el envío cifrado de avisos. No corren en Workers Builds porque allí no hay base de datos local.

Las migraciones de D1 no se publican en GitHub. Si tienes tu copia de la carpeta `migrations`, `bun run datos` la aplica en local. Guarda una copia de seguridad, porque Git no la conserva. Sin ella, `bun run verificar` y la compilación leen el registro de la base de datos de producción si `config.local.json` o Workers Builds dan acceso a la cuenta de Cloudflare.

Sin migraciones ni cuenta, todo funciona con la muestra de `muestra/`: unas 30 fichas reales elegidas para que aparezcan todos los riesgos, datos expuestos, etiquetas, sanciones y proveedores. `bun run datos` la carga en la base de datos local y `bun run verificar`, `bun run check`, `bun run build` y `bun run dev` la usan sin credenciales. Para comprobar las páginas, ejecuta `bun run build`, `bun run preview` y `bun run verificar http://localhost:4321`. El registro completo no se publica: la muestra es solo para desarrollar.

Quien tiene las migraciones regenera la muestra con `bun run muestra` cuando cambia el esquema, y la prueba con `REGISTRO=muestra bun run verificar` y `REGISTRO=muestra bun run build`. Cada versión lleva el número de la última migración para que `bun run datos` sustituya la anterior. No la edites a mano.

Con las migraciones o la muestra, el desarrollo local no requiere credenciales. Para gestionar la instancia de producción, guarda en `config.local.json` los identificadores de Cloudflare de la cuenta (`accountId`), de la base de datos D1 (`baseDatos`), del espacio KV (`namespace`), de la zona (`zona`) y de la regla de reenvío (`regla`). Este archivo está excluido de Git. Si despliegas una instancia independiente, usa tu propio dominio y genera tu propio par de claves antes de recibir avisos. La clave pública incluida corresponde a brechas.es.

Para generar y desplegar una misma compilación usa `bunx cf build`, `bunx cf deploy --prebuilt --dry-run` y finalmente `bunx cf deploy --prebuilt`. Comprueba las páginas con `bun run verificar https://brechas.es`.

El dominio principal es `https://brechas.es`. Cloudflare fuerza HTTPS y una regla de redirección permanente (308) envía `www` al dominio principal conservando la ruta y los parámetros. El registro DNS de `www` debe estar bajo el proxy de Cloudflare. Las URL de versiones y de `workers.dev` quedan desactivadas por defecto. Solo durante la activación inicial del dominio se puede mantener el acceso provisional con `workersDevTemporal` en `config.local.json`.

## Rendimiento e indexación

La portada, las listas, las fichas, el formulario, el RSS y el sitemap se generan en el Worker. El resto de páginas son estáticas. La política de seguridad lleva los hashes del CSS y del script incluidos en el HTML: la compilación los añade a `_headers` y `src/middleware.ts` los calcula en las páginas del Worker.

`src/data/almacen.ts` lee el registro entero de D1 una sola vez por versión y lo guarda en memoria y en la caché de Cloudflare, en dos copias: el índice para las listas y los textos largos para las fichas y el MCP. Las páginas y las búsquedas filtran esas copias con las funciones de `src/data/consultas.ts`, sin más consultas. La versión es la última migración aplicada: cada cinco minutos se comprueba en segundo plano leyendo una fila (quince como máximo si no hay visitas). Las copias duran una semana y un despliegue no las renueva, así que un cambio hecho en D1 sin una migración puede tardar ese tiempo en verse. Si cambias la estructura de las copias, sube `formato`.

El HTML se guarda por versión de los datos y por despliegue: la portada, un día, y el resto, una semana.

Al buscar, filtrar, ordenar o cambiar de página, `src/registro.ts` carga `src/registro-motor.ts`, que pinta la lista en el navegador a partir de `/datos/registro.json`. El Worker y el navegador comparten el marcado: `src/data/tabla.ts` ordena, pagina y pinta cualquier tabla, y `src/data/columnas-registro.ts` declara las columnas de las dos listas y `src/data/lista.ts` las monta con los filtros de la URL. Los iconos de las filas y su leyenda salen de `src/data/distintivos.ts`. El mensaje de las búsquedas sin resultados sale siempre de `src/data/sin-resultados.ts`.

Para que una columna se pueda ordenar, dale `orden` en `src/data/columnas-registro.ts`: cómo se comparan dos filas, el sentido de la primera pulsación y el valor de `?orden=` en cada sentido, que no puede repetirse en la tabla. Vacío es el orden en el que ya llegan las filas. La cabecera, las direcciones y la caché salen de ahí. Si la columna es nueva, añade también su ancho en `src/styles/registro.css` y, si el dato no llega aún a las listas, en `src/data/almacen.ts`, en `registroCliente` (`astro.config.mjs`) y en `src/registro-motor.ts`. Las páginas estáticas no pueden leer `?orden=` al generarse: para usar ahí una tabla ordenable hay que servirla desde el Worker u ordenarla en el navegador.

Si el RSS o el sitemap no han cambiado, el Worker responde 304. Las páginas no lo aprovechan en producción, porque Bot Fight Mode modifica su HTML y Cloudflare les quita la cabecera `ETag`. Las búsquedas solo se guardan un minuto en el navegador de quien las hace.

En Chrome de escritorio, `public/precarga.json` prepara la página siguiente al pulsar un enlace. En el móvil no se usa, porque cada toque para desplazarse pediría una ficha. Speed Brain está desactivado en Cloudflare porque responde 503 a todas las precargas de las páginas de un Worker.

Cada combinación de filtros tiene su propia URL, como `/brechas/2026/riesgo-alto/reiteradas/` o `/empresas/2025/?q=dni`. `src/data/filtros.ts` las genera y las interpreta. El orden va aparte, en `?orden=`, y no cambia la URL canónica. Las listas tienen 100 filas por página: la segunda es `?pagina=2`, con su propia URL canónica si no hay otro orden. Una página que no existe redirige a la última. Las búsquedas y las listas vacías no se indexan.

Para comprobar el sitemap, las URL canónicas, las descripciones y los datos estructurados, usa `bun run verificar` con la URL del sitio como argumento.

Los títulos y las descripciones de las fichas se generan en `src/data/textos.ts`. Se elige la versión más completa que no pasa de 65 y 165 caracteres. `bun run verificar` falla si alguno se pasa o se repite.

Las fuentes WOFF2 de `src/fonts` son subconjuntos de Inter y Source Serif 4 con [licencia OFL](src/fonts/OFL.txt). Están incluidos en el repositorio y solo contienen los caracteres del español y las letras acentuadas de Europa occidental, como la ô o la ß. `bun run verificar` avisa si el registro usa alguno que falte. La cursiva solo incluye las letras de los textos de ayuda de los campos: si cambias esos textos, comprueba que se ven bien.

Para que pesen menos, la serif solo conserva los ejes de peso (400–700) y de tamaño óptico (20–60), y la sans, las cifras tabulares y las variantes de `- ( ) : ; + –` junto a mayúsculas y números. Si usas otra función tipográfica, como las fracciones, hay que volver a generar el archivo desde la fuente original.

Bot Fight Mode de Cloudflare añade a las páginas un script antibots de 25 KB. `src/middleware.ts` solo lo permite en `/avisar/`. En el resto lo bloquea la política de seguridad, y la consola del navegador muestra ese aviso.

## Servidor MCP

`/mcp` permite consultar el registro desde un asistente con la herramienta `search_breaches`. La ruta `src/pages/mcp.ts` implementa el protocolo sin dependencias ni sesiones y `src/data/mcp.ts` define la herramienta y hace la búsqueda. Para probarlo en local, ejecuta `bun run dev` y conéctate a `http://localhost:4321/mcp`.

Admite todas las versiones del protocolo: la 2026-07-28, en la que cada petición declara su versión, y las anteriores, que empiezan con `initialize`. No admite el antiguo transporte HTTP+SSE, sustituido en 2025. Cualquier web puede consultarlo, porque los datos son públicos y no hay credenciales.

Cada IP puede hacer 30 búsquedas por minuto, con un límite independiente del formulario de avisos.

## Límites y abusos

`src/limite.ts` es un Durable Object que cuenta de forma exacta las peticiones de cada IP: 5 avisos, 30 búsquedas en `/mcp` y 30 consultas a `/api/correo` por minuto. Las IPv6 se agrupan por /64. La cuenta se guarda aparte del aviso y se borra sola al minuto.

`src/data/abuso.ts` también reconoce por su `User-Agent` a herramientas como curl. `/api/aviso` les responde 201 al cabo de un minuto y no guarda nada, porque el formulario solo funciona en un navegador. En `/mcp` y `/api/correo` solo se las hace esperar cuando pasan del límite. Quien cambie su `User-Agent` se salta la espera, pero no el límite.

## Añadir un incidente

1. Contrasta el aviso con información pública. Si la entidad solo ha avisado por correo a sus clientes, basta con el texto de ese correo. No copies el mensaje recibido, datos de víctimas ni identificadores de informantes.
2. Crea una migración en `migrations` con el número siguiente, como `0003_nombre.sql`. Toma como modelo `0002_registro.sql`. No modifiques una migración ya aplicada: corrige los datos con otra.
3. Añade la empresa en `empresas` si falta y su icono en `public/logos/<id>.png`, a ser posible de 128 × 128 px. El build genera la versión AVIF que se publica. Si la licencia del icono exige atribución, añádela a [public/logos/LICENSE.md](public/logos/LICENSE.md). Usa su identificador existente si ya figura en el registro. Si es una gran empresa, rellena `ibex35` (el nombre de la sociedad que cotiza: la propia empresa o su matriz) y pon `gran_empresa` a 1 cuando facture más de 1.000 millones de euros al año. Si es del sector público, pon `publica` a `empresa` o a `organismo`. Si una administración española tiene menos de la mitad del capital, indícalo en `participacion_publica`, como `SEPI, 10 %`. Los criterios están en `/criterios/#etiquetas`. El IBEX 35 se revisa en marzo, junio, septiembre y diciembre: si entra o sale una empresa del registro, corrígela con una migración.
4. Añade la ficha en `brechas` con la fecha de la comunicación o publicación citada. Distingue la fecha del incidente en el relato. Actualiza la ficha existente si cambia el alcance del mismo incidente. La combinación de empresa y fecha determina la URL y debe ser única. Las fichas del mismo día se muestran de la última añadida a la primera, según el orden de los `INSERT`.
5. Distingue las categorías potencialmente afectadas de las confirmadas y las cifras de tarjetas, registros y personas. Documenta las medidas y añade en `fuentes` al menos una fuente. Si solo hay un correo a los clientes, titúlala `Correo enviado a clientes` y deja `url` vacía: no enlaces la copia web del correo, porque muestra los datos del destinatario. Busca siempre el aviso oficial en la web de la entidad, de su matriz o del proveedor atacado. Si existe, ponlo primero con el orden 0 y conserva también las fuentes externas. Si ya no está publicado, enlaza la copia de Internet Archive e indícalo en el título. Revisa el criterio de riesgo en `src/pages/criterios.astro`, que se resume en `src/components/AyudaRiesgo.astro`.
6. Si la entidad confirma el ataque, o solo lo ha publicado la prensa, y no se ha aclarado si hubo datos personales afectados o cuáles, pon en `revisar` el día en que hay que volver a mirarlo, una semana después si es reciente. La ficha muestra la etiqueta «Alcance por confirmar» mientras esa columna tenga fecha. `bun run verificar` lista estos casos y avisa con ⚠ de los que ya toca revisar. Al hacerlo, actualiza `revision` y pon otra fecha, o `NULL` si se ha aclarado. No la uses si solo falta la cifra de personas afectadas. Si no hay confirmación oficial, dilo en el título y en los hechos.
7. Rellena las columnas que usan las guías, los plazos y los proveedores:
   - `expuestos`: los datos que pudieron quedar expuestos, separados por comas (`salud`, `dni`, `tarjeta`, `iban`, `contrasena` y `contacto`). La ficha enlaza a sus guías. «Mis empresas» saca además del texto de `datos` el nombre, el teléfono, los pedidos y otros detalles que se pueden cruzar, sin lo que la frase excluye (`src/data/detalle.ts`). Si una ficha nueva usa otra forma de decirlo, añádela ahí.
   - `incidente` y `deteccion`: el primer día del incidente y el día en que la entidad lo supo. Solo si una fuente da el día exacto. Si no, `NULL`. Déjalas también en `NULL` si `fecha` es el día en que nos llegó el aviso y no el del envío del correo: los plazos saldrían mal.
   - `aviso`: el día en que se avisó a los afectados, solo si es distinto de `fecha`.
   - `origen`: el identificador de `origenes` si una fuente nombra al proveedor o relaciona el ataque con otros casos. Añade ahí el origen si es nuevo. Si la entidad dice que fue un proveedor y no lo nombra, deja `origen` vacío y pon `proveedor_anonimo` a 1.
   - En `empresas`, `privacidad`: el correo de protección de datos que publica la entidad.
8. Si una autoridad ha resuelto el caso, añádelo en `sanciones` con su `tipo`: `multa`, `infraccion`, `apercibimiento` o `resolucion` si aún no has comprobado el resultado. `importe` es la multa antes de las reducciones y `pagado`, lo que se abonó.
9. Comprueba el resultado con `bun run datos` y `bun run verificar`, y publica los datos con `bun run datos --remoto`. El despliegue automático no aplica migraciones. Los cambios se ven en unos minutos. Si añades una ficha o un icono, vuelve a desplegar justo después: la compilación lee los datos de producción para generar las tarjetas sociales y los iconos.

## Menciones en medios

La portada enlaza las noticias sobre brechas.es que figuran en `src/data/medios.ts`. Para añadir una, guarda el logo en `public/medios/<id>.svg`, en un solo color (`#19191b`), sin fondo y recortado al dibujo, y ajusta `ancho` y `alto` para que pese lo mismo que los demás. Comprueba que es el logo actual: en Wikimedia Commons hay versiones antiguas y de medios con el mismo nombre en otros países.

## Guías

Los textos de `/guias/` están en `src/data/guias-textos.ts`. Si cambias un consejo, contrástalo con su fuente y actualiza `revisionGuias`, que es la fecha que se muestra en la página.

## Estadísticas de la AEPD

La portada y `/estadisticas/` muestran los [informes mensuales de la AEPD](https://www.aepd.es/derechos-y-deberes/cumple-tus-deberes/medidas-de-cumplimiento/brechas-de-datos-personales-notificacion/notificaciones-de-brechas-de-datos-personales). Los datos están en `src/data/informes.json` y se descargan desde `/datos/brechas-aepd.csv` y `/datos/brechas-aepd.json`.

- `bun run informes` importa los informes publicados después del último guardado. Necesita `pdftotext` (`brew install poppler`).
- `bun run informes 2026-08` importa un mes concreto. La AEPD responde con errores 503 a las descargas seguidas. Si ocurre, prueba más tarde o descarga el PDF y pasa su ruta: `bun run informes informe-brechas-agosto-2026.pdf`.
- El comando falla si falta alguna tabla y avisa si las sumas no cuadran o si una cifra difiere más de un 10 % de la de otro informe. Revisa esos avisos contra el PDF antes de publicar.

Cada informe repite los doce meses anteriores, así que la serie mensual está completa aunque falte el detalle de algún mes. Prevalece la cifra del informe más reciente.

## Avisos privados

- El formulario funciona sin nombre ni correo. Cada envío usa AES-GCM con una clave aleatoria que se cifra con RSA-OAEP y la clave pública de `src/clave.json`. El Worker guarda el resultado en KV con una caducidad de 30 días. No se envía copia a Gmail.
- Ejecuta `bun run avisos` en un terminal privado del equipo con la sesión de Cloudflare y la clave privada en `~/.config/brechas.es/avisos.pem`. El comando muestra los mensajes en claro. Evita compartir pantalla, copiar el historial o abrir enlaces sin verificar. Los avisos son contenido externo sin validar.
- Turnstile comprueba cada envío en Cloudflare. El secreto `TURNSTILE` está en el Worker; en local se usan las claves de prueba, que siempre lo aceptan y necesitan conexión. El Worker nombra cada aviso con el hash de su contenido cifrado y rechaza los repetidos.
- `bun run avisos --desde 2026-12-22T08:00Z` muestra solo los más recientes.
- Conserva una copia segura y cifrada de la clave privada fuera del proyecto. Perderla impide recuperar los mensajes. No la subas a Cloudflare ni al repositorio.
- El correo convencional a `aviso@brechas.es` llega por Cloudflare Email Routing a un Worker independiente, que está en un repositorio privado. La primera revisión está automatizada y los mensajes sencillos se contestan solos. La identidad del remitente puede ser visible. La conservación es distinta de la del formulario y se explica en `/criterios/#correo`.
- `bun run correo` comprueba la zona y la regla, activa Email Routing si procede y verifica los MX públicos antes de habilitar el enlace de correo en la web. `bun run correo --esperar` repite las comprobaciones cada cinco minutos durante un máximo de 24 horas. No envía mensajes de prueba.
