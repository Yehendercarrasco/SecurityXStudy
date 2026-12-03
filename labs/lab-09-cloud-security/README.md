# Lab 09 — Cloud account security audit

> [!KEY] En una frase
> Un hospital (ficticio) tiene que superar una auditoría SOC 2 Type II y te piden auditar antes su cuenta AWS de producción. En la nube, un solo bucket mal configurado o un rol con permisos de más basta para exponer datos de pacientes, y el examen lo sabe: casi todas sus preguntas de cloud parten de una configuración que parece normal y esconde un fallo. Al terminar sabrás medir una exposición de datos real en los logs, corregir IAM, Terraform y contenedores, investigar un SSRF contra el metadata service y elegir el modelo de claves adecuado. **Duración:** ~55 min · **Objetivos CAS-005:** 2.5 (y 4.2 para el SSRF).

## Qué practicas

- Delimitarás el alcance de una auditoría con el **shared responsibility model** (IaaS, PaaS, SaaS).
- Leerás políticas de S3 y **server access logs** para medir una *data exposure* y contenerla con un guardrail de cuenta.
- Aplicarás **least privilege** a un rol de CI a partir de su actividad real.
- Detectarás secretos en el **state de Terraform** y diagnosticarás **configuration drift** en un `terraform plan`.
- Endurecerás un **Dockerfile** y elegirás controles de **Kubernetes**: RBAC, Pod Security Admission, NetworkPolicy, cifrado de etcd y firma de imágenes.
- Reconocerás un **SSRF** contra el metadata service y forzarás **IMDSv2**.
- Elegirás entre claves *provider-managed*, **CMK**, BYOK y HYOK.
- Responderás a hallazgos de **shadow IT** y clasificarás controles en **proactive, preventative, detective** y corrective.

## Formato

El lab tiene 14 pasos con artefactos reales: salidas de AWS CLI, logs de S3 y de un servidor web, eventos de CloudTrail, un state de Terraform, un Dockerfile y un informe de CASB. Hay cinco tipos de tarea: selección única, selección múltiple, respuesta corta, emparejar y ordenar. Los enunciados están en inglés, como en el examen, y las pistas y explicaciones en español.

## Conceptos previos

Estos apartados de la semana 6 son la base de lo que vas a auditar.

- [Shared responsibility model](../../semana-06-arch-cloud-zt/teoria.md#shared-responsibility)
- [CASB y shadow IT](../../semana-06-arch-cloud-zt/teoria.md#casb)
- [Terraform y CI/CD](../../semana-06-arch-cloud-zt/teoria.md#terraform)
- [Container security y Kubernetes](../../semana-06-arch-cloud-zt/teoria.md#containers)
- [Encryption keys](../../semana-06-arch-cloud-zt/teoria.md#encryption-keys)
- [Cloud data security e IMDSv2](../../semana-06-arch-cloud-zt/teoria.md#imds)
- [Cloud control strategies](../../semana-06-arch-cloud-zt/teoria.md#control-strategies)

## Abrir el lab

[Lab 09 — Cloud account security audit](index.html)
