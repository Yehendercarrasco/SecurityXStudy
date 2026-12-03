# Lab 16 — Risk & BIA workshop

> [!KEY] Qué es este lab
> Un consejo de dirección no quiere oír que un riesgo es «alto»: quiere saber cuánto dinero está en juego y si merece la pena gastar en reducirlo. Este PBQ de 13 pasos te sitúa como responsable de riesgos de **Harborview Health Partners**, una red sanitaria de EE. UU. con pagos con tarjeta y pacientes de telemedicina en Irlanda. En el examen, las preguntas de GRC mezclan cálculo, criterio y normativa, y aquí practicas las tres cosas. Al terminar sabrás calcular riesgos en dinero, decidir su tratamiento, validar una BIA, corregir backups y pruebas de DR, y resolver tres situaciones legales reales: un nuevo subprocessor, una carta de litigio y un portátil robado. Escenario y preguntas en inglés, como en el examen; retroalimentación en español.

- **Abrir el lab:** [index.html](index.html)
- **Duración:** unos 60 minutos.
- **Objetivos CAS-005:** **1.2** (risk management activities), **1.3** (compliance) y **1.1** (governance: excepciones y control mapping).

## Qué practicas

Esta tabla agrupa los 13 pasos en tres bloques: los números del riesgo, la continuidad del negocio y las obligaciones legales.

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

Estos apartados de la semana 2 cubren los cálculos, la continuidad y los aspectos legales del lab.

- [Análisis cualitativo y cuantitativo: SLE, ARO, ALE y valor del control](../../semana-02-grc/teoria.md#cuantitativo)
- [Appetite, tolerance y respuesta al riesgo](../../semana-02-grc/teoria.md#ciclo-riesgo) · [Remediation y validation](../../semana-02-grc/teoria.md#remediacion)
- [BIA, RTO, RPO, WRT y MTD](../../semana-02-grc/teoria.md#bia) · [Pruebas de BC/DR](../../semana-02-grc/teoria.md#pruebas-dr) · [Backups](../../semana-02-grc/teoria.md#backups)
- [Remote journaling y electronic vaulting](../../semana-02-grc/teoria.md#integridad)
- [Third-party risk y subprocessors](../../semana-02-grc/teoria.md#terceros) · [Contratos: DPA y BAA](../../semana-02-grc/teoria.md#contratos)
- [Legal hold y e-discovery](../../semana-02-grc/teoria.md#legal-hold) · [Plazos de notificación de brechas](../../semana-02-grc/teoria.md#crisis)

> [!TIP] Cómo sacarle partido
> Haz a mano los cálculos de los pasos 1-3 antes de escribir la respuesta. Después de cada paso, lee el debrief: explica el porqué y señala la pista del enunciado que delata la respuesta correcta.
