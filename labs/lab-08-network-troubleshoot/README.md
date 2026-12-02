# Lab 08 — NOC escalations: network infrastructure troubleshooting

> [!KEY] En una frase
> Eres el ingeniero de seguridad de red de nivel 3 de una empresa logística (ficticia) y resuelves diez tickets escalados por el NOC tras una ventana de mantenimiento: lees el artefacto, encuentras la causa raíz y eliges el arreglo que no degrada la seguridad. **Duración:** ~55 min · **Objetivo CAS-005:** 3.3.

## Qué practicas

- Detectar **configuration drift** con un diff contra la golden config y el calendario de cambios.
- Leer `show vlan brief` y `show interfaces trunk` y corregir un **trunk** sin provocar una caída mayor.
- Interpretar un log de **IKEv2** (`NO_PROPOSAL_CHOSEN`) y arreglar un túnel sin rebajar el concentrador.
- Diagnosticar un **PMTUD black hole** con pings DF y calcular el **MSS** correcto.
- Encontrar una regla **sombreada** en los contadores de una ACL y reordenarla.
- Cerrar unas **zone transfers** abiertas con TSIG a partir de un `dig AXFR` real.
- Diagnosticar **TLS** con `openssl s_client` y clasificar errores de certificado, versión y *cipher mismatch*.
- Afinar un **falso positivo** del IDS sin crear un punto ciego.
- Ordenar la respuesta a un **DDoS** en curso a partir de datos de flujo.

## Formato

10 pasos (un ticket por paso) con artefactos realistas: diff de configuración, salidas `show` de Cisco, log de strongSwan, pings con DF, `dig AXFR` y `named.conf`, `openssl s_client`, eventos `eve.json` de Suricata y un resumen de NetFlow. Cinco tipos de tarea: selección única, selección múltiple, respuesta corta, emparejar y ordenar. Enunciados en inglés, como en el examen; pistas, explicaciones y debriefs en español.

## Conceptos previos

- [Configuration drift](../../semana-08-eng-network-hw/teoria.md#config-drift) y [switching errors](../../semana-08-eng-network-hw/teoria.md#switching-errors)
- [VPN/tunnel errors: fases de IKE, NAT-T, MTU y MSS](../../semana-08-eng-network-hw/teoria.md#vpn-errors)
- [Network ACL issues](../../semana-08-eng-network-hw/teoria.md#acl)
- [Zone transfers](../../semana-08-eng-network-hw/teoria.md#zone-transfers)
- [TLS errors y cipher mismatch](../../semana-08-eng-network-hw/teoria.md#tls-errors)
- [IPS/IDS issues](../../semana-08-eng-network-hw/teoria.md#ids-ips) y [DoS/DDoS](../../semana-08-eng-network-hw/teoria.md#ddos)

## Abrir el lab

[Lab 08 — NOC escalations](index.html)
