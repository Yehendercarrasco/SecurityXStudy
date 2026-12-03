# Lab 08 — NOC escalations: network infrastructure troubleshooting

> [!KEY] En una frase
> Después de una ventana de mantenimiento, el NOC de una empresa logística (ficticia) te escala diez tickets: una VPN que no levanta, un servicio que va a medias, una regla que no se aplica. Eres el ingeniero de seguridad de red de nivel 3, y el reto está en que el arreglo rápido casi siempre debilita la seguridad. Por eso el examen premia al que lee el artefacto, encuentra la causa raíz y elige la solución que no degrada nada. Al terminar sabrás hacerlo con diffs de configuración, salidas `show`, logs de VPN y TLS, listas de control de acceso y datos de flujo. **Duración:** ~55 min · **Objetivo CAS-005:** 3.3.

## Qué practicas

- Detectarás **configuration drift** con un diff contra la golden config y el calendario de cambios.
- Leerás `show vlan brief` y `show interfaces trunk` y corregirás un **trunk** sin provocar una caída mayor.
- Interpretarás un log de **IKEv2** (`NO_PROPOSAL_CHOSEN`) y arreglarás un túnel sin rebajar el concentrador.
- Diagnosticarás un **PMTUD black hole** con pings DF y calcularás el **MSS** correcto.
- Encontrarás una regla **sombreada** en los contadores de una ACL y la reordenarás.
- Cerrarás unas **zone transfers** abiertas con TSIG a partir de un `dig AXFR` real.
- Diagnosticarás **TLS** con `openssl s_client` y clasificarás errores de certificado, de versión y de *cipher mismatch*.
- Afinarás un **falso positivo** del IDS sin crear un punto ciego.
- Ordenarás la respuesta a un **DDoS** en curso a partir de datos de flujo.

## Formato

El lab tiene 10 pasos, uno por ticket, con artefactos realistas: un diff de configuración, salidas `show` de Cisco, un log de strongSwan, pings con DF, un `dig AXFR` y un `named.conf`, `openssl s_client`, eventos `eve.json` de Suricata y un resumen de NetFlow. Hay cinco tipos de tarea: selección única, selección múltiple, respuesta corta, emparejar y ordenar. Los enunciados están en inglés, como en el examen, y las pistas, explicaciones y debriefs en español.

## Conceptos previos

Estos apartados de la semana 8 cubren, uno a uno, los tickets que vas a resolver.

- [Configuration drift](../../semana-08-eng-network-hw/teoria.md#config-drift) y [switching errors](../../semana-08-eng-network-hw/teoria.md#switching-errors)
- [VPN/tunnel errors: fases de IKE, NAT-T, MTU y MSS](../../semana-08-eng-network-hw/teoria.md#vpn-errors)
- [Network ACL issues](../../semana-08-eng-network-hw/teoria.md#acl)
- [Zone transfers](../../semana-08-eng-network-hw/teoria.md#zone-transfers)
- [TLS errors y cipher mismatch](../../semana-08-eng-network-hw/teoria.md#tls-errors)
- [IPS/IDS issues](../../semana-08-eng-network-hw/teoria.md#ids-ips) y [DoS/DDoS](../../semana-08-eng-network-hw/teoria.md#ddos)

## Abrir el lab

[Lab 08 — NOC escalations](index.html)
