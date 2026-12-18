# Propuesta editorial del issue #26

**Revisión:** 18 de diciembre de 2026. **Estado:** propuesta para revisión humana, no publicada en el registro.

[Issue #26](https://github.com/midudev/brechas.es/issues/26) · [Comentario adicional](https://github.com/midudev/brechas.es/issues/26#issuecomment-7840584465) · [Registro público](https://brechas.es/datos/registro.json) · [Criterios editoriales](https://github.com/midudev/brechas.es/blob/main/src/pages/criterios.astro).

## Resultado

28 candidatos revisados: 26 fichas propuestas (12 sin etiqueta de alcance pendiente y 14 con revisión propuesta) y 2 descartes. Cangas y L'Oréal requieren comprobaciones adicionales. El índice público consultado contiene 407 incidentes de 360 entidades.

Las migraciones D1 son privadas según [DEVELOPMENT.md](../../DEVELOPMENT.md). El JSON adjunto contiene propuestas de fichas, no un registro operativo. No se deben importar automáticamente; preparar las filas en una nueva migración local cuando se aprueben. Antes de incorporarlas, contrastar con el registro actualizado y preparar los iconos de las nuevas entidades en `public/logos/` (128 × 128 px, con fuentes/licencias cuando proceda). No se cambia el código ni se aplica D1.

## Decisiones editoriales

- La clave del registro es empresa + fecha de notificación/publicación. Reutilizar UMA y Junta, y agrupar Reus y Eurail. Canvas es una misma causa con otra comunidad afectada; no sumar cifras de proveedor.

- Los identificadores y sectores nuevos son propuestas, no valores canónicos; confirmar con el catálogo de empresas antes de cargar. No se asigna IBEX ni participación pública sin constancia; la ausencia de otras etiquetas de facturación no prueba que una empresa esté por debajo del umbral.

- En casos pendientes, los niveles son provisionales. Medio para alcance desconocido sin indicio suficiente es una decisión conservadora; el texto editorial lo contempla expresamente si se excluyen credenciales y operaciones, y algunos avisos no llegan a excluirlas. En esos casos no asumir esa exclusión; validar esta extensión editorial o aplazar la publicación. Muy alto provisional para Vitaldent y Eurail se apoya en posible salud, no confirma que se extrajera. Alto provisional en Add4u/ATIB por posible suplantación; revisar.

- Fecha de revisión propuesta común 25-12-2026 para organizar comprobación; editar según novedad. No marcar pendiente si solo falta una cifra. Las fuentes permiten diferenciar acceso, publicación, disponibilidad y extracción. No hay cifras españolas para las estadísticas globales.

- El comunicado de L'Oréal se consultó en contenido indexado, no se cargó su original ni la copia archivada; verificar un enlace accesible antes de publicar. Heise no se pudo abrir, se sustituyó por HIBP y comunicado de Lookiero. El original de Parques Reunidos no se pudo abrir y se utilizó prensa que cita comunicación de la compañía.

- Cangas es caso límite: se propone en revisión por afectación al sistema de nóminas; si el criterio requiere prueba de datos indisponibles, dejar en observación. ASAC sí tiene resolución que confirma indisponibilidad de datos.

- Normalización para esta propuesta: resumen breve para las listas y SEO, síntesis editorial conservada aparte, sectores alineados con los 18 existentes en el índice público. Reconfirmada la instantánea pública el 18 de diciembre: 407 incidentes, 360 entidades, ninguna colisión exacta de empresa + fecha entre las propuestas y el registro. Las fichas y los descartes son una propuesta de datos, no migraciones ni cambios en D1.

## Índice de fichas

| Entidad | Fecha | Riesgo estimado | Alcance por confirmar |
|---|---|---|---|
| MGS Seguros | 2026-03-09 | Alto | No |
| Lookiero | 2024-08-30 | Medio | No |
| Senado | 2025-05-21 | Medio | No |
| Parques Reunidos | 2023-03-06 | Medio (provisional) | Sí |
| Ayuntamiento de Beniparrell | 2025-04-29 | Muy alto | No |
| Reus Mobilitat i Serveis y Reus Transport | 2023-12-14 | Alto (provisional) | Sí |
| Marlex | 2025-11-28 | Medio (provisional) | Sí |
| Universidad de Málaga | 2026-07-22 | Muy alto | No |
| Universidad de Cádiz | 2026-01-13 | Alto | No |
| Diputación de Cádiz | 2026-11-23 | Muy alto | No |
| Junta de Andalucía | 2026-11-23 | Muy alto | No |
| Universidad Europea | 2026-05-06 | Medio | No |
| Eurail (Interrail y DiscoverEU) | 2026-01-13 | Muy alto (provisional) | Sí |
| Agència Tributària de les Illes Balears (ATIB) | 2026-12-16 | Alto (provisional) | Sí |
| Vitaldent | 2024-07-20 | Muy alto (provisional) | Sí |
| Add4u | 2026-07-15 | Alto (provisional) | Sí |
| Ayuntamiento de Arganda del Rey | 2023-08-09 | Alto (provisional) | Sí |
| Ayuntamiento de Níjar | 2025-05-28 | Medio (provisional) | Sí |
| Catastro de Navarra | 2024-04-09 | Medio (provisional) | Sí |
| Ayuntamiento de Sant Antoni de Portmany | 2024-02-01 | Medio (provisional) | Sí |
| Ajuntament de Cubelles | 2023-04-26 | Medio (provisional) | Sí |
| ASAC Comunicaciones | 2021-05-10 | Medio | No |
| Ayuntamiento de Cangas | 2023-06-01 | Medio (provisional) | Sí |
| Globalcaja | 2023-06-02 | Medio (provisional) | Sí |
| IDC Games | 2021-11-17 | Alto | No |
| L'Oréal | 2023-10-03 | Alto | No |

## Fichas propuestas

### MGS Seguros - 2026-03-09

**Acceso y extracción de datos de clientes y accionistas**

MGS confirmó la extracción de datos personales, incluidos NIF e IBAN, después de que terceros obtuvieran credenciales de un colaborador.

- **Resumen breve:** NIF, contacto e IBAN
- **Datos:** Nombre, apellidos, NIF, datos de contacto e IBAN.
- **Hechos:** La aseguradora comunicó el 9 de marzo de 2026 que se había producido un acceso ilegítimo y una extracción de datos. El comunicado no cifra los afectados. Excluye contraseñas de acceso de clientes y datos de salud.
- **Respuesta:** Bloqueó los accesos, reforzó controles y notificó a AEPD, DGSFP y fuerzas de seguridad. No había detectado un uso indebido.
- **Consejo:** Desconfía de solicitudes de pago, cambios de cuenta y supuestas llamadas de MGS. Revisa movimientos bancarios y verifica comunicaciones por canales oficiales.
- **Riesgo:** Alto. **Revisar:** No requiere etiqueta de alcance por confirmar.
- **Entidad propuesta:** `mgs` · Seguros.
- **Control editorial:** Confirmada la extracción; no atribuir a los 441.000 clientes el alcance. Fecha del PDF: 9 de marzo.
- **Fuentes:** [Comunicado de MGS](https://www.mgs.es/wps/documents/10158/132829742/Comunicado+seguridad.pdf/43d1a503-308d-c0c9-a216-e5b6d4c3c73c)

### Lookiero - 2024-08-30

**Exposición de datos de contacto de clientes de Lookiero**

HIBP incorporó cerca de cinco millones de direcciones de correo únicas asociadas a un incidente de Lookiero. La empresa delimitó los datos potencialmente afectados y excluyó los financieros y de acceso.

- **Resumen breve:** Contacto y dirección
- **Datos:** Correo electrónico, nombre, dirección postal y teléfono (según cada registro; categorías potenciales comunicadas por la empresa).
- **Hechos:** HIBP sitúa el incidente en marzo de 2024 y su publicación el 30 de agosto. La empresa informó de acceso no autorizado y de las categorías potencialmente afectadas. No hay cifra española verificable.
- **Respuesta:** La empresa comunicó la incidencia a la autoridad y reforzó medidas; excluyó datos de pago y credenciales.
- **Consejo:** Desconfía de mensajes personalizados sobre pedidos, entregas o pagos; no introduzcas credenciales desde enlaces recibidos.
- **Riesgo:** Medio. **Revisar:** No requiere etiqueta de alcance por confirmar.
- **Entidad propuesta:** `lookiero` · Comercio.
- **Control editorial:** No convertir correos únicos en personas ni atribuirlos a España. No incluir contraseñas por la contradicción entre fuentes; prevalece el comunicado.
- **Fuentes:** [Aviso de seguridad de Lookiero (alemán)](https://lookiero.de/blog/informationen-zur-sicherheit) · [Have I Been Pwned: Lookiero](https://haveibeenpwned.com/breach/lookiero)

### Senado - 2025-05-21

**Acceso interno no autorizado a documentación del Senado**

La investigación confirmó accesos indebidos al sistema de firma y a documentación de promoción de personal, pero no espionaje a senadores ni acceso a sus equipos.

- **Resumen breve:** Documentación de personal
- **Datos:** Documentos de promoción profesional de personal y registros de actividad; sin detalle individual de campos.
- **Hechos:** La incidencia se hizo pública el 21 de mayo de 2025. La investigación posterior situó el acceso indebido desde marzo de 2024 y delimitó su alcance al uso irregular de permisos administrativos, el portafirmas y registros de actividad. Descartó el acceso a ordenadores o correo de parlamentarios.
- **Respuesta:** La Mesa adoptó medidas disciplinarias, trasladó los hechos a Fiscalía y AEPD y restringió accesos.
- **Consejo:** El personal afectado puede solicitar información al delegado de protección de datos y vigilar contactos que utilicen información laboral.
- **Riesgo:** Medio. **Revisar:** No requiere etiqueta de alcance por confirmar.
- **Entidad propuesta:** `senado` · Administración · Organismo público.
- **Control editorial:** No reproducir la hipótesis inicial de espionaje ni dar por confirmada extracción masiva. Riesgo orientativo por información laboral, no por contraseñas.
- **Fuentes:** [Información inicial de El País](https://elpais.com/espana/2025-05-21/la-mesa-del-senado-se-reune-de-urgencia-tras-detectar-accesos-no-autorizados-a-ordenadores-de-senadores.html) · [Conclusiones de la investigación del Senado (Servimedia)](https://www.servimedia.es/noticias/senado-concluye-informaticos-despedidos-no-accedieron-ordenadores-parlamentarios-ni-cometieron-espionaje/1411886171) · [RTVE: investigación sobre los accesos](https://www.rtve.es/noticias/20250523/tecnicos-juridicos-senado-filtracion-datos-espionaje-senadores/16593931.shtml)

### Parques Reunidos - 2023-03-06

**Ciberataque a Parques Reunidos con alcance sin aclarar**

La compañía confirmó una intrusión en sus sistemas. No se ha podido confirmar qué datos personales fueron afectados.

- **Resumen breve:** Datos sin confirmar
- **Datos:** Sin categorías personales confirmadas; el atacante atribuyó al incidente datos de empleados y documentos identificativos, sin verificación independiente.
- **Hechos:** El ataque se hizo público el 6 de marzo de 2023. Las afirmaciones del grupo atacante no bastan para acreditar la extracción ni su volumen. El aviso original no está accesible en la revisión.
- **Respuesta:** La compañía aisló sistemas, reforzó medidas y comunicó los hechos a las autoridades competentes.
- **Consejo:** Precaución ante comunicaciones sobre entradas o empleo que pidan datos o pagos. Si la empresa te notifica una exposición, sigue las medidas específicas.
- **Riesgo:** Medio (provisional). **Revisar:** 2026-12-25.
- **Entidad propuesta:** `parquesreunidos` · Ocio.
- **Control editorial:** Riesgo provisional Medio por falta de detalle, no afirmación de ausencia de credenciales. No asignar magnitud basada en atacante. Sin etiqueta de facturación: 858 M€ de ingresos de grupo en 2024 (Economía 3, 22-06-2026), no se ha verificado cifra >1.000 M€ más reciente.
- **Fuentes:** [The Record: confirmación del ataque y respuesta](https://therecord.media/spanish-amusement-park-giant-hit-with-cyberattack)

### Ayuntamiento de Beniparrell - 2025-04-29

**Ransomware que afecta a datos personales y de salud en Beniparrell**

El Ayuntamiento informó de un incidente de ransomware que afectó archivos con datos personales, incluidos datos de salud. No confirmó extracción de esos datos.

- **Resumen breve:** DNI, contacto y salud
- **Datos:** Nombre, DNI, dirección, teléfono, correo, edad, fecha de nacimiento, estado civil y datos de salud; no confirma que todos se extrajeran.
- **Hechos:** Se detectó el 7 de abril de 2025 y se publicó el aviso el 29 de abril. El Consistorio comunicó afectación de archivos y excluyó el padrón municipal y la sede electrónica del alcance descrito.
- **Respuesta:** Notificó a la AEPD y Guardia Civil y trabajó en recuperación e investigación.
- **Consejo:** Precaución especial ante fraudes que aludan a trámites municipales o información sanitaria. Confirma la identidad del interlocutor y consulta al DPD si recibiste un aviso.
- **Riesgo:** Muy alto. **Revisar:** No requiere etiqueta de alcance por confirmar.
- **Entidad propuesta:** `beniparrell` · Administración · Organismo público.
- **Control editorial:** La disponibilidad y afectación de archivos no demuestra exfiltración. Salud figura expresamente en fuente primaria.
- **Fuentes:** [Comunicado del Ayuntamiento de Beniparrell](https://www.beniparrell.es/es/noticia-pagina/comunicado-importante-incidente-seguridad)

### Reus Mobilitat i Serveis y Reus Transport - 2023-12-14

**Ciberataque compartido a las empresas municipales de movilidad de Reus**

El Ayuntamiento confirmó un ataque a ambas empresas municipales y comunicó una posible sustracción de datos personales, sin confirmación de extracción.

- **Resumen breve:** DNI, matrícula y cuenta
- **Datos:** Potenciales: nombre, DNI, teléfono, correo, matrículas y datos bancarios. Tarjetas de crédito excluidas provisionalmente.
- **Hechos:** El ataque ocurrió el 9 de diciembre de 2023 y se comunicó el día 14. Afectó a ambas empresas y a servicios como APARCAR; la lista de datos se refiere a lo potencialmente accesible.
- **Respuesta:** Se activaron medidas con la Agència de Ciberseguretat y Mossos, se notificó a la autoridad catalana y se recuperaron servicios.
- **Consejo:** Revisa movimientos bancarios y verifica por canales oficiales cualquier solicitud relativa a aparcamiento, transporte o pagos.
- **Riesgo:** Alto (provisional). **Revisar:** 2026-12-25.
- **Entidad propuesta:** `reusmobilitattransport` · Transporte · Empresa pública.
- **Control editorial:** Un incidente para ambas empresas, no dos. Distinto del Ayuntamiento de Reus (reus, 2022-05-03, servicios sociales). ID conjunto propuesto para no confundir sus titulares con el organismo municipal.
- **Fuentes:** [Comunicado conjunto municipal difundido por Reus Transport](https://www.reustransport.cat/lajuntament-de-reus-informa-que-reus-mobilitat-i-serveis-i-reus-transport-han-estat-victimes-dun-ciberatac-ja-en-fase-de-control/)

### Marlex - 2025-11-28

**Ransomware en Marlex con alcance personal sin aclarar**

Marlex confirmó el ataque y comunicó la incidencia a clientes y autoridades; no publicó datos personales concretos afectados.

- **Resumen breve:** Datos sin confirmar
- **Datos:** Sin tipos ni volumen de datos personales confirmados.
- **Hechos:** El ataque se detectó el 26 de octubre de 2025 y la información se publicó el 28 de noviembre. No se acredita que los datos de candidatos o currículos fueran extraídos.
- **Respuesta:** La compañía notificó a AEPD y autoridades, informó a clientes afectados y manifestó no haber detectado usos indebidos.
- **Consejo:** Desconfía de ofertas de trabajo o solicitudes de información personal que aparenten proceder de Marlex; comprueba el contacto por sus canales oficiales.
- **Riesgo:** Medio (provisional). **Revisar:** 2026-12-25.
- **Entidad propuesta:** `marlex` · Servicios.
- **Control editorial:** Riesgo Medio provisional por desconocimiento, no porque se hayan descartado credenciales.
- **Fuentes:** [Escudo Digital: confirmación de Marlex](https://www.escudodigital.com/ciberseguridad/marlex-rrhh-ataque-ransomware.html)

### Universidad de Málaga - 2026-07-22

**Divulgación de datos de 934 personas con discapacidad en la UMA**

El regulador andaluz documentó el envío por correo de una hoja de cálculo con datos identificativos de 934 personas cuya discapacidad podía inferirse.

- **Resumen breve:** DNI, correo y discapacidad
- **Datos:** Nombre, DNI o pasaporte, correo electrónico y pertenencia a un colectivo de personas con discapacidad.
- **Hechos:** La resolución RPS-2026/052 del Consejo de Transparencia y Protección de Datos de Andalucía documenta el envío de la hoja de cálculo a destinatarios no autorizados. No implica difusión pública general.
- **Respuesta:** El Consejo declaró una infracción y exigió medidas de seguridad y procedimientos para evitar nuevos envíos indebidos. No se documenta una multa.
- **Consejo:** Si recibiste el fichero por error no lo reenvíes. Las personas afectadas pueden consultar al DPD de la universidad y denunciar intentos de fraude.
- **Riesgo:** Muy alto. **Revisar:** No requiere etiqueta de alcance por confirmar.
- **Entidad propuesta:** `uma` · Educación · Organismo público.
- **Control editorial:** Reutilizar ID uma. Distinto del caso de 361 estudiantes de 2022. La discapacidad es dato de salud aunque no se indiquen diagnósticos.
- **Fuentes:** [Resolución RPS-2026/052](https://www.ctpdandalucia.es/area-de-proteccion-de-datos/resoluciones-mas-destacadas-consejo-materia-proteccion-datos/rps-2026052)

### Universidad de Cádiz - 2026-01-13

**Publicación indexada de un censo electoral de la Universidad de Cádiz**

El regulador andaluz documentó que un censo electoral incluía datos identificativos completos y podía encontrarse mediante buscadores.

- **Resumen breve:** Nombre, DNI y correo
- **Datos:** Nombre, DNI completo y correo electrónico.
- **Hechos:** La resolución RPAA-2026/001 documentó la publicación de un censo electoral fuera del acceso restringido y la falta de minimización de datos.
- **Respuesta:** Se retiró la publicación abierta y se estableció acceso autenticado. El Consejo exigió limitar la consulta a la información propia o a identificadores parciales.
- **Consejo:** Vigila contactos que utilicen tu DNI o información universitaria y confirma solicitudes por canales oficiales.
- **Riesgo:** Alto. **Revisar:** No requiere etiqueta de alcance por confirmar.
- **Entidad propuesta:** `universidadcadiz` · Educación · Organismo público.
- **Control editorial:** Entidad distinta de Ayuntamiento y Diputación de Cádiz. No inferir número ni descargas.
- **Fuentes:** [Resolución RPAA-2026/001](https://www.ctpdandalucia.es/area-de-proteccion-de-datos/resoluciones-mas-destacadas-consejo-materia-proteccion-datos/rpaa-2026001)

### Diputación de Cádiz - 2026-11-23

**Publicación de DNI y datos de salud de aspirantes en Cádiz**

La Diputación publicó información de adaptación de un examen junto con datos de identificación y una patología, según resolución del regulador.

- **Resumen breve:** DNI, patología y adaptación
- **Datos:** DNI completo inicialmente, patología y adaptación de tiempo para un examen.
- **Hechos:** La resolución RPS-2026/076 documentó que el listado divulgaba información sanitaria. El DNI fue ocultado posteriormente, pero la adaptación seguía revelando información sensible.
- **Respuesta:** El Consejo declaró infracción y requirió medidas correctivas; sin multa documentada.
- **Consejo:** Las personas afectadas pueden solicitar que se retire la información y contactar con el DPD de la Diputación.
- **Riesgo:** Muy alto. **Revisar:** No requiere etiqueta de alcance por confirmar.
- **Entidad propuesta:** `diputacioncadiz` · Administración · Organismo público.
- **Control editorial:** No confundir con Ayuntamiento ni Universidad. No extrapolar a todos los aspirantes.
- **Fuentes:** [Resolución RPS-2026/076](https://www.ctpdandalucia.es/area-de-proteccion-de-datos/resoluciones-mas-destacadas-consejo-materia-proteccion-datos/rps-2026076)

### Junta de Andalucía - 2026-11-23

**Publicación de calificaciones que revelaban discapacidad**

El regulador documentó listados identificables de calificaciones que permitían revelar la discapacidad de aspirantes.

- **Resumen breve:** Calificaciones y discapacidad
- **Datos:** Datos identificativos, calificaciones y pertenencia al turno de discapacidad.
- **Hechos:** La resolución RPS-2026/075 documentó la exposición de calificaciones asociadas al turno de discapacidad y la persistencia del listado tras el procedimiento descrito.
- **Respuesta:** El Consejo declaró infracción y requirió medidas correctivas; sin multa documentada.
- **Consejo:** Los afectados pueden solicitar la retirada o limitación del acceso a sus datos, contactar con el DPD y denunciar usos indebidos.
- **Riesgo:** Muy alto. **Revisar:** No requiere etiqueta de alcance por confirmar.
- **Entidad propuesta:** `juntaandalucia` · Administración · Organismo público.
- **Control editorial:** Reutilizar juntaandalucia; distinto de PAC, Séneca, Justicia y los dos expedientes de 2024.
- **Fuentes:** [Resolución RPS-2026/075](https://www.ctpdandalucia.es/area-de-proteccion-de-datos/resoluciones-mas-destacadas-consejo-materia-proteccion-datos/rps-2026075)

### Universidad Europea - 2026-05-06

**Incidente de Canvas que afecta a usuarios de Universidad Europea**

Universidad Europea confirmó su afectación por un incidente de su proveedor de plataforma educativa Canvas. Comunicó tipos de datos potencialmente expuestos y descartó credenciales y datos sensibles.

- **Resumen breve:** Contacto, alumno y mensajes
- **Datos:** Potenciales: nombre, correo institucional, identificador de estudiante y mensajes en la plataforma. Sin contraseñas ni datos sensibles según el aviso.
- **Hechos:** El aviso del 6 de mayo de 2026 describe la incidencia de Instructure/Canvas, compartida con otras universidades. No acredita la extracción de cada categoría en todos los usuarios de la institución.
- **Respuesta:** La universidad informó a usuarios, comunicó la incidencia a AEPD y monitorizó la situación.
- **Consejo:** Desconfía de mensajes sobre Canvas o trámites académicos y verifica enlaces por los canales universitarios.
- **Riesgo:** Medio. **Revisar:** No requiere etiqueta de alcance por confirmar.
- **Entidad propuesta:** `universidadeuropea` · Educación.
- **Control editorial:** Mismo incidente de proveedor que UOC (2026-05-06), diferente comunidad afectada. No sumar cifras globales de Canvas ni registrar Instructure como otra brecha española sin justificación.
- **Fuentes:** [Comunicado de Universidad Europea](https://universidadeuropea.com/noticias/la-plataforma-canvas-registra-un-incidente-de-ciberseguridad-/)

### Eurail (Interrail y DiscoverEU) - 2026-01-13

**Extracción de datos de viajeros de Eurail y posible afectación de DiscoverEU**

Eurail confirmó la extracción de datos de viajeros; la Comisión Europea informó de categorías adicionales potencialmente afectadas en DiscoverEU, incluido el posible acceso a datos de salud.

- **Resumen breve:** Identidad y posible salud
- **Datos:** Confirmados en parte de clientes: identificación, nombre, fecha de nacimiento, género, pasaporte/documento, contacto y residencia. Potenciales en DiscoverEU: copias de documentos, IBAN y datos de salud, según trámites.
- **Hechos:** La intrusión data de diciembre de 2025. La Comisión actualizó el aviso el 13 de enero de 2026; una comunicación posterior de Eurail confirmó que ciertos registros se extrajeron. La cifra global comunicada posteriormente ronda 309.000 afectados sin desglose español ni específico de DiscoverEU.
- **Respuesta:** Eurail investigó y notificó a las autoridades y a personas afectadas. La Comisión informó a participantes de DiscoverEU.
- **Consejo:** Vigila intentos de suplantación con datos de viajes o documentación, movimientos bancarios y solicitudes de nuevas copias de documentos.
- **Riesgo:** Muy alto (provisional). **Revisar:** 2026-12-25.
- **Entidad propuesta:** `eurail` · Turismo.
- **Control editorial:** Un caso, no dos fichas por marca/programa. Riesgo Muy alto provisional exclusivamente por posible salud en DiscoverEU; el alcance confirmado de identidad es Alto. Verificar si se resuelve ese subconjunto.
- **Fuentes:** [Comisión Europea: aviso actualizado de DiscoverEU](https://youth.europa.eu/news/updated-data-security-incident-affecting-discovereu-travellers_es) · [Notificación de Eurail ante California](https://oag.ca.gov/system/files/Eurail_%20CA%20App%20%26%20Sample_0.pdf) · [Resumen de alcance global a partir de notificaciones](https://www.securityweek.com/300000-people-impacted-by-eurail-data-breach/)

### Agència Tributària de les Illes Balears (ATIB) - 2026-12-16

**Acceso indebido a bases de datos de la agencia tributaria balear**

La ATIB comunicó robo de claves de acceso a bases de datos y de un sello electrónico, con acceso no autorizado a un conjunto limitado de registros; no detalló sus campos.

- **Resumen breve:** Claves de la entidad y registros
- **Datos:** Registros consultados sin detalle de datos personales. Credenciales y sello de la ATIB sustraídos, no contraseñas de contribuyentes confirmadas.
- **Hechos:** El ataque se produjo entre el 9 y el 10 de diciembre de 2026 y se publicó el 16. La entidad indicó que el acceso a registros fue limitado y no había detectado uso fraudulento.
- **Respuesta:** Se revocó el sello y se comunicaron los hechos a AEPD, CCN y fuerzas de seguridad; se previó avisar a afectados.
- **Consejo:** Verifica cualquier notificación tributaria con ATIB mediante sus canales oficiales y evita pagos o enlaces recibidos de forma inesperada.
- **Riesgo:** Alto (provisional). **Revisar:** 2026-12-25.
- **Entidad propuesta:** `atib` · Administración · Organismo público.
- **Control editorial:** Alto provisional por el posible fraude mediante credenciales y sello institucional. No confundir con AEAT nacional (2026-12-17).
- **Fuentes:** [Menorca: comunicación del incidente de la ATIB](https://www.menorca.info/balears/noticias/2026/12/16/2770899/ciberataque-sustrae-claves-acceso-bases-datos-agencia-tributaria-balear.html)

### Vitaldent - 2024-07-20

**Ransomware en una clínica Vitaldent con alcance sin determinar**

Vitaldent confirmó un ataque a una sola clínica. No está acreditada la extracción de historiales de pacientes ni la afectación de toda la red.

- **Resumen breve:** Posibles datos de pacientes
- **Datos:** Sin categorías personales verificadas. Archivos que el atacante presentó como sanitarios o de facturación son indicios no confirmados.
- **Hechos:** La compañía confirmó el ataque en julio de 2024 y aclaró que afectaba a una clínica. Los nombres de ficheros difundidos por el atacante no acreditan el contenido ni su autenticidad.
- **Respuesta:** La empresa denunció los hechos a autoridades y manifestó que el servicio de la clínica funcionaba con normalidad.
- **Consejo:** Si eres paciente de la clínica y recibes una notificación, sigue sus indicaciones. No compartas datos sanitarios con interlocutores no verificados.
- **Riesgo:** Muy alto (provisional). **Revisar:** 2026-12-25.
- **Entidad propuesta:** `vitaldent` · Salud.
- **Control editorial:** Muy alto provisional por el posible daño si se verifican datos de salud, no por una extracción demostrada. No atribuir el incidente al conjunto de clínicas.
- **Fuentes:** [Escudo Digital: confirmación y alcance de una clínica](https://www.escudodigital.com/ciberseguridad/vitaldent-ataque-ransomware.html)

### Add4u - 2026-07-15

**Incidente en un servidor de desarrollo de Add4u**

Add4u confirmó un incidente en desarrollo. Negó que alcanzara producción y señaló que buena parte de la muestra difundida era antigua; no confirmó las cifras atribuidas por el atacante.

- **Resumen breve:** Datos sin confirmar
- **Datos:** Sin categorías nuevas de datos personales confirmadas. Muestras y volumen reclamados por el atacante no equivalen a datos de producción extraídos.
- **Hechos:** El incidente ocurrió el 3 de julio de 2026. La noticia inicial se publicó el 13 y se actualizó con la confirmación el 15. La empresa comunicó que el ransomware no prosperó y delimitó el incidente a desarrollo.
- **Respuesta:** La compañía trabajó con Policía, INCIBE y autoridades de protección de datos; revisó los accesos y la exposición.
- **Consejo:** Quienes utilicen servicios municipales deben comprobar comunicaciones, evitar enlaces falsos y seguir las instrucciones de su ayuntamiento si comunica una afectación concreta.
- **Riesgo:** Alto (provisional). **Revisar:** 2026-12-25.
- **Entidad propuesta:** `add4u` · Tecnología.
- **Control editorial:** Alto provisional por posible reutilización de datos o accesos; no afirma robo actual de DNI, credenciales ni datos de 30 municipios. No crear fichas municipales en bloque.
- **Fuentes:** [Escudo Digital: noticia y confirmación de Add4u](https://www.escudodigital.com/ciberseguridad/ciberataque-software-ayuntamientos.html)

### Ayuntamiento de Arganda del Rey - 2023-08-09

**Ransomware en Arganda del Rey con posible exposición de información personal**

Una evaluación municipal posterior al ataque reconoció la posible afectación de datos financieros y categorías especiales. No acreditó extracción.

- **Resumen breve:** Posibles datos financieros
- **Datos:** Potenciales: datos financieros y categorías especiales sin detalle. No se confirma su exfiltración.
- **Hechos:** El ataque se produjo el 27 de junio de 2023. Un informe técnico municipal de julio, difundido en agosto, amplió la evaluación inicial y describió información potencialmente afectada.
- **Respuesta:** El Ayuntamiento denunció el ataque, activó la recuperación y evaluó la protección de los datos.
- **Consejo:** Comprueba comunicaciones sobre tributos o trámites municipales; si detectas cargos o solicitudes inusuales verifica su origen.
- **Riesgo:** Alto (provisional). **Revisar:** 2026-12-25.
- **Entidad propuesta:** `argandadelrey` · Administración · Organismo público.
- **Control editorial:** Alto provisional por datos financieros. No etiquetar salud como confirmada ni tratar categorías especiales genéricas como un diagnóstico.
- **Fuentes:** [Diario de Arganda: información sobre el informe técnico](https://www.diariodearganda.es/arganda-ciberseguridad-datos-protegidos/) · [Archivo municipal: documentación de la sesión](https://digiarchivo.ayto-arganda.es/portalArchivo/registro?adj=S3-R00067541%2FDA0082308.pdf&id=00067541)

### Ayuntamiento de Níjar - 2025-05-28

**Ataque a los sistemas del Ayuntamiento de Níjar**

El Ayuntamiento confirmó un ataque que contuvo rápidamente. La investigación policial apuntó al bloqueo de archivos y claves, sin demostrar acceso o extracción de datos de vecinos.

- **Resumen breve:** Datos sin confirmar
- **Datos:** Sin datos personales confirmados ni tipos determinados.
- **Hechos:** El ataque ocurrió el fin de semana del 24-25 de mayo de 2025 y fue comunicado el 28. Se notificó la posible afectación de archivos y sistemas; el Ayuntamiento describió daños reducidos.
- **Respuesta:** El Ayuntamiento activó su equipo informático y Guardia Civil investigó el incidente.
- **Consejo:** Verifica solicitudes de datos o pagos municipales en canales oficiales. No se ha comunicado una exposición específica que aconseje medidas individualizadas.
- **Riesgo:** Medio (provisional). **Revisar:** 2026-12-25.
- **Entidad propuesta:** `nijar` · Administración · Organismo público.
- **Control editorial:** Medio provisional por ataque confirmado y alcance personal no aclarado; las claves descritas no se identifican como credenciales ciudadanas.
- **Fuentes:** [Comunicado municipal reproducido por Teleprensa](https://www.teleprensa.com/almeria/provincia/ayuntamiento-nijar/202505281722422127835.html) · [Europa Press: investigación de Guardia Civil](https://www.europapress.es/andalucia/almeria-00350/noticia-investigan-ciberataque-ayuntamiento-nijar-almeria-secuestro-datos-claves-archivos-20250528113812.html)

### Catastro de Navarra - 2024-04-09

**Acceso indebido a datos informáticos del Catastro de Navarra**

El Gobierno de Navarra comunicó un acceso indebido a la información del catastro. No reveló campos concretos ni confirmó extracción de datos personales.

- **Resumen breve:** Información catastral sin detallar
- **Datos:** Información catastral potencialmente afectada; datos personales concretos no publicados.
- **Hechos:** El 9 de abril de 2024 el Gobierno foral comunicó el acceso no autorizado a información informática del Catastro, sin detalle de personas, identificadores o exportaciones.
- **Respuesta:** Comunicó el incidente a AEPD, CCN y Policía y adoptó medidas de protección.
- **Consejo:** Desconfía de avisos sobre inmuebles, impuestos o cambios catastrales que soliciten información personal o pagos.
- **Riesgo:** Medio (provisional). **Revisar:** 2026-12-25.
- **Entidad propuesta:** `catastronavarra` · Administración · Organismo público.
- **Control editorial:** Medio provisional. No inferir DNI, titularidad concreta o datos bancarios solo porque el catastro alberga información de inmuebles.
- **Fuentes:** [Europa Press: comunicación del Gobierno de Navarra](https://www.europapress.es/navarra/noticia-detectado-acceso-indebido-datos-informaticos-catastro-navarra-20240409173633.html) · [Diario de Navarra: acceso al catastro](https://www.diariodenavarra.es/noticias/navarra/2024/04/09/detectado-acceso-indebido-datos-informaticos-el-catastro-navarra-604703-300.html)

### Ayuntamiento de Sant Antoni de Portmany - 2024-02-01

**Ransomware en el Ayuntamiento de Sant Antoni**

Un ataque cifró sistemas municipales e interrumpió servicios. Se notificó a la autoridad de protección de datos, pero no se publicaron categorías de información personal extraída.

- **Resumen breve:** Datos sin confirmar
- **Datos:** Sin categorías personales confirmadas. Afectación de disponibilidad de servicios; exfiltración no acreditada.
- **Hechos:** El ataque se detectó el 31 de enero de 2024 y se informó el 1 de febrero. El Ayuntamiento recuperó servicios sociales y otros sistemas posteriormente.
- **Respuesta:** Se aisló la red, se notificó a las autoridades y se restauraron sistemas y servicios.
- **Consejo:** Comprueba por canales oficiales las comunicaciones sobre tus trámites. No presupongas que se han extraído expedientes sanitarios o sociales.
- **Riesgo:** Medio (provisional). **Revisar:** 2026-12-25.
- **Entidad propuesta:** `santantoni` · Administración · Organismo público.
- **Control editorial:** Medio provisional. La afectación del servicio no acredita exposición de datos sensibles.
- **Fuentes:** [Europa Press: comunicación del ataque](https://www.europapress.es/illes-balears/noticia-ayuntamiento-sant-antoni-sufre-ciberataque-sistemas-informaticos-20240201134638.html) · [Periódico de Ibiza: recuperación de servicios sociales](https://www.periodicodeibiza.es/pitiusas/ibiza/2024/02/06/2100827/sant-antoni-restablece-funcionamiento-servicios-sociales-tras-ciberataque.html)

### Ajuntament de Cubelles - 2023-04-26

**Ransomware con cifrado de bases de datos en Cubelles**

El Ayuntamiento comunicó un ransomware que afectó máquinas y sistemas. La autoridad catalana confirmó el cifrado de bases de datos; no está documentada la extracción de datos personales.

- **Resumen breve:** Bases de datos cifradas
- **Datos:** Bases de datos cifradas y potencial sustracción de información personal sin categorías concretas publicadas.
- **Hechos:** El ataque del 21 de abril de 2023 afectó al funcionamiento municipal; el 26 de abril se publicó un aviso sobre recuperación. Un expediente de APDCAT posterior confirmó carencias en medidas de seguridad.
- **Respuesta:** Se denunció a Mossos y se comunicó a la APDCAT. La resolución PS 15/2025 declaró infracción de seguridad; no consta multa.
- **Consejo:** Verifica comunicaciones de la entidad y consulta al DPD si recibes un aviso individual.
- **Riesgo:** Medio (provisional). **Revisar:** 2026-12-25.
- **Entidad propuesta:** `cubelles` · Administración · Organismo público.
- **Control editorial:** Medio provisional; la cifra de unos 200 equipos no es una cifra de afectados.
- **Fuentes:** [Comunicado municipal de Cubelles](https://www.cubelles.cat/informacio-i-actualitat/noticies/latencio-ciutadana-de-lajuntament-es-troba-en-funcionament-tot-i-que-es-tardara-almenys-15-dies-en-recuperar-la-normalitat-despres-del-ciberatac.html) · [APDCAT: resolución PS 15/2025](https://seu.apdcat.cat/ca/documentPublic/download/7486)

### ASAC Comunicaciones - 2021-05-10

**Ransomware que provocó indisponibilidad de datos alojados por ASAC**

La AEPD documentó una brecha de disponibilidad de datos personales por cifrado de sistemas de ASAC. No confirmó que los atacantes los extrajeran.

- **Resumen breve:** Datos personales indisponibles
- **Datos:** Datos personales indisponibles por cifrado; el expediente describe tipos de datos tratados por el proveedor, pero no delimita públicamente los campos efectivamente afectados.
- **Hechos:** El incidente se notificó a la AEPD el 10 de mayo de 2021. Afectó a clientes de servicios de alojamiento, entre ellos organismos públicos. El expediente E/06111/2021 confirma la brecha de disponibilidad; no acredita exfiltración.
- **Respuesta:** ASAC informó a clientes e inició recuperación; la AEPD archivó el procedimiento sin declarar infracción.
- **Consejo:** Ante un aviso de una entidad cliente, sigue sus indicaciones. No hay base para asumir que claves o documentos personales hayan sido robados.
- **Riesgo:** Medio. **Revisar:** No requiere etiqueta de alcance por confirmar.
- **Entidad propuesta:** `asac` · Tecnología.
- **Control editorial:** Brecha de disponibilidad confirmada y expediente cerrado: no convertir falta de categorías públicas censuradas en investigación aún abierta. Medio orientativo. No generar todos los clientes como fichas separadas.
- **Fuentes:** [AEPD: resolución E/06111/2021](https://www.aepd.es/documento/e-06111-2021.pdf) · [Comunicado de ASAC reproducido por Revista Cloud](https://revistacloud.com/comunicado-ransomware-asac-comunicaciones)

### Ayuntamiento de Cangas - 2023-06-01

**Ransomware en Cangas con afectación al servicio de nóminas**

El Ayuntamiento confirmó un ransomware que interrumpió sistemas y retrasó nóminas de personal municipal. No se publicó confirmación de extracción de datos.

- **Resumen breve:** Sistemas de nóminas afectados
- **Datos:** Datos personales concretos no confirmados. Disponibilidad de sistemas de gestión de nóminas comprometida.
- **Hechos:** El ataque se produjo el 18 de mayo de 2023 y el Ayuntamiento informó del proceso de recuperación el 1 de junio. La alcaldía sostuvo que los datos de vecinos estaban a salvo. La afectación de nóminas no acredita robo de sus datos.
- **Respuesta:** El Ayuntamiento trabajó con técnicos en recuperar los sistemas y normalizar los pagos.
- **Consejo:** Si trabajas para la entidad, verifica solicitudes de cambio de cuenta por el canal habitual de recursos humanos.
- **Riesgo:** Medio (provisional). **Revisar:** 2026-12-25.
- **Entidad propuesta:** `cangas` · Administración · Organismo público.
- **Control editorial:** Caso límite: afectación de servicio que maneja datos personales, no prueba de robo. Si se exige prueba directa de indisponibilidad de los datos (no solo el servicio), mantener en observación fuera del registro.
- **Fuentes:** [El Español: declaración municipal y efectos del ataque](https://www.elespanol.com/treintayseis/actualidad/galicia/20230601/concello-cangas-asegura-trabaja-sin-descanso-solucionar-ciberataque/768173675_0.amp.html) · [La Voz de Galicia: reanudación del pago de nóminas](https://www.lavozdegalicia.es/amp/noticia/vigo/2023/06/05/liberan-primeras-nominas-tras-ciberataque-concello-cangas/00031685988595257201822.htm)

### Globalcaja - 2023-06-02

**Ransomware en dispositivos locales de Globalcaja**

La entidad confirmó un ataque a determinados dispositivos locales. Excluyó afectación de cuentas, operaciones y acuerdos de clientes, sin verificar la extracción de documentación que afirmó el atacante.

- **Resumen breve:** Datos sin confirmar
- **Datos:** Sin categorías personales confirmadas; presuntos documentos identificativos atribuidos por atacantes sin confirmación.
- **Hechos:** El ataque fue detectado el 1 de junio de 2023 y comunicado el día 2. La entidad delimitó la incidencia a dispositivos locales y aclaró que operaciones y cuentas de clientes no estaban afectadas.
- **Respuesta:** Activó sus protocolos, aisló equipos y trabajó en restablecer los servicios.
- **Consejo:** No facilites credenciales bancarias, códigos ni documentos ante supuestos avisos del banco. Comprueba los mensajes con Globalcaja.
- **Riesgo:** Medio (provisional). **Revisar:** 2026-12-25.
- **Entidad propuesta:** `globalcaja` · Banca.
- **Control editorial:** Medio provisional: operaciones excluidas, no se presume exclusión de documentos o credenciales ni su robo. Distinto de Caja Rural/RSI de finales de 2022 registrado 2025-02-13.
- **Fuentes:** [Comunicado de Globalcaja reproducido en LinkedIn](https://es.linkedin.com/posts/somosglobalcaja_comunicado-oficial-en-el-d%C3%ADa-de-ayer-registramos-activity-7070314375911194624-3N8q) · [The Record: confirmación de Globalcaja](https://therecord.media/spain-globalcaja-bank-confirms-ransomware-attack)

### IDC Games - 2021-11-17

**Exposición de cuentas de IDC Games con hashes de contraseñas**

Have I Been Pwned incorporó unos cuatro millones de registros de cuentas de IDC Games, incluidos hashes de contraseña. No se ha encontrado comunicado corporativo.

- **Resumen breve:** Correo, usuario y hash de contraseña
- **Datos:** Correo electrónico, nombre de usuario y hash de contraseña MD5 con sal.
- **Hechos:** HIBP sitúa la exposición en marzo de 2021 y publicó la entrada el 17 de noviembre de 2021. Los registros llegaron a circular públicamente. No existe desglose de usuarios españoles.
- **Respuesta:** No se ha localizado respuesta pública de IDC Games ni confirmación de medidas aplicadas.
- **Consejo:** Si utilizabas IDC Games, cambia la contraseña y todas las que reutilizaste. Activa doble factor donde esté disponible.
- **Riesgo:** Alto. **Revisar:** No requiere etiqueta de alcance por confirmar.
- **Entidad propuesta:** `idcgames` · Ocio.
- **Control editorial:** Evidencia independiente de datos, no confirmación corporativa. MD5 es un hash, no cifrado; la cifra no equivale a residentes en España.
- **Fuentes:** [Have I Been Pwned: IDC Games](https://haveibeenpwned.com/Breach/IDCGames)

### L'Oréal - 2023-10-03

**Exposición de datos de trabajadores de clientes de L’Oréal**

Un proveedor de L'Oréal sufrió un ataque que expuso datos de empleados de clientes de farmacia y perfumería que recibían incentivos comerciales.

- **Resumen breve:** DNI, domicilio e incentivos
- **Datos:** Nombre, DNI, domicilio postal e importe de incentivos comerciales de 2022-2023.
- **Hechos:** El ataque al proveedor ocurrió el 28 de agosto de 2023. L'Oréal fue informada el 3 de octubre y comunicó que los datos habían sido sustraídos y publicados temporalmente en la dark web. No se acredita afectación de todos los consumidores de la marca.
- **Respuesta:** La compañía declaró haber notificado a AEPD y denunciado los hechos, indicó la retirada de los datos y comunicó avances policiales, incluidas detenciones.
- **Consejo:** Desconfía de comunicaciones sobre incentivos o pagos y verifica las solicitudes de documentos por canales oficiales.
- **Riesgo:** Alto. **Revisar:** No requiere etiqueta de alcance por confirmar.
- **Entidad propuesta:** `loreal` · Comercio · Factura +1.000 M€.
- **Control editorial:** 3 de octubre es fecha documentada de aviso del proveedor a L'Oréal, no de publicación al público. El comunicado original se pudo contrastar en índice, pero no cargar directamente ni abrir el archivo: comprobar copia antes de publicación. Facturación mundial >1.000 M€.
- **Fuentes:** [Comunicado de L'Oréal (contenido indexado)](https://www.loreal.com/es-es/espana/blog/tecnologia/comunicado-loreal-para-afectados-por-ciberataque/) · [Comunicado de L'Oréal (copia de Internet Archive, por verificar)](http://web.archive.org/web/20260708123736/https://www.loreal.com/es-es/espana/blog/tecnologia/comunicado-loreal-para-afectados-por-ciberataque/) · [Resultados 2025 de L'Oréal](https://www.loreal-finance.com/eng/press-release/2025-annual-results)

## Descartes

### Alhora

La resolución de archivo AI-00499-2024 de AEPD recoge una denuncia por supuestos CSV públicos, pero declara insuficiente la prueba para acreditar una infracción e identificar al responsable. No hay confirmación independiente del incidente. Las cantidades de filas (3.804, 919 y 596) no son personas únicas ni una exposición acreditada. Reabrir solo si se obtiene evidencia pública adicional fiable.

Fuentes: [AEPD: resolución de archivo](https://www.aepd.es/documento/ai-00499-2024.pdf)

### Ayuntamiento de Collado Villalba

Ransomware confirmado, pero el comunicado posterior de recuperación total indicó que los informes no constataron una filtración ni pérdida de datos personales. No basta la incertidumbre inicial ni una reivindicación. Mantener fuera salvo nueva confirmación de afectación personal (incluida una brecha de disponibilidad de datos, no la mera caída de servicios).

Fuentes: [Ayuntamiento: recuperación y conclusión](https://www.colladovillalba.es/-/el-ayuntamiento-restablece-la-normalidad-inform%C3%A1tica-y-recupera-el-100-de-sus-servicios-tras-el-ciberataque) · [Telemadrid: recuperación tras el ataque](https://www.telemadrid.es/programas/telenoticias-1/El-Ayuntamiento-de-Collado-Villalba-se-recupera-del-ciberataque-2-2927727216--20260921025413.html)
