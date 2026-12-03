# Cheatsheet -- Cloud y Zero Trust (CAS-005)

Dominios 2.5, 2.6. Sirve para decidir quién responde de qué en la nube y cómo se aplica Zero Trust.

## Shared responsibility

Esta tabla reparte la responsabilidad según el modelo de servicio.

| Modelo | Proveedor | Cliente |
|--------|-----------|---------|
| IaaS | HW, hipervisor, red física | SO, apps, datos, IAM |
| PaaS | Runtime, plataforma | Apps, datos, identidad |
| SaaS | App, plataforma | Datos, usuarios, configuración |

**Trampa:** si el enunciado dice "el cloud cifra todo", recuerda que el cliente sigue siendo dueño de **IAM y datos** en IaaS/SaaS.

## Servicios cloud seguridad

Cuatro siglas que se confunden: cada una vigila una capa distinta.

| Sigla | Rol |
|-------|-----|
| CASB | Políticas y visibilidad en SaaS |
| CSPM | Detecta misconfig en la nube (S3 público, SG abierto) |
| CWPP | Protege workloads, VMs y containers |
| CNAPP | Une CSPM + CWPP + parte de K8s |

## Contenedores / K8s (alto nivel)

Tres reglas cubren casi todo lo que se pregunta.

- Escanea las imágenes en el registry y no confíes en :latest.
- Aplica RBAC en K8s y network policies, y guarda los secretos en un vault, no en YAML claro.
- Con el metadata IMDS, evita dar roles IAM amplios a la instancia.

## Zero Trust principios

Son tres ideas que el examen repite con otras palabras.

1. **Verificar explícitamente** la identidad, el dispositivo y el contexto.
2. **Mínimo privilegio**, con micro-segmentación y control a nivel de aplicación.
3. **Asumir breach**: monitoriza de forma continua y no confíes en la red interna.

La tabla contrasta el enfoque antiguo con el de Zero Trust.

| Legacy | Zero Trust |
|--------|------------|
| VPN = confianza interior | ZTNA por app |
| Perímetro de red | Perímetro de identidad |
| VLAN "confiable" | Policy dinámica |

## SASE / ZTNA

Dos siglas que van juntas y no significan lo mismo.

- **SASE:** une SD-WAN con seguridad en el edge (FW, SWG, CASB, ZTNA).
- **ZTNA:** da al usuario un túnel hacia la app concreta, no una red plana tras la VPN.

## Heurísticas examen {#heuristicas-examen}

Si ves la señal en el enunciado, la última columna suele ser la respuesta.

| Pregunta | Señal | Respuesta |
|----------|-------|-----------|
| Bucket S3 expuesto | CSPM + bucket policy | Bloquear el public access |
| BYOD sin postura | NAC / MDM + ZTNA | No basta solo la VPN |
| Microservicios este-oeste | mTLS + mesh policy | No basta solo el perimeter FW |
| "Confiar en la VLAN de empleados" | Anti-patrón de ZT | Segmentar y verificar cada flujo |

## Distractores comunes

- "Zero Trust es un producto único" es falso: es **estrategia + arquitectura**.
- Mover a SaaS sin CASB hace que pierdas visibilidad del shadow IT.
