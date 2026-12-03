# Lab 17 — IAM help desk

> [!KEY] En una frase
> Eres quien atiende la cola de tickets de identidad de una empresa ficticia (Northwind Retail): «no puedo entrar», «me pide el MFA todo el rato», «el Wi-Fi corporativo no me conecta». Cada queja esconde un error concreto en un protocolo distinto, y el examen te da el log y te pide la causa. Al terminar sabrás diagnosticar errores de Kerberos, SAML, OIDC, MFA, 802.1X y políticas de AWS a partir de artefactos reales, y cerrar el caso con la respuesta y la prevención en el endpoint. **Duración:** ~60 min · **Objetivos CAS-005:** 3.1 y 3.2.

## Qué practicas

- Leerás el evento **4769** y el código **0x25** (clock skew), calcularás el exceso sobre la tolerancia de 5 minutos y localizarás un **SPN duplicado** con `setspn -X`.
- Depurarás una **assertion SAML** (NotOnOrAfter y Audience) y un error de **redirect_uri** en OIDC.
- Clasificarás errores de validación de **JWT** (kid, aud, exp, scope, iss) y distinguirás 401 de 403.
- Reconocerás una ráfaga de **MFA fatigue** en un log del IdP y decidirás la respuesta.
- Interpretarás un log de RADIUS con **EAP-TLS** y un certificado de cliente caducado.
- Corregirás una **trust policy** de AWS (Principal y Action) y entenderás el orden explicit deny > allow.
- Mapearás evidencias de endpoint (Sysmon, 4624, 1102, 4728, 4104) a **TTPs** y técnicas de ATT&CK.
- Ordenarás la **respuesta a incidente** en un equipo comprometido y elegirás controles preventivos: allow-list, EPM + LAPS y Credential Guard.

## Formato

El lab tiene 13 tickets con artefactos: eventos de Windows, XML de SAML, JSON de registro OIDC, logs de gateway, el debug de FreeRADIUS, una política de AWS y Sysmon. Hay cinco tipos de tarea: selección única, selección múltiple, respuesta corta, emparejar y ordenar. Los enunciados están en inglés, como en el examen, y las pistas y explicaciones en español.

## Conceptos previos

Cada uno de estos apartados de la semana 7 corresponde a un tipo de ticket de la cola.

- [Kerberos desde el punto de vista del administrador](../../semana-07-eng-iam/teoria.md#kerberos)
- [Troubleshooting de SAML](../../semana-07-eng-iam/teoria.md#saml-ts)
- [Troubleshooting de OAuth y OIDC](../../semana-07-eng-iam/teoria.md#oidc-ts)
- [MFA, bucles de SSO y SAE](../../semana-07-eng-iam/teoria.md#mfa)
- [IEEE 802.1X y EAP](../../semana-07-eng-iam/teoria.md#dot1x)
- [Cloud IAM: políticas de acceso y de confianza](../../semana-07-eng-iam/teoria.md#cloud-iam)
- [TTPs: fichas defensivas](../../semana-07-eng-iam/teoria.md#ttps)

## Abrir el lab

[Lab 17 — IAM help desk](index.html)
