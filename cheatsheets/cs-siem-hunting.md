# Cheatsheet -- SIEM y threat hunting (CAS-005)

Dominios 4.1 y 4.3. Sirve para recordar cómo fluye un evento por el SIEM y cómo se caza una amenaza.

## Pipeline SIEM

Un evento recorre estas etapas hasta convertirse en una respuesta automatizada:

Sources -> Collection -> Parsing -> Normalization -> Correlation -> Alert -> SOAR

La tabla muestra dónde suele romperse el pipeline.

| Etapa | Fallo típico |
|-------|--------------|
| Time sync | Sin NTP es imposible correlacionar |
| Parsing | Con campos mal parseados, las reglas quedan muertas |
| Tuning | Genera ruido, o deja ciego al SOC |

## SOC métricas {#soc-metricas}

Estos tres indicadores son los que el examen asocia al rendimiento del SOC.

| KPI | Significado |
|-----|-------------|
| MTTD | Tiempo medio hasta detectar |
| MTTR | Tiempo medio hasta recuperar o contener |
| FP rate | Tasa de falsos positivos; se traduce en coste de analista |

## Detección {#deteccion}

Hay tres formas de detectar, y cada una tiene su ejemplo típico.

| Tipo | Ejemplo |
|------|---------|
| Signature | YARA, Snort SID |
| Anomaly / UEBA | Pico de logins, imposible travel |
| Threat intel | Coincidencia con un IOC en STIX |

## Hunting vs monitoring

El monitoring espera una alerta; el hunting parte de una hipótesis.

| | Monitoring | Hunting |
|---|------------|---------|
| Trigger | Alerta | Hipótesis |
| Proactivo | Reacciona | Búsqueda activa |
| Data | Reglas del SIEM | Raw + gaps de ATT&CK |

**Sigma:** son reglas portables en YAML que se convierten a Splunk, QRadar o Elastic.

## ATT&CK en SOC

- Mapea las reglas a **tácticas y técnicas** para ver dónde hay huecos.
- El purple team valida tanto la detección como la respuesta.

## STIX / TAXII

- STIX define los objetos (indicator, malware, campaign).
- TAXII es el canal con el que se comparten las colecciones.

## Heurísticas examen {#heuristicas-examen}

Busca tu escenario en la primera columna y aplica la acción de la segunda.

| Escenario | Acción |
|-----------|--------|
| Alert fatigue | Tuning + UEBA + priorizar por activo |
| Nueva familia de malware | YARA + hunt en memoria + IOC feed |
| Falta visibilidad lateral | Logs este-oeste, EDR + NDR |
| "Solo comprar un SIEM" | Sin use cases ni personal, falla |

## Distractores

- No confundas un **vulnerability scan** con hunting.
- Un **pen test** no sustituye el monitoreo continuo.
- Un IDS sin IPS solo detecta, porque trabaja en modo passive (según el diseño).
