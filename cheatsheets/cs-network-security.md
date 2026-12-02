# Cheatsheet -- Seguridad de red (CAS-005)

Dominios 2.3, 3.3, 4.x ops.

## Segmentacion

| Control | Funcion |
|---------|---------|
| VLAN | Aislamiento L2 logico |
| DMZ | Servicios publicos aislados |
| Micro-segmentation | Politicas este-oeste granulares |
| NAC | Postura antes de conectar |

## Dispositivos

| Dispositivo | Modo | Examen |
|-------------|------|--------|
| NGFW | L3-L7, app-ID | Politica app-aware |
| IDS | Detecta, copia trafico | No bloquea inline por defecto |
| IPS | Inline bloquea | Riesgo falso positivo corte |
| WAF | HTTP app layer | OWASP, no reemplaza patch |
| Proxy/SWG | Salida web filtrada | SSL inspection politica |

## DNS y email

| Control | Mitiga |
|---------|--------|
| SPF | Spoof origen SMTP |
| DKIM | Integridad mensaje |
| DMARC | Politica alineacion + reportes |
| DNSSEC | Integridad respuestas DNS |
| DoH/DoT | Privacidad consultas (no sustituye DNSSEC) |

## Wireless

- WPA3 > WPA2; deshabilitar WEP.
- Rogue AP / evil twin: surveys, 802.1X, cliente cert.

## TLS troubleshooting

| Problema | Causa |
|----------|-------|
| Cert name mismatch | CN/SAN incorrecto |
| Expired | Renovacion fallida |
| Weak cipher | Politica servidor antigua |

## Protocolos OT (solo concepto)

- Purdue: niveles IT/OT separados.
- **Disponibilidad** OT > parche agresivo; compensating controls.

## DDoS capas

| Capa | Tipo | Mitigacion |
|------|------|------------|
| L3/L4 | Volumetric / SYN | ISP scrub, CDN |
| L7 | HTTP flood | WAF, challenge |

## Heuristicas

| Escenario | Respuesta |
|-----------|-----------|
| ARP spoof LAN | DAI, priv VLAN, segmentar |
| MITM Wi-Fi publico | VPN corporativo o ZTNA, no login bancario |
| Puertos admin expuestos | Bastion, jump host, no SSH internet raw |
| Email dominio falsificado | SPF+DKIM+DMARC p=reject gradual |

## Distractores

- Confundir **port scan** con **lateral movement** (este requiere acceso previo).
- Firewall solo perimetro sin este-oeste en data center moderno.
