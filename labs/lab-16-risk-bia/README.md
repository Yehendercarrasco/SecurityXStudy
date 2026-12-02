# Lab 16 — Risk & BIA workshop

> [!KEY] Qué es este lab
> Un PBQ de 13 pasos en el que actúas como responsable de riesgos de **Harborview Health Partners**, una red sanitaria de EE. UU. con pagos con tarjeta y pacientes de telemedicina en Irlanda. Calculas riesgos en dinero, decides su tratamiento, validas la BIA, corriges backups y pruebas DR, y resuelves tres situaciones legales reales: un nuevo subprocessor, una carta de litigio y un portátil robado. Escenario y preguntas en inglés, como en el examen; retroalimentación en español.

- **Abrir el lab:** [index.html](index.html)
- **Duración:** unos 60 minutos.
- **Objetivos CAS-005:** **1.2** (risk management activities), **1.3** (compliance) y **1.1** (governance: excepciones y control mapping).

## Qué practicas

| Paso | Tarea | Tipo |
|---|---|---|
| 1-2 | Calcular el SLE y el ALE de un ransomware a partir de una hoja de riesgos | input |
| 3 | Valor neto de un control (ALE antes − ALE después − coste anual) | input |
| 4 | Elegir la respuesta al riesgo de una función biométrica de poco valor | single |
| 5 | Decidir qué riesgo se escala comparándolo con el appetite y la tolerance | single |
| 6 | Validar RTO y RPO contra el MTD y el WRT de la BIA | single |
| 7 | Elegir la técnica de recuperación para un RPO de 15 minutos (remote journaling) | single |
| 8 | Corregir una política de backup vulnerable a ransomware (3-2-1-1-0) | multi |
| 9 | Ordenar las pruebas de BC/DR por disrupción | order |
| 10 | Emparejar datos con HIPAA, PCI DSS, GDPR y SOX | match |
| 11 | Gestionar el aviso de un nuevo subprocessor según el DPA | single |
| 12 | Responder a una carta de litigio con un legal hold | single |
| 13 | Decidir las notificaciones de una brecha bajo HIPAA | multi |

## Conceptos previos

- [Análisis cualitativo y cuantitativo: SLE, ARO, ALE y valor del control](../../semana-02-grc/teoria.md#cuantitativo)
- [Appetite, tolerance y respuesta al riesgo](../../semana-02-grc/teoria.md#ciclo-riesgo) · [Remediation y validation](../../semana-02-grc/teoria.md#remediacion)
- [BIA, RTO, RPO, WRT y MTD](../../semana-02-grc/teoria.md#bia) · [Pruebas de BC/DR](../../semana-02-grc/teoria.md#pruebas-dr) · [Backups](../../semana-02-grc/teoria.md#backups)
- [Remote journaling y electronic vaulting](../../semana-02-grc/teoria.md#integridad)
- [Third-party risk y subprocessors](../../semana-02-grc/teoria.md#terceros) · [Contratos: DPA y BAA](../../semana-02-grc/teoria.md#contratos)
- [Legal hold y e-discovery](../../semana-02-grc/teoria.md#legal-hold) · [Plazos de notificación de brechas](../../semana-02-grc/teoria.md#crisis)

> [!TIP] Cómo sacarle partido
> Haz los cálculos de los pasos 1-3 a mano antes de escribir la respuesta. Después de cada paso, lee el debrief: explica el porqué y la pista del enunciado que delata la respuesta correcta.
