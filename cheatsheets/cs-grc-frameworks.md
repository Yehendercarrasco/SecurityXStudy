# Cheatsheet -- GRC y frameworks (CAS-005)

Referencia densa. Texto en espanol ASCII. Dominio 1.

## Jerarquia documental

| Nivel | Proposito | Quien aprueba | Examen |
|-------|-----------|---------------|--------|
| Policy | Direccion de alto nivel, obligatorio | Direccion / CISO | "Que debe hacer la org" |
| Standard | Requisito medible/tecnico | Seguridad + arquitectura | Mandatorio, especifico |
| Procedure | Pasos operativos | Equipo dueno del proceso | "Como ejecutar" |
| Guideline | Recomendacion flexible | Asesor | Opcional, best practice |

**Heuristica:** Si preguntan "primer documento al crear programa" -> **policy**. Si "pasos para parchear" -> **procedure**. Si "longitud minima de clave" -> **standard**.

**Distractor tipico:** Confundir **standard** con **guideline** (este ultimo no es mandatorio).

## Marcos comparados

| Marco | Foco | Certificacion | Uso examen |
|-------|------|---------------|------------|
| NIST CSF | Ciclo de vida ciber | No (marco) | Funciones I-P-D-R-R |
| ISO 27001 | SMS + riesgo | Si (audit) | ISMS, Anexo A |
| COBIT | Gobierno TI | No | Metricas negocio-IT |
| ITIL | Servicios IT | No | Incidente/cambio |
| CIS Controls | Controles priorizados | No | IG1 minimo viable |
| PCI DSS | Datos tarjeta | Assess QSAC | Segmentacion CDE |
| SOC 2 | Confianza servicio | Informe CPA | Type II = operacion |
| GDPR | Privacidad UE | Regulacion | DPO, bases legales |

## NIST CSF rapido

| Funcion | Pregunta clave | Controles ejemplo |
|---------|----------------|-------------------|
| Identify | Que tenemos y que riesgo? | Inventario, BIA, asset mgmt |
| Protect | Como lo defendemos? | IAM, training, segmentacion |
| Detect | Sabemos cuando pasa algo? | SIEM, IDS, anomalias |
| Respond | Que hacemos al detectar? | IR playbook, comunicacion |
| Recover | Volvemos a lo normal? | DR, backups, lecciones |

## Riesgo

| Termino | Significado | Trampa examen |
|---------|-------------|---------------|
| Risk appetite | Riesgo total aceptable org | No es lo mismo que tolerancia |
| Risk tolerance | Variacion aceptable por categoria | Mas granular que appetite |
| Transfer | Seguro, outsource | Reduce impacto financiero, no siempre tecnico |
| Accept | Sin mas control; documentado | Requiere aprobacion si sobre tolerancia |
| BIA | Impacto de parada | Alimenta RTO/RPO; no es lo mismo que risk assess |

## AI governance (1.5)

- Inventario de modelos, versiones, datos de entrenamiento.
- Riesgos: poisoning, inversion, membership, sesgo, supply chain API AI.
- **Primera accion** en escenario AI: gobierno y evaluacion de riesgo, no "desplegar mas ML".

## Escenarios rapidos

| Escenario | Mejor respuesta |
|-----------|-----------------|
| Auditor pide evidencia de control X | Recolectar logs, tickets, configs (compliance) |
| Nuevo regulador sectorial | Gap analysis vs marco actual, actualizar standard |
| Board pide lenguaje negocio | COBIT / FAIR / KPI KRIs, no detalle tecnico Snort |
