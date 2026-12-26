[![Portada de brechas.es con las últimas brechas del registro y la gráfica de notificaciones mensuales](.github/portada.png)](https://brechas.es)

# brechas.es

Registro público de brechas de seguridad y exposición de datos personales en España. Cada ficha recoge la empresa, la fecha, los datos afectados, el nivel de riesgo y las fuentes públicas del caso.

[Castellano](https://brechas.es) · [Català](https://brechas.es/ca/) · [Manifiesto](https://brechas.es/manifiesto/) · [Avisar en privado](https://brechas.es/avisar/)

## Qué incluye

- **Registro:** brechas, empresas e instituciones con buscador y filtros por año, riesgo, sector, tipo de dato y entidades con más de una brecha. Los [criterios](https://brechas.es/criterios/) explican cómo se verifican los casos.
- **Estadísticas:** los informes mensuales de la Agencia Española de Protección de Datos (AEPD), con descarga en CSV y JSON.
- **Telegram:** el canal [@brechas_es](https://t.me/brechas_es) avisa de las nuevas brechas.
- **RSS** en [castellano](https://brechas.es/rss.xml) y [catalán](https://brechas.es/ca/rss.xml) para seguir las nuevas fichas desde un lector.
- **Avisos privados:** un formulario que cifra el mensaje en el navegador y funciona sin nombre ni correo.

## MCP

La herramienta `search_breaches` permite consultar el registro público de brechas.es. Busca por empresa u organismo, fecha del aviso, nivel de riesgo, tipo de dato expuesto o texto de los datos afectados. Si preguntas por una entidad concreta, devuelve sus fichas completas con las fuentes. En el resto de búsquedas da un resumen y el enlace a cada ficha. Es para consultar, no para copiar el registro: admite 100 búsquedas al día por IP. En [brechas.es/conectar](https://brechas.es/conectar/) están los pasos para Claude, ChatGPT y otros programas.

### Codex

```bash
codex mcp add brechas-es --url https://brechas.es/mcp
```

### Claude Code

```bash
claude mcp add --transport http brechas-es https://brechas.es/mcp
```

## Colaborar

Puedes abrir una propuesta de cambio con una corrección, una mejora o un incidente **ya público**. Incluye la fuente. Las incidencias y las propuestas de cambio de GitHub son públicas. Para información confidencial consulta [SECURITY.md](.github/SECURITY.md).

Para instalar el proyecto, añadir un incidente o actualizar las estadísticas, sigue [DEVELOPMENT.md](DEVELOPMENT.md).

## Licencia

El código se distribuye bajo la [licencia MIT](LICENSE). Los nombres y logotipos de las empresas pertenecen a sus titulares y se utilizan para identificar las fichas del registro. Los iconos que requieren atribución figuran en [public/logos/LICENSE.md](public/logos/LICENSE.md).
