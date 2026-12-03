# Cheatsheet -- GRC y frameworks (CAS-005)

Referencia densa. Dominio 1. Sirve para distinguir documentos, marcos y conceptos de riesgo.

## Jerarquía documental {#jerarquia-documental}

La tabla ordena los cuatro tipos de documento según lo obligatorios que son y quién los aprueba.

| Nivel | Propósito | Quién aprueba | Examen |
|-------|-----------|---------------|--------|
| Policy | Dirección de alto nivel, obligatorio | Dirección / CISO | "Qué debe hacer la org" |
| Standard | Requisito medible o técnico | Seguridad + arquitectura | Mandatorio y específico |
| Procedure | Pasos operativos | Equipo dueño del proceso | "Cómo ejecutar" |
| Guideline | Recomendación flexible | Asesor | Opcional, best practice |

**Heurística:** si preguntan por el "primer documento al crear un programa", la respuesta es **policy**. Si preguntan por los "pasos para parchear", es un **procedure**. Si preguntan por la "longitud mínima de clave", es un **standard**.

**Distractor típico:** confundir **standard** con **guideline**, porque este último no es mandatorio.

## Marcos comparados

Cuando el enunciado nombra un marco, esta tabla dice si certifica y para qué se usa en el examen.

| Marco | Foco | Certificación | Uso examen |
|-------|------|---------------|------------|
| NIST CSF | Ciclo de vida ciber | No (marco) | Funciones I-P-D-R-R |
| ISO 27001 | SGSI + riesgo | Sí (audit) | ISMS, Anexo A |
| COBIT | Gobierno de TI | No | Métricas negocio-IT |
| ITIL | Servicios de IT | No | Incidente y cambio |
| CIS Controls | Controles priorizados | No | IG1 como mínimo viable |
| PCI DSS | Datos de tarjeta | Evalúa un QSA | Segmentación del CDE |
| SOC 2 | Confianza en el servicio | Informe de un CPA | Type II = operación |
| GDPR | Privacidad en la UE | Regulación | DPO, bases legales |

## NIST CSF rápido {#nist-csf-rapido}

Cada función del CSF responde a una pregunta, y los controles de ejemplo te ayudan a ubicar el escenario.

| Función | Pregunta clave | Controles ejemplo |
|---------|----------------|-------------------|
| Identify | ¿Qué tenemos y qué riesgo corre? | Inventario, BIA, asset mgmt |
| Protect | ¿Cómo lo defendemos? | IAM, training, segmentación |
| Detect | ¿Sabemos cuándo pasa algo? | SIEM, IDS, anomalías |
| Respond | ¿Qué hacemos al detectar? | IR playbook, comunicación |
| Recover | ¿Volvemos a la normalidad? | DR, backups, lecciones |

## Riesgo

Esta tabla separa términos de riesgo que el examen intercambia a propósito.

| Término | Significado | Trampa examen |
|---------|-------------|---------------|
| Risk appetite | Riesgo total que acepta la org | No es lo mismo que la tolerancia |
| Risk tolerance | Variación aceptable por categoría | Más granular que el appetite |
| Transfer | Seguro, outsource | Reduce el impacto financiero, no siempre el técnico |
| Accept | Se acepta sin más control, y queda documentado | Requiere aprobación si supera la tolerancia |
| BIA | Impacto de una parada | Alimenta RTO/RPO; no es lo mismo que un risk assessment |

## AI governance (1.5)

- Mantén un inventario de modelos, versiones y datos de entrenamiento.
- Los riesgos son poisoning, inversion, membership, sesgo y supply chain de las API de IA.
- La **primera acción** en un escenario de IA es el gobierno y la evaluación de riesgo, no "desplegar más ML".

## Escenarios rápidos {#escenarios-rapidos}

| Escenario | Mejor respuesta |
|-----------|-----------------|
| El auditor pide evidencia del control X | Recolectar logs, tickets y configs (compliance) |
| Nuevo regulador sectorial | Gap analysis contra el marco actual y actualizar el standard |
| El board pide lenguaje de negocio | COBIT / FAIR / KPI y KRIs, no el detalle técnico de Snort |
