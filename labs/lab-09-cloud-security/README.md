# Lab 09 — Cloud account security audit

> [!KEY] En una frase
> Auditas la cuenta AWS de producción de un hospital (ficticio) antes de una auditoría SOC 2 Type II: mides una exposición de datos real en los logs, corriges IAM, Terraform y contenedores, investigas un SSRF contra el metadata service y eliges el modelo de claves. **Duración:** ~55 min · **Objetivos CAS-005:** 2.5 (y 4.2 para el SSRF).

## Qué practicas

- Delimitar el alcance de una auditoría con el **shared responsibility model** (IaaS, PaaS, SaaS).
- Leer políticas de S3 y **server access logs** para medir una *data exposure* y contenerla con un guardrail de cuenta.
- Aplicar **least privilege** a un rol de CI a partir de su actividad real.
- Detectar secretos en el **state de Terraform** y diagnosticar **configuration drift** en un `terraform plan`.
- Endurecer un **Dockerfile** y elegir controles de **Kubernetes** (RBAC, Pod Security Admission, NetworkPolicy, cifrado de etcd, firma de imágenes).
- Reconocer un **SSRF** contra el metadata service y forzar **IMDSv2**.
- Elegir entre claves *provider-managed*, **CMK**, BYOK y HYOK.
- Responder a hallazgos de **shadow IT** y clasificar controles en **proactive, preventative, detective** y corrective.

## Formato

14 pasos con artefactos reales (salidas de AWS CLI, logs de S3 y de un servidor web, eventos de CloudTrail, un state de Terraform, un Dockerfile, un informe de CASB) y cinco tipos de tarea: selección única, selección múltiple, respuesta corta, emparejar y ordenar. Enunciados en inglés, como en el examen; pistas y explicaciones en español.

## Conceptos previos

- [Shared responsibility model](../../semana-06-arch-cloud-zt/teoria.md#shared-responsibility)
- [CASB y shadow IT](../../semana-06-arch-cloud-zt/teoria.md#casb)
- [Terraform y CI/CD](../../semana-06-arch-cloud-zt/teoria.md#terraform)
- [Container security y Kubernetes](../../semana-06-arch-cloud-zt/teoria.md#containers)
- [Encryption keys](../../semana-06-arch-cloud-zt/teoria.md#encryption-keys)
- [Cloud data security e IMDSv2](../../semana-06-arch-cloud-zt/teoria.md#imds)
- [Cloud control strategies](../../semana-06-arch-cloud-zt/teoria.md#control-strategies)

## Abrir el lab

[Lab 09 — Cloud account security audit](index.html)
