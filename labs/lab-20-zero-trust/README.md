# Lab 20 — From VPN to Zero Trust

> [!KEY] En una frase
> Diriges la migración de una empresa logística híbrida (ficticia) desde una SSL VPN hacia Zero Trust: analizas un movimiento lateral, depuras el inventario, asignas papeles PE/PA/PEP, evalúas peticiones con contexto, diseñas microsegmentación, validas tokens entre APIs, eliges SASE para las sucursales y ordenas la hoja de ruta. **Duración:** ~55 min · **Objetivos CAS-005:** 2.6 y 2.5.

## Qué practicas

- Explicar qué principio de **NIST SP 800-207** rompe una VPN de acceso a red (acceso por recurso y por sesión).
- Construir el **inventario de activos** cruzando CMDB y datos de red, y elegir una **identidad de dispositivo** fuerte.
- Identificar **policy engine, policy administrator y policy enforcement point** y las fuentes de señal en una solución real.
- Aplicar una política con contexto: **context-based reauthentication** (*step-up*) y **continuous authorization**.
- Diseñar **microsegmentación** a partir de flow logs y elegir cómo aplicarla en entornos híbridos.
- Validar tokens entre servicios (**API integration and validation**: audiencia y scopes).
- Elegir **SASE** (SD-WAN + SSE) para sucursales y leer una política de **data perimeter**.
- Ordenar una **hoja de ruta** de migración según NIST SP 800-207 §7.3 y el **CISA ZTMM**.

## Formato

13 pasos con artefactos (logs de VPN y firewall, CMDB, DHCP/NAC, políticas YAML y JSON, flow logs, configuración de un autorizador JWT, informe WAN) y cinco tipos de tarea: selección única, selección múltiple, respuesta corta, emparejar y ordenar. Enunciados en inglés, como en el examen; pistas y explicaciones en español.

## Conceptos previos

- [Zero Trust y NIST SP 800-207](../../semana-06-arch-cloud-zt/teoria.md#zero-trust)
- [Continuous authorization y context-based reauthentication](../../semana-06-arch-cloud-zt/teoria.md#continuous-authorization)
- [Segmentación, microsegmentación, VPN y ZTNA](../../semana-06-arch-cloud-zt/teoria.md#zt-network)
- [API integration and validation](../../semana-06-arch-cloud-zt/teoria.md#zt-api)
- [Asset identification and management](../../semana-06-arch-cloud-zt/teoria.md#asset-management)
- [Security boundaries: data perimeters y secure zones](../../semana-06-arch-cloud-zt/teoria.md#security-boundaries)
- [Deperimeterization: SASE, SD-WAN y SDN](../../semana-06-arch-cloud-zt/teoria.md#deperimeterization)

## Abrir el lab

[Lab 20 — From VPN to Zero Trust](index.html)
