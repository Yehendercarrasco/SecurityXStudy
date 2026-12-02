# Lab 12 — Securing a water treatment plant

> [!KEY] En una frase
> Revisas la seguridad de una planta potabilizadora ficticia: ubicas activos en el modelo Purdue, encuentras un flujo que rompe la IDMZ, proteges una HMI que no se puede actualizar, eliges monitoreo pasivo, rediseñas el acceso remoto del proveedor, defiendes la independencia del SIS, eliges un unidirectional gateway, revisas un registro de cambios de setpoints y decides la primera respuesta. **Duración:** ~50 min · **Objetivo CAS-005:** 3.5.

## Qué practicas

- Ubicar sensores, PLC, HMI, historian, mirror y jump host en los niveles del **modelo Purdue** y en la **industrial DMZ**.
- Detectar en un resumen de sesiones de firewall el flujo que atraviesa de IT a OT sin pasar por la DMZ.
- Elegir **controles compensatorios** para *unsupported software* que el fabricante exige (zona propia, allowlisting, hardening).
- Decidir entre escaneo activo y **monitoreo pasivo** cuando la disponibilidad manda.
- Ordenar un **acceso remoto de proveedor** con ticket, MFA en la IDMZ, acceso JIT, supervisión y cierre verificado.
- Equilibrar **safety** y security: independencia del SIS y monitoreo en solo lectura.
- Elegir un **unidirectional gateway** para datos que solo deben salir de OT.
- Leer un registro de cambios de setpoints, identificar el cambio sospechoso y priorizar la **respuesta en OT** (primero, el estado seguro del proceso).

## Formato

10 pasos con artefactos (inventario de activos, sesiones de firewall, información de una HMI, registro de auditoría de setpoints) y cinco tipos de tarea: emparejar, selección única, selección múltiple, ordenar y respuesta corta. Enunciados en inglés, como en el examen; pistas y explicaciones en español.

## Conceptos previos

- [Operational technology y sus componentes](../../semana-08-eng-network-hw/teoria-hardware-ot.md#ot)
- [Modelo Purdue y DMZ industrial](../../semana-08-eng-network-hw/teoria-hardware-ot.md#purdue)
- [ISA/IEC 62443: zones and conduits](../../semana-08-eng-network-hw/teoria-hardware-ot.md#iec-62443)
- [Safety, monitoreo pasivo y unidirectional gateways](../../semana-08-eng-network-hw/teoria-hardware-ot.md#ot-safety)
- [Acceso remoto seguro para proveedores](../../semana-08-eng-network-hw/teoria-hardware-ot.md#ot-remote-access)
- [Protocolos industriales y controles compensatorios](../../semana-08-eng-network-hw/teoria-hardware-ot.md#ot-protocols)
- [Sistemas legacy](../../semana-08-eng-network-hw/teoria-hardware-ot.md#legacy)

## Abrir el lab

[Lab 12 — Securing a water treatment plant](index.html)
