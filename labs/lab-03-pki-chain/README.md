# Lab 03 — Enterprise PKI end to end

> [!KEY] En pocas palabras
> Sustituyes la PKI de un solo nivel de **Altamira Logistics** por una jerarquía de **dos niveles** y la llevas a producción: lees extensiones reales, diagnosticas una cadena incompleta, eliges la estrategia de revocación, corriges una plantilla peligrosa, planificas la sustitución de una CA emisora y automatizas con ACME. Las salidas de `openssl` proceden de una PKI de laboratorio real. Escenario y preguntas en inglés, retroalimentación en español.

- **Objetivos CAS-005:** 2.4 (PKI architecture) y 3.3 (troubleshooting de infraestructura: cadenas y certificados).
- **Duración:** unos 45 minutos · 12 pasos · tareas de tipo single, multi, match, order e input.
- **Abrir el lab:** [index.html](index.html)

## Qué practicas

- Detectar los riesgos de una raíz online que emite directamente y diseñar el **2-tier** (raíz offline, emisoras, RA, OCSP, CDP/AIA).
- Fijar **Basic Constraints** (`pathlen:0`) y **Name Constraints** en el certificado de la emisora.
- Leer **SAN, Key Usage, EKU, CDP y AIA** en la salida de `openssl x509 -text`.
- Diagnosticar `verify error:num=20` con `openssl s_client` y corregirlo con un **fullchain**.
- Elegir entre **CRL, OCSP, OCSP stapling y certificados de vida corta** según el caso, e interpretar una respuesta OCSP grapada.
- Romper el patrón **ESC1** en una plantilla de AD CS sin perder funcionalidad.
- Ordenar la **sustitución de una CA emisora** y resolver un fallo de **ACME** con wildcards; usar **CT** y **CAA**.

## Conceptos previos

- [Cadena de confianza y revocación (semana 01)](../../semana-01-fundamentos/teoria-cripto-pki.md#cadena-de-confianza)
- [CA vs RA y jerarquías](../../semana-05-arch-access/teoria.md#ca-ra)
- [Certificate templates](../../semana-05-arch-access/teoria.md#templates)
- [Certificate extensions](../../semana-05-arch-access/teoria.md#extensions)
- [OCSP stapling](../../semana-05-arch-access/teoria.md#ocsp-stapling)
- [Deployment and integration approach](../../semana-05-arch-access/teoria.md#pki-deployment)

## Para ir más allá (opcional, en tu equipo)

Puedes reproducir los artefactos con OpenSSL 3.x: crea una raíz y una emisora con las extensiones del paso 3, levanta `openssl s_server -cert leaf.pem -key leaf.key` sin la intermedia y prueba `openssl s_client -connect localhost:4433 -CAfile root.pem`; luego añade `-cert_chain issuing.pem` y `-status_file` con una respuesta generada por `openssl ocsp`.

- [ ] Completa el lab y apunta los pasos fallados en tu error log.
- [ ] Repite el lab sin pistas al final de la semana: objetivo ≥ 85 %.
