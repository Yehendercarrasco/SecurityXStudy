# Lab 12 — Securing a water treatment plant

> [!KEY] En una frase
> En una planta potabilizadora ficticia, un error de seguridad no solo filtra datos: puede alterar la dosis de cloro de un depósito. Por eso en OT las reglas cambian: primero la seguridad física y la disponibilidad, y solo después la confidencialidad. El examen pregunta por ese cambio de prioridades, y aquí lo vives revisando la planta. Al terminar sabrás ubicar activos en el modelo Purdue, encontrar un flujo que rompe la IDMZ, proteger una HMI que no se puede actualizar, elegir monitoreo pasivo, rediseñar el acceso remoto del proveedor, defender la independencia del SIS, elegir un unidirectional gateway, revisar un registro de cambios de setpoints y decidir la primera respuesta. **Duración:** ~50 min · **Objetivo CAS-005:** 3.5.

## Qué practicas

- Ubicarás sensores, PLC, HMI, historian, mirror y jump host en los niveles del **modelo Purdue** y en la **industrial DMZ**.
- Detectarás en un resumen de sesiones de firewall el flujo que atraviesa de IT a OT sin pasar por la DMZ.
- Elegirás **controles compensatorios** para *unsupported software* que el fabricante exige: zona propia, allowlisting y hardening.
- Decidirás entre escaneo activo y **monitoreo pasivo** cuando manda la disponibilidad.
- Ordenarás un **acceso remoto de proveedor** con ticket, MFA en la IDMZ, acceso JIT, supervisión y cierre verificado.
- Equilibrarás **safety** y security: independencia del SIS y monitoreo en solo lectura.
- Elegirás un **unidirectional gateway** para datos que solo deben salir de OT.
- Leerás un registro de cambios de setpoints, identificarás el cambio sospechoso y priorizarás la **respuesta en OT**, empezando por el estado seguro del proceso.

## Formato

El lab tiene 10 pasos con artefactos: un inventario de activos, sesiones de firewall, información de una HMI y el registro de auditoría de setpoints. Hay cinco tipos de tarea: emparejar, selección única, selección múltiple, ordenar y respuesta corta. Los enunciados están en inglés, como en el examen, y las pistas y explicaciones en español.

## Conceptos previos

Estos apartados de la semana 8 son el mapa de la planta que vas a revisar.

- [Operational technology y sus componentes](../../semana-08-eng-network-hw/teoria-hardware-ot.md#ot)
- [Modelo Purdue y DMZ industrial](../../semana-08-eng-network-hw/teoria-hardware-ot.md#purdue)
- [ISA/IEC 62443: zones and conduits](../../semana-08-eng-network-hw/teoria-hardware-ot.md#iec-62443)
- [Safety, monitoreo pasivo y unidirectional gateways](../../semana-08-eng-network-hw/teoria-hardware-ot.md#ot-safety)
- [Acceso remoto seguro para proveedores](../../semana-08-eng-network-hw/teoria-hardware-ot.md#ot-remote-access)
- [Protocolos industriales y controles compensatorios](../../semana-08-eng-network-hw/teoria-hardware-ot.md#ot-protocols)
- [Sistemas legacy](../../semana-08-eng-network-hw/teoria-hardware-ot.md#legacy)

## Abrir el lab

[Lab 12 — Securing a water treatment plant](index.html)
