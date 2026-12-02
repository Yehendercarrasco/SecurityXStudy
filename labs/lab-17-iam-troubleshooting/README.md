# Lab 17 — IAM help desk

> [!KEY] En una frase
> Atiendes la cola de tickets de identidad de una empresa ficticia (Northwind Retail): diagnosticas errores de Kerberos, SAML, OIDC, MFA, 802.1X y políticas de AWS a partir de artefactos reales, y cierras con la respuesta y la prevención en el endpoint. **Duración:** ~60 min · **Objetivos CAS-005:** 3.1 y 3.2.

## Qué practicas

- Leer el evento **4769** y el código **0x25** (clock skew), calcular el exceso sobre la tolerancia de 5 minutos y localizar un **SPN duplicado** con `setspn -X`.
- Depurar una **assertion SAML** (NotOnOrAfter y Audience) y un error de **redirect_uri** en OIDC.
- Clasificar errores de validación de **JWT** (kid, aud, exp, scope, iss) y distinguir 401 de 403.
- Reconocer una ráfaga de **MFA fatigue** en un log del IdP y decidir la respuesta.
- Interpretar un log de RADIUS con **EAP-TLS** y un certificado de cliente caducado.
- Corregir una **trust policy** de AWS (Principal y Action) y entender el orden explicit deny > allow.
- Mapear evidencias de endpoint (Sysmon, 4624, 1102, 4728, 4104) a **TTPs** y técnicas de ATT&CK.
- Ordenar la **respuesta a incidente** en un equipo comprometido y elegir controles preventivos (allow-list, EPM + LAPS, Credential Guard).

## Formato

13 tickets con artefactos (eventos de Windows, XML de SAML, JSON de registro OIDC, logs de gateway, debug de FreeRADIUS, política de AWS, Sysmon) y cinco tipos de tarea: selección única, selección múltiple, respuesta corta, emparejar y ordenar. Enunciados en inglés, como en el examen; pistas y explicaciones en español.

## Conceptos previos

- [Kerberos desde el punto de vista del administrador](../../semana-07-eng-iam/teoria.md#kerberos)
- [Troubleshooting de SAML](../../semana-07-eng-iam/teoria.md#saml-ts)
- [Troubleshooting de OAuth y OIDC](../../semana-07-eng-iam/teoria.md#oidc-ts)
- [MFA, bucles de SSO y SAE](../../semana-07-eng-iam/teoria.md#mfa)
- [IEEE 802.1X y EAP](../../semana-07-eng-iam/teoria.md#dot1x)
- [Cloud IAM: políticas de acceso y de confianza](../../semana-07-eng-iam/teoria.md#cloud-iam)
- [TTPs: fichas defensivas](../../semana-07-eng-iam/teoria.md#ttps)

## Abrir el lab

[Lab 17 — IAM help desk](index.html)
