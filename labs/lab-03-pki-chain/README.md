# Lab 03 — Enterprise PKI end to end

> [!KEY] En pocas palabras
> **Altamira Logistics** emite certificados desde una PKI de un solo nivel, con una raíz online que firma todo directamente. Si esa raíz se compromete, hay que desconfiar de cada certificado de la empresa a la vez. En este lab la sustituyes por una jerarquía de **dos niveles** y la llevas a producción: lees extensiones reales, diagnosticas una cadena incompleta, eliges la estrategia de revocación, corriges una plantilla peligrosa, planificas la sustitución de una CA emisora y automatizas con ACME. En el examen, la PKI aparece una y otra vez porque mezcla diseño y troubleshooting. Las salidas de `openssl` proceden de una PKI de laboratorio real. Escenario y preguntas en inglés, retroalimentación en español.

- **Objetivos CAS-005:** 2.4 (PKI architecture) y 3.3 (troubleshooting de infraestructura: cadenas y certificados).
- **Duración:** unos 45 minutos, con 12 pasos y tareas de tipo single, multi, match, order e input.
- **Abrir el lab:** [index.html](index.html)

## Qué practicas

- Detectarás los riesgos de una raíz online que emite directamente y diseñarás el **2-tier**, con raíz offline, emisoras, RA, OCSP y CDP/AIA.
- Fijarás **Basic Constraints** (`pathlen:0`) y **Name Constraints** en el certificado de la emisora.
- Leerás **SAN, Key Usage, EKU, CDP y AIA** en la salida de `openssl x509 -text`.
- Diagnosticarás `verify error:num=20` con `openssl s_client` y lo corregirás con un **fullchain**.
- Elegirás entre **CRL, OCSP, OCSP stapling y certificados de vida corta** según el caso, e interpretarás una respuesta OCSP grapada.
- Romperás el patrón **ESC1** en una plantilla de AD CS sin perder funcionalidad.
- Ordenarás la **sustitución de una CA emisora**, resolverás un fallo de **ACME** con wildcards y usarás **CT** y **CAA**.

## Conceptos previos

Si la cadena de confianza todavía te suena difusa, empieza por el primer enlace.

- [Cadena de confianza y revocación (semana 01)](../../semana-01-fundamentos/teoria-cripto-pki.md#cadena-de-confianza)
- [CA vs RA y jerarquías](../../semana-05-arch-access/teoria.md#ca-ra)
- [Certificate templates](../../semana-05-arch-access/teoria.md#templates)
- [Certificate extensions](../../semana-05-arch-access/teoria.md#extensions)
- [OCSP stapling](../../semana-05-arch-access/teoria.md#ocsp-stapling)
- [Deployment and integration approach](../../semana-05-arch-access/teoria.md#pki-deployment)

## Para ir más allá (opcional, en tu equipo)

Puedes reproducir los artefactos con OpenSSL 3.x: crea una raíz y una emisora con las extensiones del paso 3, levanta `openssl s_server -cert leaf.pem -key leaf.key` sin la intermedia y prueba `openssl s_client -connect localhost:4433 -CAfile root.pem`; luego añade `-cert_chain issuing.pem` y `-status_file` con una respuesta generada por `openssl ocsp`.

- [ ] Completa el lab y apunta los pasos que fallaste en tu error log.
- [ ] Repite el lab sin pistas al final de la semana, con el objetivo de llegar a ≥ 85 %.
