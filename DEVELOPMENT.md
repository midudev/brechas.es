# Desarrollo de brechas.es

La web está hecha con Astro y se ejecuta en un Worker de Cloudflare. Las fichas se leen de una base de datos D1. El formulario cifra el texto en el navegador y lo entrega al Worker.

## Puesta en marcha

Con Bun 1.5.0 y Node 26 (`cf` no funciona sobre Bun, y los scripts y Astro se ejecutan con Node), instala con `bun install`, crea la base de datos local con `bun run datos` y arranca con `bun run dev`. El desarrollo local usa almacenamiento simulado de Cloudflare. Antes de publicar, ejecuta `bun run check` y `bun run verificar`.

Formatea el código con `bun fmt` y revísalo con `bun lint`. El formato se configura en `bunfig.toml` y `bun lint` usa sus reglas por defecto. Bun no formatea ni analiza los archivos `.astro`: sus tipos se comprueban con `bun run check`.

Los `overrides` de `package.json` mantienen corregidas las dependencias de selectores y DOM de SVGO. Cuando Astro incorpore una versión de SVGO que ya las incluya, retira esos ajustes y comprueba `bun audit`, la compilación y la prueba de selectores SVG de `e2e/seguridad.test.ts`.

Compila con `bun run build` y ejecuta las pruebas con `bun run e2e`. Se abre una sola vista previa de Astro con la base de datos local y se cierra al terminar. Cada archivo mantiene su propio DOM y sus propios módulos gracias a `bun test --isolate` y happy-dom. Para probar un archivo también puedes usar `bun test e2e/registro.test.ts`.

Las pruebas abren las páginas con el HTML y los scripts compilados. Comprueban las cabeceras, las API, la búsqueda y los filtros del registro, el buscador de la portada, «Mis empresas», los botones de las fichas y el envío cifrado de avisos. No corren en Workers Builds porque allí no hay base de datos local.

Las migraciones de D1 no se publican en GitHub. Si tienes tu copia de la carpeta `migrations`, `bun run datos` la aplica en local. Guarda una copia de seguridad, porque Git no la conserva. Sin ella, `bun run verificar` y la compilación leen el registro de la base de datos de producción si `config.local.json` o Workers Builds dan acceso a la cuenta de Cloudflare.

Sin migraciones ni cuenta, todo funciona con la muestra de `muestra/`: unas 30 fichas reales elegidas para que aparezcan todos los riesgos, datos expuestos, etiquetas, sanciones y proveedores. `bun run datos` la carga en la base de datos local y `bun run verificar`, `bun run check`, `bun run build` y `bun run dev` la usan sin credenciales. Para comprobar las páginas, ejecuta `bun run build`, `bun run preview` y `bun run verificar http://localhost:4321`. El registro completo no se publica: la muestra es solo para desarrollar.

Quien tiene las migraciones regenera la muestra con `bun run muestra` cuando cambia el esquema, y la prueba con `REGISTRO=muestra bun run verificar` y `REGISTRO=muestra bun run build`. Cada versión lleva el número de la última migración para que `bun run datos` sustituya la anterior. No la edites a mano.

Con las migraciones o la muestra, el desarrollo local no requiere credenciales. Para gestionar la instancia de producción, guarda en `config.local.json` los identificadores de Cloudflare de la cuenta (`accountId`), de la base de datos D1 (`baseDatos`), del espacio KV (`namespace`), de la zona (`zona`) y de la regla de reenvío (`regla`). Este archivo está excluido de Git. Si despliegas una instancia independiente, usa tu propio dominio y genera tu propio par de claves antes de recibir avisos. La clave pública incluida corresponde a brechas.es.

Para generar y desplegar una misma compilación usa `bunx cf build`, `bunx cf deploy --prebuilt --dry-run` y finalmente `bunx cf deploy --prebuilt`. Comprueba las páginas con `bun run verificar https://brechas.es`.

El dominio principal es `https://brechas.es`. Cloudflare fuerza HTTPS y una regla de redirección permanente (308) envía `www` al dominio principal conservando la ruta y los parámetros. El registro DNS de `www` debe estar bajo el proxy de Cloudflare. Las URL de versiones y de `workers.dev` quedan desactivadas por defecto. Solo durante la activación inicial del dominio se puede mantener el acceso provisional con `workersDevTemporal` en `config.local.json`.

## Castellano y catalán

La URL fija el idioma de la página. El castellano conserva sus rutas y el catalán empieza por `/ca/`. El selector de la cabecera permite cambiar de idioma en la misma ficha, guía o lista. Mantiene los filtros, el orden, la consulta y el fragmento de la URL. No usa cookies ni redirecciones por la configuración del navegador.

- `src/data/idioma.ts` relaciona las rutas, los niveles de riesgo y los sectores de ambos idiomas. Mantén estables los identificadores de entidades y fichas. Para añadir un sector, traduce también su nombre y comprueba su filtro.
- `src/data/categorias.ts` reúne los tipos de datos expuestos: su nombre y su clave en cada idioma y el valor de `dataType` en MCP. Lo usan el buscador, las URL, el sitemap, las tarjetas y «Mis empresas». Las letras de cada ficha las calcula `detallar` (`src/data/detalle.ts`).
- La integración de `astro.config.mjs` reutiliza cada plantilla de página. Usa `idioma(Astro.url)`, `t(castellano, catalán)` y `enlace('/guias/')` para los textos y enlaces internos. Las páginas estáticas con parámetros eligen el registro con `esCa(routePattern)` en `getStaticPaths`. El Worker usa `leerIndice(ca)`. La búsqueda carga solo el índice del idioma de la página.
- `Layout.astro` añade la URL canónica y los enlaces recíprocos de idioma. El sitemap contiene las dos versiones. Comprueba los enlaces, las imágenes sociales y el RSS con `bun run verificar http://localhost:4321` sobre una vista previa.
- Las fichas comparten fechas, importes, identificadores, enlaces y tipos de datos expuestos. El buscador, las listas y las guías presentan los textos de cada idioma. Los nombres de las entidades, las descargas originales de la AEPD y los contratos de las API y de MCP se conservan.

### Traducir fichas nuevas o corregidas

La tabla privada `traducciones` guarda cada texto una vez y usa el original completo como clave. Una corrección en castellano vuelve a pedir la traducción solo de ese texto. Se traducen resúmenes, titulares, hechos, datos, respuestas, consejos, títulos de las fuentes y explicaciones sobre proveedores, sanciones y certificados.

1. Tras añadir las migraciones de contenido, ejecuta `bun run catala` en la copia que tiene `migrations/`. Trabaja en local y genera `migrations/pendientes-ca.json` solo si hay textos nuevos. Conserva los borradores que sigan pendientes.
2. Rellena el campo `ca` de cada entrada. Respeta las cifras, los contactos, las atribuciones y el grado de certeza. Para corregir solo una traducción, prepara ese mismo archivo con una lista de objetos `{ "es": "original exacto", "ca": "traducción corregida" }`.
3. Ejecuta `bun run catala --importar` y revisa la migración SQL que se crea. El comando comprueba los literales, los duplicados y la cobertura antes de escribir. `bun run verificar` y `bun run datos` también detectan textos sin traducir. Guarda con las demás migraciones la copia privada del SQL generado.

La primera publicación con catalán requiere aplicar el esquema y los textos a D1 con `bun run datos --remoto` antes de que Workers Builds lea el registro. Esta orden también actualiza el índice bilingüe en KV. Para trabajar en local basta `bun run datos`. El repositorio público solo contiene las traducciones usadas en `muestra/`.

## Informe anual de 2026

Cada compilación genera `/2026/` y `/ca/2026/`, sus tarjetas sociales y las láminas verticales en `resumen.png`. El informe toma las fichas del registro público por fecha de aviso o publicación. Cada ficha aporta un trazo a la huella, incluso cuando varias corresponden al mismo incidente. Las medianas de tiempo desde la detección y desde el incidente usan solo los casos con fechas exactas para cada cálculo.

Los recuentos se calculan en `src/data/anuario.ts`. El caso de Yotpo es una selección editorial con enlaces a las fichas del año. Para revisar el informe, prueba el cambio de idioma en `/2026/#cap-6` y ejecuta `bun test e2e/anuario.test.ts` tras compilar.

## Rendimiento e indexación

La portada, las listas, el formulario y los errores 404 se generan en el Worker. El resto de páginas, como las fichas, el RSS y el sitemap, son estáticas y solo cambian al desplegar. El CSS se carga desde el propio sitio. La compilación calcula los hashes de los scripts de tema y transiciones. Las páginas estáticas solo autorizan el tema en `_headers`. El Worker autoriza además las transiciones en la portada y los listados. Los fragmentos de `X-Parcial` bloquean todos los scripts.

`src/data/almacen.ts` guarda el registro entero en memoria y en la caché de Cloudflare, en dos copias por versión: el índice para las listas y los textos largos para las fichas y el MCP. Si no están ahí, las lee de KV, donde las publica `bun run datos --remoto`, y solo si faltan consulta D1. Las páginas y las búsquedas filtran esas copias con las funciones de `src/data/consultas.ts`, sin más consultas. La versión es la última migración aplicada: cada cinco minutos se comprueba en segundo plano en KV o, si no está, leyendo una fila de D1 (quince como máximo si no hay visitas). Las copias de la caché duran una semana y las de KV no caducan. Un despliegue no las renueva, así que un cambio hecho en D1 sin una migración no se ve mientras KV tenga la copia de esa versión. Si cambias la estructura de las copias, sube `formato` y cambia sus claves de KV (`datos-i3:` y `datos-d:`) en ese archivo y en `scripts/datos.mjs`.

El HTML se guarda por versión de los datos y por despliegue: la portada, un día, y el resto, una semana.

Al usar el buscador se descargan en paralelo el motor y el índice estático. El filtrado se hace en el navegador. Si faltan los archivos o se abre directamente una URL de búsqueda, responde el Worker. El navegador, `Listado.astro` y las respuestas con `X-Parcial` comparten las filas de `src/data/filas.ts`. Se reutilizan por objeto del registro hasta que cambia el índice. Los textos y atributos variables deben pasar por `esc` antes de incluirlos en el HTML. Las búsquedas sin resultados usan `src/data/sin-resultados.ts`.

La compilación usa una única lectura del registro para las páginas, el índice, las tarjetas y el mosaico de logos. Si cambias el tamaño o la codificación del mosaico, actualiza su firma en `scripts/tarjetas.mjs`.

Los canales `/rss.xml` y `/ca/rss.xml` incluyen las últimas 50 fichas añadidas, de la más nueva a la más antigua (`src/data/altas.ts`). Revisar una ficha no la cambia de sitio ni de día. Como es estático, una brecha nueva llega a los lectores cuando se despliega.

Si el RSS o el sitemap no han cambiado, Cloudflare responde 304. Las páginas no lo aprovechan en producción, porque Bot Fight Mode modifica su HTML y Cloudflare les quita la cabecera `ETag`. El Worker distingue ruta, filtros y orden al revalidar cada listado. Las búsquedas y el formulario llevan `private, no-store`. El texto buscado puede seguir en la URL y el historial del navegador.

En Chrome de escritorio, `public/precarga.json` prepara la página siguiente al pulsar un enlace. Excluye las búsquedas, los cambios de vista y orden, los datos, el formulario y «Mis empresas». Estas dos últimas páginas usan `Cross-Origin-Opener-Policy: same-origin` para aislar el borrador y la lista personal de otras webs. En el móvil se omite la precarga porque cada toque para desplazarse pediría una ficha. Speed Brain está desactivado en Cloudflare porque responde 503 a todas las precargas de las páginas de un Worker.

Cada combinación de filtros tiene su propia URL, como `/brechas/2026/riesgo-alto/reiteradas/` o `/empresas/2025/?q=dni`. `src/data/filtros.ts` las genera y las interpreta. El orden va aparte, en `?orden=` (`antiguas`, `mayor-riesgo` o `menor-riesgo`), y no cambia la URL canónica. Las búsquedas y las listas vacías no se indexan.

Para comprobar el sitemap, las URL canónicas, las descripciones y los datos estructurados, usa `bun run verificar` con la URL del sitio como argumento.

Los filtros son un formulario y los buscadores no lo envían. `src/components/Explorar.astro` enlaza desde la portada y las listas las de cada año, riesgo, sector y tipo de dato expuesto, y resume la lista con `resumirLista` (`src/data/filtros.ts`), que también usa el buscador del navegador. Las fichas enlazan las brechas de su sector más cercanas en el tiempo.

Los títulos y las descripciones de las fichas se generan en `src/data/textos.ts`. Se elige la versión más completa que no pasa de 60 y 155 caracteres (`limites`). Si una entidad nueva lleva artículo en una frase («del Ayuntamiento de…»), comprueba que `de()` reconoce la primera palabra de su nombre. `bun run verificar` falla si alguno se pasa o se repite.

Las fuentes WOFF2 de `src/fonts` son subconjuntos de Inter y Source Serif 4 con [licencia OFL](src/fonts/OFL.txt). Están en el repositorio e incluyen los caracteres del castellano y el catalán, como la ç y el punto medio de «l·l», y otras letras de Europa occidental, como la ô o la ß. `bun run verificar` avisa si el registro usa alguno que falte.

Para que pesen menos, solo conservan el eje de peso (400–600 en la serif y 400–700 en la sans) y, en la sans, las cifras tabulares. Si usas otra función tipográfica, como las fracciones, hay que volver a generar el archivo desde la fuente original.

Los colores están en `:root` de `src/styles/global.css`, con `light-dark(claro, oscuro)`. Usa esas variables en lugar de colores sueltos y mira cada cambio en los dos temas. El tema lo elige el script de `src/data/tema.ts`, que va dentro del HTML: su hash se añade a la política de seguridad en la compilación.

Bot Fight Mode de Cloudflare añade a las páginas un script antibots de 25 KB. `src/middleware.ts` solo lo permite en `/avisar/` y `/ca/avisar/`. El formulario catalán utiliza el widget de Turnstile en castellano porque el proveedor no ofrece catalán. En el resto lo bloquea la política de seguridad, y la consola del navegador muestra ese aviso.

## Aplicación instalable

Los manifiestos `public/site.webmanifest` y `public/ca/site.webmanifest` comparten identificador. Cada uno define el idioma, la página de inicio, los accesos directos y las capturas de `public/capturas/` que Chrome enseña al instalar la aplicación. Si los cambias, sube el `?v=` del enlace en `Layout.astro`.

`src/pwa.ts` muestra «Instalar la app» en el menú cuando el navegador lo permite. En iOS explica cómo añadirla a la pantalla de inicio, porque allí la web no puede abrir el diálogo.

El service worker (`src/data/sw.ts`) solo guarda `/sin-conexion/`, `/ca/sense-connexio/`, su CSS y sus fuentes. No guarda fichas: podrían quedar anticuadas y revelar qué se ha visitado. Se registra en la compilación, no con `bun run dev`. Si después de usar `bun run preview` ves esa página en otro proyecto del mismo puerto, bórralo en las herramientas del navegador.

## Servidor MCP

`/mcp` permite consultar el registro desde un asistente con la herramienta `search_breaches`. La ruta `src/pages/mcp.ts` implementa el protocolo sin dependencias ni sesiones y `src/data/mcp.ts` define la herramienta y hace la búsqueda. Para probarlo en local, ejecuta `bun run dev` y conéctate a `http://localhost:4321/mcp`.

Admite todas las versiones del protocolo: la 2026-07-28, en la que cada petición declara su versión, y las anteriores, que empiezan con `initialize`. No admite el antiguo transporte HTTP+SSE, sustituido en 2025. En producción admite orígenes HTTP y HTTPS. En local, el navegador debe usar el mismo origen. Los clientes nativos pueden omitir `Origin`. Las peticiones POST deben enviar `application/json` en UTF-8 y como máximo 65.536 bytes.

`/conectar/` explica cómo añadirlo a cada asistente. Es una página estática, así que visitarla no ejecuta el Worker. Quien abre `/mcp` en el navegador llega a ella. Los nombres de los botones de Claude y ChatGPT cambian a menudo: revísalos con las páginas de ayuda que enlaza.

Sirve para consultar, no para copiar el registro. Las búsquedas amplias devuelven como mucho diez resúmenes con su enlace y el total de resultados, sin pasar página. El texto completo y las fuentes solo salen si `company` encaja con tres entidades o menos, o si es el nombre exacto de una.

## Límites y abusos

`src/limite.ts` es un Durable Object que cuenta de forma exacta las peticiones de cada IP: 5 avisos y 30 consultas a `/api/correo` por minuto, y 100 búsquedas en `/mcp` al día. La cuenta se guarda aparte del aviso y se borra sola cuando pasa ese tiempo sin actividad. Las IPv6 se agrupan por /64.

Antes de esa cuenta, `/mcp` pasa por el límite aproximado de Cloudflare (`BUSQUEDAS` en `cloudflare.config.ts`), de 120 búsquedas por minuto. No escribe nada, así que las ráfagas se frenan sin llamar al Durable Object.

El cupo diario no se aplica a los servidores de Claude y ChatGPT, porque mucha gente comparte sus IP. `src/data/asistentes.ts` los reconoce por los rangos que publican Anthropic, que son fijos, y OpenAI, que se descargan cuando hacen falta y se guardan un día. Si falla la renovación, se aplica el límite diario hasta obtener una lista válida y se reintenta al cabo de un minuto.

`src/data/abuso.ts` también reconoce por su `User-Agent` a herramientas como curl. `/api/aviso` les responde 201 al cabo de un minuto y no guarda nada, porque el formulario solo funciona en un navegador. En `/mcp` y `/api/correo` solo se las hace esperar cuando pasan del límite. Quien cambie su `User-Agent` se salta la espera, pero no el límite.

## Añadir un incidente

1. Contrasta el aviso con información pública. Si la entidad solo ha avisado por correo a sus clientes, basta con el texto de ese correo. No copies el mensaje recibido, datos de víctimas ni identificadores de informantes.
2. Crea una migración en `migrations` con el número siguiente, como `0003_nombre.sql`. Toma como modelo `0002_registro.sql`. No modifiques una migración ya aplicada: corrige los datos con otra.
3. Añade la empresa en `empresas` si falta y su icono en `public/logos/<id>.png`, a ser posible de 128 × 128 px. El build genera la versión AVIF que se publica. Si la licencia del icono exige atribución, añádela a [public/logos/LICENSE.md](public/logos/LICENSE.md). Usa su identificador existente si ya figura en el registro. Si es una gran empresa, rellena `ibex35` (el nombre de la sociedad que cotiza: la propia empresa o su matriz) y pon `gran_empresa` a 1 cuando facture más de 1.000 millones de euros al año. Si es del sector público, pon `publica` a `empresa` o a `organismo`. Si una administración española tiene menos de la mitad del capital, indícalo en `participacion_publica`, como `SEPI, 10 %`. Los criterios están en `/criterios/#etiquetas`. El IBEX 35 se revisa en marzo, junio, septiembre y diciembre: si entra o sale una empresa del registro, corrígela con una migración.
4. Añade la ficha en `brechas` con la fecha de la comunicación o publicación citada. Distingue la fecha del incidente en el relato. Actualiza la ficha existente si cambia el alcance del mismo incidente. La combinación de empresa y fecha determina la URL y debe ser única. Las fichas del mismo día se muestran de la última añadida a la primera, según el orden de los `INSERT`.
5. Distingue las categorías potencialmente afectadas de las confirmadas y las cifras de tarjetas, registros y personas. Documenta las medidas y añade en `fuentes` al menos una fuente. Si solo hay un correo a los clientes, titúlala `Correo enviado a clientes` y deja `url` vacía: no enlaces la copia web del correo, porque muestra los datos del destinatario. Busca siempre el aviso oficial en la web de la entidad, de su matriz o del proveedor atacado. Si existe, ponlo primero con el orden 0 y conserva también las fuentes externas. Si ya no está publicado, enlaza la copia de Internet Archive e indícalo en el título. Revisa el criterio de riesgo en `src/pages/criterios.astro`, que se resume en `src/components/AyudaRiesgo.astro`.
6. Si la entidad confirma el ataque, o solo lo ha publicado la prensa, y no se ha aclarado si hubo datos personales afectados o cuáles, pon en `revisar` el día en que hay que volver a mirarlo, una semana después si es reciente. La ficha muestra la etiqueta «Alcance por confirmar» mientras esa columna tenga fecha. `bun run verificar` lista estos casos y avisa con ⚠ de los que ya toca revisar. Al hacerlo, actualiza `revision` y pon otra fecha, o `NULL` si se ha aclarado. No la uses si solo falta la cifra de personas afectadas. Si no hay confirmación oficial, dilo en el título y en los hechos.
7. Rellena las columnas que usan las guías, los plazos y los proveedores:
   - `expuestos`: los datos que pudieron quedar expuestos, separados por comas (`salud`, `dni`, `tarjeta`, `iban`, `contrasena` y `contacto`). La ficha enlaza a sus guías. «Mis empresas» saca además del texto de `datos` el nombre, el teléfono, los pedidos y otros detalles que se pueden cruzar, sin lo que la frase excluye (`src/data/detalle.ts`). Si una ficha nueva usa otra forma de decirlo, añádela ahí. La ficha dibuja esos mismos datos con `src/components/Expuestos.astro`, junto a los delicados que la entidad descarta. Si el alcance no está claro, empieza `datos` por «No hay datos afectados confirmados» o «Sin confirmar»: esa frase es el título del aviso.
   - `incidente` y `deteccion`: el primer día del incidente y el día en que la entidad lo supo. Solo si una fuente da el día exacto. Si no, `NULL`. Déjalas también en `NULL` si `fecha` es el día en que nos llegó el aviso y no el del envío del correo: los plazos saldrían mal.
   - `aviso`: el día en que se avisó a los afectados, solo si es distinto de `fecha`.
   - `origen`: el identificador de `origenes` si una fuente nombra al proveedor o relaciona el ataque con otros casos. Añade ahí el origen si es nuevo. Si la entidad dice que fue un proveedor y no lo nombra, deja `origen` vacío y pon `proveedor_anonimo` a 1.
   - En `empresas`, `privacidad`: el correo de protección de datos que publica la entidad.
8. Si una autoridad ha resuelto el caso, añádelo en `sanciones` con su `tipo`: `multa`, `infraccion`, `apercibimiento` o `resolucion` si aún no has comprobado el resultado. `importe` es la multa antes de las reducciones y `pagado`, lo que se abonó.
9. Si la entidad, una filial o el proveedor atacado tenía un certificado del ENS o de la ISO 27001 cuando ocurrió el incidente, añádelo en `certificaciones`. Hace falta una fuente con una fecha anterior al incidente: no vale una alegación sin fechas, ni «basado en la ISO 27001», ni una declaración de aplicabilidad. Compara con el día del incidente, no con el de la ficha, salvo que no se sepa cuándo ocurrió. Busca por razón social en el [registro del ENS](https://ens.ccn.cni.es/registro-de-certificados-ens/), que solo muestra los certificados en vigor: la concesión cambia al renovar y la certificación inicial está en el PDF. Pon en `desde` la más antigua que conste y en `momento`, el día o el mes del incidente (`hito` dice si es el del ataque, el de la detección o el de la publicación). Resume el alcance en `cubre` y di en `incluia` si se sabe que incluía lo atacado, con el motivo en `nota`: si no consta, el certificado se añade igual. La ficha lo dibuja con `src/components/Certificado.astro`. No copies el registro entero: su aviso legal lo prohíbe sin permiso del CCN. El criterio está en `/criterios/#certificados`.
10. [Traduce los textos nuevos al catalán](#traducir-fichas-nuevas-o-corregidas) con `bun run catala` y `bun run catala --importar`.
11. Comprueba el resultado con `bun run datos` y `bun run verificar`, y publica los datos con `bun run datos --remoto`. El despliegue automático no aplica migraciones. Los cambios se ven en unos minutos. Si añades una ficha o un icono, vuelve a desplegar justo después: la compilación lee los datos de producción para generar las tarjetas sociales y los iconos.

## Menciones en medios

La portada enlaza las noticias sobre brechas.es que figuran en `src/data/medios.ts`. Para añadir una, guarda el logo en `public/medios/<id>.svg`, en un solo color (`#19191b`), sin fondo y recortado al dibujo, añade el titular en `titular` y `titularCa` y ajusta `ancho` y `alto` para que pese lo mismo que los demás. Comprueba que es el logo actual: en Wikimedia Commons hay versiones antiguas y de medios con el mismo nombre en otros países.

## Guías

Los textos de `/guias/` y `/ca/guies/` están en `src/data/guias-textos.ts` y `src/data/guias-ca.ts`. Si cambias un consejo, contrástalo con su fuente, corrígelo en ambos idiomas y actualiza `revisionGuias`, que es la fecha que se muestra en la página.

## Estadísticas de la AEPD

La portada y `/estadisticas/` muestran los [informes mensuales de la AEPD](https://www.aepd.es/derechos-y-deberes/cumple-tus-deberes/medidas-de-cumplimiento/brechas-de-datos-personales-notificacion/notificaciones-de-brechas-de-datos-personales). Los datos están en `src/data/informes.json` y se descargan desde `/datos/brechas-aepd.csv` y `/datos/brechas-aepd.json`.

- `bun run informes` importa los informes publicados después del último guardado. Necesita `pdftotext` (`brew install poppler`).
- `bun run informes 2026-08` importa un mes concreto. La AEPD responde con errores 503 a las descargas seguidas. Si ocurre, prueba más tarde o descarga el PDF y pasa su ruta: `bun run informes informe-brechas-agosto-2026.pdf`.
- El comando falla si falta alguna tabla y avisa si las sumas no cuadran o si una cifra difiere más de un 10 % de la de otro informe. Revisa esos avisos contra el PDF antes de publicar.

Traduce las categorías nuevas en `src/data/aepd-ca.ts`. Cada informe repite los doce meses anteriores, así que la serie mensual está completa aunque falte el detalle de algún mes. Prevalece la cifra del informe más reciente.

## Fallos de seguridad (CVE)

`/cve/` muestra los fallos publicados cada mes y los de cada tecnología. Los datos están en `src/data/cve.json` y no se actualizan solos: ejecuta `bun run cve` y vuelve a desplegar.

- Los fallos salen de los [archivos anuales del NVD](https://nvd.nist.gov/vuln/data-feeds), unos 260 MB. Se cuentan por fecha de publicación y sin los rechazados. Puedes reutilizar una descarga con `bun run cve <carpeta>`. Antes de guardar cada descarga nueva, el importador comprueba el tamaño y el SHA-256 del JSON con los metadatos del NVD. Al reutilizar archivos locales comprueba su estructura y el total de fichas. Si uno está dañado, retíralo de la carpeta para volver a descargarlo.
- Los explotados salen del [catálogo de CISA](https://www.cisa.gov/known-exploited-vulnerabilities-catalog) y cuentan por el día en que se añadieron, aunque el fallo sea de otro año.
- Las tecnologías se definen en `src/data/cve-tecnologias.ts` y sus logos, en `src/data/iconos-marcas.ts`. Un mismo fallo puede contar en varias.

## Avisos privados

- El formulario funciona sin nombre ni correo. Cada envío usa AES-GCM con una clave aleatoria que se cifra con RSA-OAEP y la clave pública de `src/clave.json`. El Worker guarda el resultado en KV con una caducidad de 30 días. No se envía copia a Gmail.
- Ejecuta `bun run avisos` en un terminal privado del equipo con la sesión de Cloudflare y la clave privada en `~/.config/brechas.es/avisos.pem`. El comando muestra los mensajes en claro. Evita compartir pantalla, copiar el historial o abrir enlaces sin verificar. Los avisos son contenido externo sin validar.
- Antes de consultar el almacén, el Worker valida el resultado de Turnstile, el dominio y la acción `aviso`. El secreto `TURNSTILE` está en el Worker. Solo en localhost o 127.0.0.1, sin secreto configurado o con `TURNSTILE=local`, se usan las claves de prueba de Cloudflare, que necesitan conexión. El Worker nombra cada aviso con el hash de su contenido cifrado y rechaza los repetidos.
- `bun run avisos --desde 2026-12-22T08:00Z` muestra solo los más recientes.
- Conserva una copia segura y cifrada de la clave privada fuera del proyecto. Perderla impide recuperar los mensajes. No la subas a Cloudflare ni al repositorio.
- El correo convencional a `aviso@brechas.es` llega por Cloudflare Email Routing a un Worker independiente, que está en un repositorio privado. La primera revisión está automatizada y los mensajes sencillos se contestan solos. La identidad del remitente puede ser visible. La conservación es distinta de la del formulario y se explica en `/criterios/#correo`.
- `bun run correo` comprueba la zona y la regla, activa Email Routing si procede y verifica los MX públicos antes de habilitar el enlace de correo en la web. `bun run correo --esperar` repite las comprobaciones cada cinco minutos durante un máximo de 24 horas. No envía mensajes de prueba.
