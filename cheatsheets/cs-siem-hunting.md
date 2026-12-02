# Cheatsheet -- SIEM y threat hunting (CAS-005)

Dominios 4.1 y 4.3.

## Pipeline SIEM

Sources -> Collection -> Parsing -> Normalization -> Correlation -> Alert -> SOAR

| Etapa | Fallo tipico |
|-------|--------------|
| Time sync | Correlacion imposible sin NTP |
| Parsing | Campos mal = reglas muertas |
| Tuning | Ruido o ciego |

## SOC metricas

| KPI | Significado |
|-----|-------------|
| MTTD | Tiempo a detectar |
| MTTR | Tiempo a recuperar/contener |
| FP rate | Costo analista |

## Deteccion

| Tipo | Ejemplo |
|------|---------|
| Signature | YARA, Snort SID |
| Anomaly / UEBA | Spike login imposible travel |
| Threat intel | STIX IOC match |

## Hunting vs monitoring

| | Monitoring | Hunting |
|---|------------|---------|
| Trigger | Alerta | Hipotesis |
| Proactivo | Reaccion | Busqueda activa |
| Data | Reglas SIEM | Raw + ATT&CK gap |

**Sigma:** reglas portables YAML -> convertir a Splunk/QRadar/Elastic.

## ATT&CK en SOC

- Mapear reglas a **tacticas/tecnicas** para ver huecos.
- Purple team valida deteccion y respuesta.

## STIX / TAXII

- STIX: objetos (indicator, malware, campaign).
- TAXII: canales para compartir colecciones.

## Heuristicas examen

| Escenario | Accion |
|-----------|--------|
| Alert fatigue | Tune + UEBA + priorizacion por activo |
| Nueva familia malware | YARA + hunt memoria + IOC feed |
| Falta visibilidad lateral | East-west logs, EDR + NDR |
| "Solo comprar SIEM" | Sin use cases y personal -> falla |

## Distractores

- Confundir **vulnerability scan** con hunting.
- **Pen test** no sustituye monitoreo continuo.
- IDS sin IPS: solo detecta en modo passive (segun diseno).
