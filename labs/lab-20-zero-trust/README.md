# Lab 20 — From VPN to Zero Trust

> [!KEY] En una frase
> Una empresa logística híbrida (ficticia) sufrió un movimiento lateral: un atacante entró con las credenciales de un empleado por la SSL VPN y desde ahí vio media red interna. Te toca dirigir la migración hacia Zero Trust. En el examen, Zero Trust no es una lista de productos sino un cambio de lógica: nada es de confianza por estar «dentro», y cada petición se evalúa con su contexto. Al terminar sabrás analizar el movimiento lateral, depurar el inventario, asignar los papeles PE/PA/PEP, evaluar peticiones con contexto, diseñar microsegmentación, validar tokens entre APIs, elegir SASE para las sucursales y ordenar la hoja de ruta. **Duración:** ~55 min · **Objetivos CAS-005:** 2.6 y 2.5.

## Qué practicas

- Explicarás qué principio de **NIST SP 800-207** rompe una VPN de acceso a red: el acceso por recurso y por sesión.
- Construirás el **inventario de activos** cruzando CMDB y datos de red, y elegirás una **identidad de dispositivo** fuerte.
- Identificarás **policy engine, policy administrator y policy enforcement point** y las fuentes de señal en una solución real.
- Aplicarás una política con contexto: **context-based reauthentication** (*step-up*) y **continuous authorization**.
- Diseñarás **microsegmentación** a partir de flow logs y elegirás cómo aplicarla en entornos híbridos.
- Validarás tokens entre servicios (**API integration and validation**): audiencia y scopes.
- Elegirás **SASE** (SD-WAN + SSE) para sucursales y leerás una política de **data perimeter**.
- Ordenarás una **hoja de ruta** de migración según NIST SP 800-207 §7.3 y el **CISA ZTMM**.

## Formato

El lab tiene 13 pasos con artefactos: logs de VPN y firewall, la CMDB, DHCP/NAC, políticas YAML y JSON, flow logs, la configuración de un autorizador JWT y un informe WAN. Hay cinco tipos de tarea: selección única, selección múltiple, respuesta corta, emparejar y ordenar. Los enunciados están en inglés, como en el examen, y las pistas y explicaciones en español.

## Conceptos previos

Estos apartados de la semana 6 desarrollan cada idea del lab, desde el principio de Zero Trust hasta SASE.

- [Zero Trust y NIST SP 800-207](../../semana-06-arch-cloud-zt/teoria.md#zero-trust)
- [Continuous authorization y context-based reauthentication](../../semana-06-arch-cloud-zt/teoria.md#continuous-authorization)
- [Segmentación, microsegmentación, VPN y ZTNA](../../semana-06-arch-cloud-zt/teoria.md#zt-network)
- [API integration and validation](../../semana-06-arch-cloud-zt/teoria.md#zt-api)
- [Asset identification and management](../../semana-06-arch-cloud-zt/teoria.md#asset-management)
- [Security boundaries: data perimeters y secure zones](../../semana-06-arch-cloud-zt/teoria.md#security-boundaries)
- [Deperimeterization: SASE, SD-WAN y SDN](../../semana-06-arch-cloud-zt/teoria.md#deperimeterization)

## Abrir el lab

[Lab 20 — From VPN to Zero Trust](index.html)
