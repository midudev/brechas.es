[![Portada de brechas.es con las últimas brechas del registro y la gráfica de notificaciones mensuales](.github/portada.png)](https://brechas.es)

# brechas.es

Registro público de brechas de seguridad y exposición de datos personales en España. Cada ficha recoge la empresa, la fecha, los datos afectados, el nivel de riesgo y las fuentes públicas del caso.

[Web](https://brechas.es) · [Manifiesto](https://brechas.es/manifiesto/) · [Avisar en privado](https://brechas.es/avisar/)

## Qué incluye

- **Registro:** brechas y empresas con buscador y filtros por año y riesgo. Los [criterios](https://brechas.es/criterios/) explican cómo se verifican los casos.
- **Estadísticas:** los informes mensuales de la Agencia Española de Protección de Datos (AEPD), con descarga en CSV y JSON.
- **Comprobar mi correo:** dice en qué filtraciones conocidas aparece un correo, con metadatos de [Have I Been Ransomed?](https://haveibeenransom.com/) y sin mostrar los datos filtrados.
- **Avisos privados:** un formulario que cifra el mensaje en el navegador y funciona sin nombre ni correo.

## MCP

La herramienta `search_breaches` permite consultar el registro público de brechas.es. Busca por empresa u organismo, fecha del aviso, nivel de riesgo o datos afectados y devuelve las fichas con sus fuentes.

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
