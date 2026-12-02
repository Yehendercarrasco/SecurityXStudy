# Cheatsheet -- Cloud y Zero Trust (CAS-005)

Dominios 2.5, 2.6.

## Shared responsibility

| Modelo | Proveedor | Cliente |
|--------|-----------|---------|
| IaaS | HW, hipervisor, red fisica | SO, apps, datos, IAM |
| PaaS | Runtime, plataforma | Apps, datos, identidad |
| SaaS | App, plataforma | Datos, usuarios, config |

**Trampa:** "El cloud cifra todo" -> cliente sigue dueno de **IAM y datos** en IaaS/SaaS.

## Servicios cloud seguridad

| Sigla | Rol |
|-------|-----|
| CASB | Politicas y visibilidad SaaS |
| CSPM | Misconfig cloud (S3 publico, SG abierto) |
| CWPP | Workloads, VMs, containers |
| CNAPP | Convergencia CSPM + CWPP + parte K8s |

## Contenedores / K8s (alto nivel)

- Image scanning en registry; no confiar en :latest.
- RBAC K8s; network policies; secrets en vault, no en YAML claro.
- Metadata IMDS: no roles IAM amplios en instancia.

## Zero Trust principios

1. **Verificar explicitamente** (identidad, dispositivo, contexto).
2. **Minimo privilegio** (micro-segmentacion, app-level).
3. **Asumir breach** (monitor continuo, no confiar en red interna).

| Legacy | Zero Trust |
|--------|------------|
| VPN = confianza interior | ZTNA por app |
| Perimetro red | Perimetro identidad |
| VLAN "confiable" | Policy dinamica |

## SASE / ZTNA

- **SASE:** SD-WAN + seguridad edge (FW, SWG, CASB, ZTNA).
- **ZTNA:** Tunel usuario-app; no red plana post-VPN.

## Heuristicas examen

| Pregunta | Senal | Respuesta |
|----------|-------|-----------|
| Bucket S3 expuesto | CSPM + bucket policy | Bloquear public access |
| BYOD sin postura | NAC / MDM + ZTNA | No solo VPN |
| Microservicios este-oeste | mTLS + mesh policy | No solo perimeter FW |
| "Confiar VLAN empleados" | Anti-patron ZT | Segmentar y verificar cada flujo |

## Distractores comunes

- "Zero Trust producto unico" -> es **estrategia + arquitectura**.
- Mover a SaaS sin CASB -> pierde visibilidad shadow IT.
