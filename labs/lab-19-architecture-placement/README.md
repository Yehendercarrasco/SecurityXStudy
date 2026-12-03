# Lab 19 — Design the secure architecture (PBQ)

> [!KEY] Qué practicas
> Casi todos los equipos de seguridad tienen los componentes correctos pero mal colocados: un IPS que se abre ante un fallo, un WAF que no ve el tráfico o un sensor que no cubre el movimiento lateral. Esta PBQ de diseño, en inglés como las del examen, te enseña a razonar la colocación en lugar de memorizar listas. Al terminar sabrás ubicar cada componente de seguridad, elegir IDS o IPS y su *fail mode*, diseñar la alta disponibilidad para un RTO/RPO dado, diagnosticar un load balancer, ordenar los gates de un pipeline, elegir la técnica de *software assurance*, colocar la DLP, proteger un sistema legacy, responder a una CVE con el SBOM y colocar sensores para detectar *lateral movement*.
> **Objetivos CAS-005:** 2.1, 2.3 y 2.2 · **Duración:** unos 50 minutos · **Pasos:** 13

## Escenario

Eres el arquitecto de seguridad de **MedAndes Health**, un grupo hospitalario con un portal de pacientes en la nube (web + API FHIR), pagos con tarjeta (CDE de PCI DSS), una red clínica on-premises con un equipo de resonancia que no se puede parchear, personal presencial y remoto, y un pipeline DevSecOps.

## Qué vas a hacer

Esta tabla es tu lista de decisiones de diseño; la última columna indica a qué objetivo del examen corresponde cada una.

| Paso | Decisión | Tipo de tarea | Objetivo |
|---|---|---|---|
| 1 | Ubicar CDN, WAF, API gateway, forward proxy, NAC, tap + IDS y collectors | match | 2.1 |
| 2 | Monitorizar las VLAN clínicas sin latencia ni punto de fallo | single | 2.1 |
| 3 | Diagnosticar un IPS en fail-open (iptables NFQUEUE) delante de la CDE | single | 2.1 |
| 4 | Diseñar la HA del portal para RTO 30 min / RPO 5 min | single | 2.1 |
| 5 | Convertir un SLA del 99,95% en minutos de caída | input | 2.1 |
| 6 | Corregir los health checks de HAProxy | single | 2.1 |
| 7 | Ordenar los security gates del pipeline | order | 2.2 |
| 8 | Elegir IAST frente a SAST, DAST y RASP | single | 2.2 |
| 9 | Colocar la DLP para correo, web cifrada y datos en reposo | multi | 2.3 |
| 10 | Encapsular la estación de resonancia legacy | single | 2.3 |
| 11 | Responder a CVE-2024-3094 (XZ Utils) con SBOM y VEX | multi | 2.2 |
| 12 | Encontrar los puntos ciegos ante el lateral movement | single | 2.3 |
| 13 | Elegir el KPI que demuestra la efectividad | single | 2.3 |

## Conceptos previos

Estos apartados de la semana 4 te dan los criterios de colocación que usarás en cada paso.

- [Cómo razonar la colocación de componentes](../../semana-04-arch-resilient/teoria.md#colocacion)
- [IDS, IPS, taps y SPAN](../../semana-04-arch-resilient/teoria.md#ids-ips) y [forward vs reverse proxy](../../semana-04-arch-resilient/teoria.md#proxy)
- [Load balancing](../../semana-04-arch-resilient/teoria.md#load-balancing) y [recoverability](../../semana-04-arch-resilient/teoria.md#recoverability)
- [SAST, DAST, IAST y RASP](../../semana-04-arch-resilient/teoria.md#sast-dast-iast-rasp), [SCA, SBOM y VEX](../../semana-04-arch-resilient/teoria.md#sca-sbom) y [CI/CD seguro](../../semana-04-arch-resilient/teoria.md#cicd)
- [Legacy components](../../semana-04-arch-resilient/teoria.md#legacy), [sensor placement](../../semana-04-arch-resilient/teoria.md#sensor-placement), [DLP](../../semana-04-arch-resilient/teoria.md#dlp) y [efectividad de los controles](../../semana-04-arch-resilient/teoria.md#efectividad)

## Cómo sacarle partido

- [ ] Lee cada artefacto antes de mirar las opciones, porque en las PBQ la pista está en el log o en la configuración.
- [ ] Justifica en voz alta, en inglés, por qué descartas cada distractor.
- [ ] Repite el lab hasta superar el 85 % y anota en tu error log las decisiones que fallaste.

[Abrir el lab](index.html)
