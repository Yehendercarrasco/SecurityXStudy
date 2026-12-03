# Semana 02 — Gobierno, riesgo y cumplimiento (Governance, Risk & Compliance)

> [!KEY] Esta semana
> Esta semana aprendes a pensar como un CISO. Verás qué documentos gobiernan un programa de seguridad, cómo se decide cuánto riesgo aceptar y cuánto dinero invertir, cómo se mantiene vivo el negocio cuando todo falla y de qué manera cada regulación cambia tu estrategia. Es el núcleo del dominio 1 (20 % del examen), y sus conceptos (risk appetite, BIA, SOC 2, legal hold...) reaparecen en escenarios de todos los dominios, así que merece la pena entenderlos bien. Calcula unas 10 h.

> [!TIP] Repaso exprés
> ¿Te falta base para esta semana? La tienes resumida en la [Semana 00 · Nivelación](../semana-00-nivelacion/README.md): [Security+ · gobierno y riesgo](../semana-00-nivelacion/teoria-security-plus.md#sp-gobierno) · [Security+ · conceptos y tipos de control](../semana-00-nivelacion/teoria-security-plus.md#sp-conceptos) · [Security+ · change management](../semana-00-nivelacion/teoria-security-plus.md#sp-cambio).

## Objetivos CAS-005

- **1.1** *Given a set of organizational security requirements, implement the appropriate governance components.* — Dado un conjunto de requisitos de seguridad de la organización, implementa los componentes de gobierno apropiados.
- **1.2** *Given a set of organizational security requirements, perform risk management activities.* — Dado un conjunto de requisitos de seguridad de la organización, realiza actividades de gestión de riesgos.
- **1.3** *Explain how compliance affects information security strategies.* — Explica cómo el cumplimiento normativo afecta a las estrategias de seguridad de la información.

## Plan de estudio

| Sesión | Qué hacer | Duración |
|---|---|---|
| 1 | Teoría §0–§3: jerarquía documental y excepciones, awareness, reporting, RACI, COBIT vs ITIL (diagramas de la pirámide y del RACI) | 90 min |
| 2 | Teoría §4–§6: ciclo de vida de activos, inventario vs CMDB, herramientas GRC, datos en entornos de staging (diagrama de entornos) | 75 min |
| 3 | Teoría §7: ciclo de riesgo, appetite/tolerance, fórmulas SLE/ALE. Resuelve a mano el ejemplo y el QUIZ antes de mirar la solución | 90 min |
| 4 | Teoría §8–§13: terceros, BIA y pruebas DR, backups, integridad, confidencialidad, privacidad, crisis y plazos de notificación | 90 min |
| 5 | Teoría §14–§19: regulaciones por industria, PCI DSS, ISO 27000, DMA, CIS, SOC 2, NIST CSF, CSA, auditorías, leyes de privacidad, legal hold, contratos | 90 min |
| 6 | [Lab 16 — Risk & BIA workshop](../labs/lab-16-risk-bia/index.html) | 60 min |
| 7 | Práctica de los objetivos 1.1, 1.2 y 1.3 + repaso del glosario y de tu error log | 75 min |

## Materiales

- Teoría: [teoria.md](teoria.md) (8 diagramas, glosario de 60 términos y tabla de cobertura de objetivos)
- Lab: [Lab 16 — Risk & BIA workshop](../labs/lab-16-risk-bia/index.html)
- Preguntas: [Practica 1.1](../evaluaciones/practica.html?obj=1.1) · [Practica 1.2](../evaluaciones/practica.html?obj=1.2) · [Practica 1.3](../evaluaciones/practica.html?obj=1.3)
- Repaso: [cheatsheet de frameworks GRC](../cheatsheets/cs-grc-frameworks.md) · [flashcards de frameworks](../flashcards/flashcards-frameworks.html) · [mapa oficial de objetivos](../exam-objectives.md)

## Autoevaluación

> [!QUIZ] ¿Qué documento usarías para exigir «MFA en todo acceso remoto» y quién lo aprueba?
> Un **standard**, porque es obligatorio y medible. Normalmente lo aprueba el CISO o el comité de seguridad, y deriva de la **policy**, que es la que aprueba la alta dirección.

> [!QUIZ] AV = $400,000, EF = 50 % y ARO = 0.5. ¿Cuál es el ALE? ¿Se justifica un control de $120,000 al año que baja el ARO a 0.1?
> El SLE es $200,000 y el ALE es $100,000. Con el control, el ALE baja a $20,000. El valor del control es 100,000 − 20,000 − 120,000 = **−$40,000**, así que no se justifica solo por las pérdidas esperadas.

> [!QUIZ] El MTD de un proceso es de 12 h y el WRT de 3 h. ¿Cuál es el RTO máximo?
> **9 h**, porque se cumple que RTO + WRT ≤ MTD. En la práctica se fija un valor por debajo de ese máximo para dejar margen.

> [!QUIZ] Un proveedor te entrega un SOC 2 Type I. ¿Por qué no basta?
> Porque solo evalúa el **diseño** de los controles en una fecha concreta. Un **Type II** demuestra que los controles funcionaron durante un periodo.

> [!QUIZ] Tu empresa recibe una carta que anuncia una demanda y la política borra los correos a los 90 días. ¿Qué haces primero?
> Emitir un **legal hold** sobre los custodios y sistemas relevantes y suspender sus borrados automáticos. No hay que esperar a que llegue la demanda formal.

## Checklist

- [ ] Has leído la teoría y entiendes los 8 diagramas
- [ ] Has resuelto a mano, sin mirar, el ejemplo de ALE y del valor del control
- [ ] Has completado el Lab 16 con ≥ 85 %
- [ ] Has hecho la práctica de 1.1, 1.2 y 1.3 con ≥ 80 %
- [ ] Has anotado en tu error log 10 términos nuevos del glosario
