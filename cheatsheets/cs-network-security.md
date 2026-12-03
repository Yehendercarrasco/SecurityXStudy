# Cheatsheet -- Seguridad de red (CAS-005)

Dominios 2.3, 3.3, 4.x ops. Sirve para elegir el control de red adecuado y reconocer su error típico.

## Segmentación {#segmentacion}

La tabla dice qué aporta cada forma de separar la red.

| Control | Función |
|---------|---------|
| VLAN | Aislamiento lógico en L2 |
| DMZ | Aísla los servicios públicos |
| Micro-segmentation | Políticas este-oeste granulares |
| NAC | Comprueba la postura antes de conectar |

## Dispositivos

Cada dispositivo vigila de una forma distinta; la última columna es lo que el examen suele preguntar.

| Dispositivo | Modo | Examen |
|-------------|------|--------|
| NGFW | L3-L7, app-ID | Política app-aware |
| IDS | Detecta sobre una copia del tráfico | No bloquea inline por defecto |
| IPS | Inline, bloquea | Un falso positivo corta tráfico legítimo |
| WAF | Capa de aplicación HTTP | OWASP; no reemplaza el patch |
| Proxy/SWG | Filtra la salida web | SSL inspection según política |

## DNS y email

Cada control de la tabla protege contra un ataque concreto de suplantación o espionaje.

| Control | Mitiga |
|---------|--------|
| SPF | Spoof del origen SMTP |
| DKIM | Integridad del mensaje |
| DMARC | Política de alineación + reportes |
| DNSSEC | Integridad de las respuestas DNS |
| DoH/DoT | Privacidad de las consultas (no sustituye DNSSEC) |

## Wireless

- WPA3 es mejor que WPA2, y WEP debe deshabilitarse.
- Contra un rogue AP o evil twin, usa surveys, 802.1X y certificado de cliente.

## TLS troubleshooting

Esta tabla relaciona el síntoma de TLS con su causa.

| Problema | Causa |
|----------|-------|
| Cert name mismatch | CN/SAN incorrecto |
| Expired | Falló la renovación |
| Weak cipher | Política antigua en el servidor |

## Protocolos OT (solo concepto)

- En Purdue, los niveles IT y OT quedan separados.
- En OT, la **disponibilidad** pesa más que un parche agresivo, así que se usan compensating controls.

## DDoS capas

Según la capa del ataque cambia la mitigación.

| Capa | Tipo | Mitigación |
|------|------|------------|
| L3/L4 | Volumetric / SYN | ISP scrub, CDN |
| L7 | HTTP flood | WAF, challenge |

## Heurísticas {#heuristicas}

Si reconoces el escenario, la segunda columna es la respuesta esperada.

| Escenario | Respuesta |
|-----------|-----------|
| ARP spoof en la LAN | DAI, private VLAN y segmentar |
| MITM en Wi-Fi público | VPN corporativa o ZTNA; no entrar al login bancario |
| Puertos admin expuestos | Bastion o jump host; no SSH crudo a internet |
| Email con dominio falsificado | SPF+DKIM+DMARC con p=reject de forma gradual |

## Distractores

- No confundas un **port scan** con **lateral movement**, que requiere acceso previo.
- Un firewall solo de perímetro, sin protección este-oeste, no basta en un data center moderno.
