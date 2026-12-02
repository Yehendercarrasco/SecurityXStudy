# Semana 02 — Gobierno, riesgo y cumplimiento (Governance, Risk & Compliance)

> [!KEY] Qué vas a dominar
> Cómo una organización **decide** su seguridad (*governance*), **prioriza** qué proteger y cuánto invertir (*risk management*) y **demuestra** que cumple (*compliance*). Es el núcleo del dominio 1 (20 % del examen). CAS-005 no pide recitar leyes: te sienta en la silla del CISO y te pide la opción **BEST** según el apetito de riesgo, el regulador, el contrato o el presupuesto.
> **Objetivos CAS-005:** 1.1 (Given a set of organizational security requirements, implement the appropriate governance components) · 1.2 (Given a set of organizational security requirements, perform risk management activities) · 1.3 (Explain how compliance affects information security strategies)

:::toc

## 0. Fundamentos previos {#fundamentos}

> [!TIP] Repaso exprés
> Si algo de esta sección te suena nuevo, repásalo en la Semana 00: [Security+ · gobierno y riesgo](../semana-00-nivelacion/teoria-security-plus.md#sp-gobierno) · [Security+ · conceptos y tipos de control](../semana-00-nivelacion/teoria-security-plus.md#sp-conceptos) · [Security+ · change management](../semana-00-nivelacion/teoria-security-plus.md#sp-cambio).

- **Governance**: quién fija la dirección, decide y rinde cuentas. **Risk management**: qué proteger, cuánto y en qué orden. **Compliance**: cumplir obligaciones externas (leyes, contratos) e internas (políticas) **y demostrarlo con evidencia**.
- **Risk** combina **likelihood** e **impact** de que una **threat** explote una **vulnerability** sobre un **asset**. **Inherent risk**: antes de los controles; **residual risk**: después.
- **Controls** por categoría (**technical**, **managerial**, **operational**, **physical**) y por función (**preventive**, **detective**, **corrective**, **deterrent**, **directive**, **compensating**).
- Roles: **board**, **senior management**, **CISO**, **data owner** (clasifica y aprueba accesos), **data custodian** (opera backups y permisos), **data controller** (decide fines y medios) y **data processor** (trata datos por cuenta de otro). El objetivo 1.2 ordena los riesgos según la **CIA triad** más la privacidad.

## 1. Documentación del programa {#documentacion}

**La idea en una frase:** la dirección expresa su intención en una **policy**; los **standards** y **baselines** la convierten en requisitos medibles, los **procedures** en pasos ejecutables y las **guidelines** aconsejan sin obligar.

> [!ANALOGY] Constitución, ley, reglamento y folleto
> La **policy** es la constitución: pocos principios estables aprobados por la máxima autoridad. El **standard** es la ley concreta ("máximo 120 km/h"): obligatoria y medible. El **procedure** es el reglamento ("cómo se tramita una multa, paso a paso"). La **guideline** es el folleto de consejos: útil, pero nadie te multa por ignorarlo.
> *Dónde se rompe:* un standard no pasa por la "junta"; lo aprueba el CISO o un comité.

> [!HOW] Qué es cada documento
> 1. **Policy**: **qué** y **por qué**, con alcance, roles y consecuencias; obligatoria, neutral respecto a la tecnología y revisada cada año. La aprueba **senior management** o el **board**, y esa firma es la evidencia del **management commitment** (*Information Security Policy*, *AUP*).
> 2. **Standard**: requisitos **obligatorios y medibles** ("AES-256 en reposo", "MFA en todo acceso remoto"); lo aprueba el CISO o un comité, y se audita.
> 3. **Baseline**: configuración mínima segura de **una plataforma**, derivada de un **CIS Benchmark** o un **STIG** (§16.1) y aplicada con GPO, Intune o IaC; desviarse es **configuration drift**.
> 4. **Procedure** (SOP): pasos **obligatorios** y repetibles; lo aprueba el dueño del proceso y cambia a menudo.
> 5. **Guideline**: recomendación **no obligatoria** (*should*, no *must*).

![Jerarquía documental: policy → standard/baseline → procedure, con guidelines como recomendación y un ejemplo completo para el tema "autenticación"](../shared/img/w02-piramide-documental.svg)

> [!REAL] Un mismo tema en toda la jerarquía
> La figura baja el tema "autenticación" por toda la jerarquía: la **policy** pide una fuerza proporcional a la clasificación; el **standard** exige MFA y, si la contraseña es el único factor, 15 caracteres sin caducidad periódica (NIST SP 800-63B-4); la **baseline** es la GPO del CIS Benchmark; el **procedure**, el reset de MFA con callback; la **guideline**, usar un gestor de contraseñas.

> [!HOW] El proceso de excepciones
> Si un activo no puede cumplir (un HMI legacy sin EDR), no se ignora la norma ni se reescribe la policy:
> 1. El solicitante documenta la **business justification** y el alcance.
> 2. Seguridad evalúa el riesgo y propone **compensating controls** (segmentación, monitorización, jump host con MFA).
> 3. Aprueba el **risk owner** con autoridad suficiente, nunca el solicitante.
> 4. La excepción **caduca** (p. ej. a los 90 días) y queda registrada; al vencer, se renueva, se cierra o se remedia.

> [!WHY] ¿Por qué tantos niveles?
> Porque cambian a velocidades distintas: si "AES-256" estuviera en la policy, cada cambio técnico tendría que volver a la junta. Y para auditar hace falta algo medible: el standard.

> [!EXAM] Cómo lo verás en inglés
> - Colocaciones: *draft / approve / enforce a policy*, *mandatory standard*, *step-by-step procedure*, *non-binding guideline*, *grant an exception*.
> - *"...statement of **management's intent**"* → **policy**; *"...laptops **must** use AES-256"* → **standard**; *"...**minimum configuration**"* → **baseline**; *"...**step-by-step**"* → **procedure**; *"...**recommended**"* → **guideline**; *"a legacy system cannot comply"* → **exception + compensating controls + expiration date**.

> [!TRAP] Distractores típicos
> - Confundir **standard** (*must*) con **guideline** (*should*).
> - "Actualizar la policy" cuando el problema es técnico, o excepciones permanentes aprobadas por quien las pide.

> [!QUIZ] Un HMI con Windows 7 no admite el agente EDR que exige el standard de endpoints. ¿Qué haces?
> Una **exception** documentada: justificación, análisis de riesgo, controles compensatorios (zona OT aislada, allowlisting, monitorización pasiva), aprobación del risk owner y caducidad ligada al reemplazo.

## 2. Gestión del programa de seguridad {#programa}

### 2.1 Awareness and training {#awareness}

**La idea en una frase:** **awareness** cambia lo que la gente **percibe**; **training** cambia lo que **sabe hacer** en su rol. Se mide el comportamiento, no la asistencia.

> [!ANALOGY] La vacuna
> Una simulación de phishing es una exposición controlada para que el "sistema inmune" reaccione cuando llegue la amenaza real, con refuerzos periódicos y dosis específicas para los grupos de riesgo.
> *Dónde se rompe:* si castigas a quien hace clic, la gente deja de reportar, y eso es peor que el clic.

> [!HOW] Audiencias, temas y métricas
> 1. **Todo el personal**: **phishing**, **social engineering** (vishing, smishing, pretexting), higiene de **security**, **privacy** (trato de la PII) y cómo reportar.
> 2. **Role-based training**: devs → secure coding; finanzas → **BEC** (*business email compromise*); help desk → verificar identidad antes de resetear MFA; ejecutivos → whaling y deepfakes.
> 3. **OPSEC**: no revelar lo que ayuda al adversario (viajes, proyectos, fotos de badges). **Situational awareness**: reconocer el riesgo del contexto (phishing dirigido tras anunciar una fusión).
> 4. **Phishing simulations** periódicas y de dificultad creciente, con aprendizaje inmediato y botón de reporte. Métricas: **click rate**, **credential submission rate**, **report rate**, **time to report** y **repeat clickers**; la mejor señal de madurez es que suba el **report rate** (cada usuario que reporta es un sensor del SOC).

> [!REAL] El help desk como objetivo
> Según lo publicado, el ataque de 2023 a MGM Resorts empezó con una llamada al help desk suplantando a un empleado (impacto estimado en su 8-K: unos $100 millones). El procedure de reset y el training del help desk son controles de primera línea (referencia: NIST SP 800-50 Rev. 1).

> [!EXAM] Cómo lo verás en inglés
> - *run a phishing simulation*, *reporting rate*, *role-based training*, *acknowledge the AUP*.
> - *"Which metric BEST demonstrates effectiveness?"* → **report rate** al alza, no el % de cursos completados (eso mide actividad). *"...attackers called the service desk impersonating an employee"* → **procedure de verificación + training del help desk**.

### 2.2 Communication, reporting y management commitment {#comunicacion}

> [!HOW] Reporting a la junta y compromiso de la dirección
> Sin **management commitment** no hay presupuesto, autoridad ni cultura, y la dirección solo se compromete con lo que entiende: se le reporta en negocio ("el 8 % de los sistemas de facturación está fuera del SLA de parcheo y el riesgo residual supera la tolerancia", no "1.200 CVE críticos"), con **KPI** (rendimiento del programa) y **KRI** (señales tempranas, p. ej. cuentas privilegiadas sin MFA), comparando con el **risk appetite**, **pidiendo decisiones** y escalando de inmediato los incidentes materiales.
>
> El compromiso se demuestra aprobando la policy, asignando roles y presupuesto y presidiendo la **management review** (*tone at the top*). Lo exigen ISO/IEC 27001 (cláusula 5.1), NIS2 (órganos de dirección responsables y formados) y la SEC (el 10-K describe cómo supervisa la junta el riesgo cyber). Trampa: un listado de CVE no es un informe para la junta.

### 2.3 Matriz RACI {#raci}

**La idea en una frase:** una **RACI matrix** asigna por actividad quién la ejecuta (**Responsible**), quién responde por el resultado (**Accountable**), a quién se consulta antes (**Consulted**) y a quién se informa después (**Informed**).

> [!ANALOGY] Una mudanza
> Los operarios cargan las cajas (**R**); tú firmas el contrato y respondes si algo sale mal (**A**); a tu pareja le **consultas** dónde va cada mueble (**C**, ida y vuelta); al portero le **informas** del día (**I**, una sola vía).
> *Dónde se rompe:* en casa pueden mandar dos; en RACI **nunca** hay dos A en una actividad.

> [!HOW] Reglas de construcción
> 1. Filas = actividades; columnas = **roles**, no personas.
> 2. **Exactamente una A por actividad** (dos A equivalen a ninguna) y al menos una R (la A puede ser también R).
> 3. Pocas C, porque cada consulta añade latencia; revisa la matriz con cada reorganización u outsourcing.

![RACI de ejemplo para la revisión trimestral de accesos de un ERP: una sola A por fila](../shared/img/w02-raci.svg)

> [!WHY] ¿Por qué una sola A?
> Porque casi todos los fallos de gobierno son de **accountability**: el control que "era de todos" no lo hace nadie. Con una A, el auditor sabe a quién pedir la evidencia. Variantes: **RASCI** (*Supportive*) y **DACI**.

> [!EXAM] Cómo lo verás en inglés
> *Accountable = owns / signs off*; *Responsible = performs*; *Consulted = provides input before*; *Informed = kept up to date*. Pistas: *"ownership is unclear"*, *"two managers both approve"* → **RACI** con una sola A.

> [!TRAP] Trampas
> - El R hace; el A responde (delega la ejecución, no la rendición de cuentas).
> - **Internal audit** como R o A de un control operativo rompe su independencia: como mucho, **I**.

## 3. Governance frameworks: COBIT vs ITIL {#cobit-itil}

**La idea en una frase:** **COBIT** define **qué** debe lograr y controlar la empresa con su tecnología y cómo se gobierna; **ITIL** define **cómo** se entregan y operan los servicios de TI.

> [!ANALOGY] El consejo del hospital y el manual de enfermería
> **COBIT** es el consejo: fija objetivos, asigna recursos y supervisa resultados y riesgos. **ITIL** es el manual del personal: cómo se atiende una urgencia o se cambia un protocolo sin poner a nadie en riesgo.
> *Dónde se rompe:* COBIT también tiene objetivos operativos que se mapean con ITIL; se complementan.

> [!HOW] COBIT 2019 (ISACA)
> 1. Separa **governance** = **EDM** (*Evaluate, Direct and Monitor*: lo ejerce la junta) de **management** = **APO** (*Align, Plan and Organize*), **BAI** (*Build, Acquire and Implement*), **DSS** (*Deliver, Service and Support*) y **MEA** (*Monitor, Evaluate and Assess*).
> 2. Tiene **40 objetivos**, p. ej. APO12 *Managed Risk*, APO13 *Managed Security*, BAI06 *Managed IT Changes* y BAI10 *Managed Configuration*.
> 3. La **goals cascade** baja de las necesidades de los stakeholders a **enterprise goals** y **alignment goals**; mide **capability levels** (0-5).

> [!HOW] ITIL 4
> 1. **Service Value System**: 7 **guiding principles**, governance, **service value chain**, 34 **practices** y **continual improvement**.
> 2. Prácticas clave: **change enablement**, **incident** y **problem management**, **IT asset management**, **service configuration management** e **information security management**.
> 3. Cambios **standard** (preautorizados, de bajo riesgo), **normal** (los autoriza una **change authority**, p. ej. un **CAB**) y **emergency** (vía rápida y revisión posterior).
> 4. CAS-005 se escribió sobre ITIL 4; ya existe **ITIL (Version 5)**, pero los conceptos que se preguntan no cambian.

> [!WHY] ¿Por qué separar governance de management?
> Porque quien fija objetivos y supervisa (la junta) no debe ser quien ejecuta: solo así puede pedir cuentas. ITIL vive en la ejecución; COBIT, en la dirección y el control.

> [!EXAM] Cuándo cada uno
> *"...align IT investments with **business objectives**, board responsibilities, capability"* → **COBIT**. *"...standardize **incident and change** processes"* → **ITIL**. Trampa: COBIT no certifica organizaciones como lo hace ISO/IEC 27001.

## 4. Change and configuration management {#change-config}

**La idea en una frase:** no proteges lo que no sabes que tienes (**inventory**), no prevés el impacto de un cambio sin conocer las dependencias (**CMDB**) y no mantienes la seguridad si los cambios entran sin control (**change management**).

### 4.1 Asset management life cycle {#ciclo-activos}

> [!HOW] De la compra a la destrucción
> 1. **Plan/request** con requisitos de seguridad.
> 2. **Acquire** a proveedores autorizados (riesgo de hardware falsificado o manipulado).
> 3. **Register**: *asset tag* y alta en inventario/CMDB con **owner** y clasificación.
> 4. **Deploy** con la **baseline**; **operate/maintain** con parches, cambios controlados y control del **EOL** (*end of life*).
> 5. **Decommission**: retirar cuentas, certificados y licencias.
> 6. **Dispose**: **sanitization** según NIST SP 800-88 (**clear**, **purge**, **destroy**), **cryptographic erase** en discos cifrados, **certificate of destruction** y **chain of custody**.

### 4.2 Inventory vs CMDB {#cmdb}

> [!ANALOGY] Lista de invitados y árbol genealógico
> El **inventory** es la lista de invitados; la **CMDB** es el árbol genealógico: muestra **cómo se relacionan** ("si la abuela no viene, tampoco los tres nietos que la traen en coche"). Para el impacto de un cambio necesitas el árbol.
> *Dónde se rompe:* la CMDB solo sirve si se mantiene al día con **discovery** automático.

| | Inventory (ITAM) | CMDB |
|---|---|---|
| Guarda | Activos: owner, ubicación, coste, licencia, fin de soporte | **Configuration items (CI)**, atributos y **relaciones** (*runs on*, *depends on*) |
| Responde | "¿Qué tenemos y de quién es?" | "Si cambio este CI, ¿qué servicios caen?" |

> [!WHY] Sin inventario no hay seguridad
> No parcheas el servidor que no conoces ni monitorizas el bucket que nadie registró. Por eso **CIS Controls v8** empieza por los inventarios de activos y de software, y **NIST CSF 2.0** abre Identify con **ID.AM** (*Asset Management*).

> [!HOW] Change management
> 1. **RFC** (*request for change*) con motivo, ventana y **backout plan**; **impact analysis** apoyado en la CMDB.
> 2. Aprobación de la change authority o del CAB (o *standard change* preaprobado).
> 3. Implementación en una **maintenance window**, probada antes fuera de producción.
> 4. **Post-implementation review** y actualización de CMDB y baseline; después, **configuration management** vigila el **drift** (NIST SP 800-128).

> [!EXAM] Cómo lo verás en inglés
> *"...outage after a firewall change made **without approval**"* → **formal change management**; *"...which services **depend on** the cluster"* → **CMDB**; *"...**unknown devices** on the network"* → **asset inventory** + discovery.

> [!TRAP] Trampas
> - Dependencias o impacto de un cambio = CMDB, no inventario.
> - Un **emergency change** también se registra y se revisa; solo cambia el momento de la aprobación.

## 5. Herramientas GRC {#grc-tools}

**La idea en una frase:** una plataforma **GRC** centraliza controles, riesgos, evidencias y obligaciones para probar un control **una vez** y reutilizarlo en **muchos** frameworks.

> [!ANALOGY] El adaptador de viaje universal
> Un solo cargador (tu control real, p. ej. MFA) y un adaptador para los enchufes de cada país (NIST, ISO, PCI, SOC 2): eso es **control mapping**.
> *Dónde se rompe:* algunos enchufes piden más voltaje (PCI exige MFA en **todo** acceso al CDE); el mapeo debe marcar esas brechas.

> [!HOW] Las cinco funciones del objetivo
> 1. **Mapping**: un **common control framework** propio vinculado a cada marco (*test once, comply many*).
> 2. **Automation**: conectores por API recogen evidencia (MFA del IdP, cifrado del MDM, AWS Config).
> 3. **Compliance tracking**: % de controles que pasan y hallazgos abiertos por framework.
> 4. **Documentation**: policies versionadas, aceptaciones, excepciones y trazabilidad.
> 5. **Continuous monitoring**: alerta cuando un control falla (bucket público, admin sin MFA) en vez de esperar a la foto anual (NIST SP 800-137, **ISCM**).

> [!WHY] ¿Por qué mapear?
> Porque los marcos piden casi lo mismo con distinto nombre: sin mapeo pagas varias veces por probar el mismo control y cada auditor recibe una evidencia distinta.

> [!REAL] Un control, muchos marcos
> | Control | Requisitos equivalentes |
> |---|---|
> | MFA administrativo y remoto | SP 800-53 IA-2(1)/(2) · ISO 27001:2022 A.8.5 · PCI DSS 8.4.2 · CIS 6.4/6.5 · CSF 2.0 PR.AA-03 · SOC 2 CC6.1 |
> | Inventario de activos | SP 800-53 CM-8 · ISO 27001:2022 A.5.9 · PCI DSS 12.5.1 · CIS 1.1 · CSF 2.0 ID.AM-01 |


> [!EXAM] Cómo lo verás en inglés
> *"...ISO 27001, SOC 2 and PCI DSS; **reduce duplicate audit effort**"* → **control mapping**. *"...evidence collected **manually**; controls **fail unnoticed** between audits"* → **automation** + **continuous control monitoring**. Trampa: **CCM** también es la *Cloud Controls Matrix* de la CSA (§16.4).

## 6. Data governance en staging environments {#staging}

**La idea en una frase:** los datos de producción no viajan tal cual a **development**, **testing** o **QA**, porque allí los controles son más débiles: se usan datos enmascarados, tokenizados o sintéticos, y cada dato se gobierna durante todo su **data life cycle**.

> [!ANALOGY] Los ensayos de teatro
> En los ensayos se usan joyas de bisutería con el mismo peso y aspecto que las reales; las auténticas (los datos reales) solo salen en la función, con seguridad en la puerta.
> *Dónde se rompe:* algunas pruebas necesitan realismo estadístico; por eso hay técnicas que preservan formato y relaciones.

> [!HOW] Entornos y técnicas
> 1. **Production**: datos reales y controles completos.
> 2. **Development** (permisos amplios, terceros) → **synthetic data**: generados con la estructura y la distribución reales, sin personas reales.
> 3. **Testing** → **static data masking** (sustitución irreversible que conserva formatos y relaciones) y **subsetting** (solo la muestra necesaria).
> 4. **QA/staging** → **tokenization** (token sin relación matemática con el dato; el mapeo vive en un **token vault** fuera del entorno) o **format-preserving encryption**.
> 5. **Dynamic data masking** enmascara al consultar según el rol: útil en producción, pero no frena a quien lee la tabla. El **data owner** aprueba cada copia, que se registra y se borra al terminar.

> [!WHY] ¿Por qué no copiar producción?
> Porque en dev y test hay más personas con más permisos, menos monitorización y a veces terceros: el dato vale lo mismo para un atacante, pero está peor protegido. Además, usarlo para pruebas choca con la limitación de finalidad del GDPR y arrastra el entorno al alcance PCI.

![Data life cycle y flujo de datos de producción a entornos no productivos con synthetic data, masking y tokenization](../shared/img/w02-staging-datos.svg)

> [!HOW] Data life cycle management
> **Create** (clasificar, etiquetar, minimizar) → **Store** (cifrado, control de acceso) → **Use** (least privilege, DLP, masking) → **Share** (TLS, DLP, IRM, DPA) → **Archive** (**retention policy**, WORM, legal hold) → **Destroy** (NIST SP 800-88 o **crypto-shredding**: destruir la clave vuelve ilegibles todas las copias).

> [!REAL] Lo que dicen las normas
> PCI DSS v4.0 prohíbe usar PAN reales en pre-producción salvo que ese entorno esté dentro del CDE y protegido como tal (6.5.5), y exige retirar los datos y las cuentas de prueba antes de pasar a producción (6.5.6). ISO/IEC 27001:2022 incluye A.8.31 (separación de entornos), A.8.33 (*test information*) y A.8.11 (*data masking*). En GDPR, el dato **pseudonimizado** sigue siendo personal.

> [!EXAM] Cómo lo verás en inglés
> *"Developers need **realistic data** to reproduce a bug, but it contains PII"* → **static masking** de un subconjunto (o **synthetic data** si no necesitan realismo). *"...a QA database contains **live customer records**"* → eliminarlos, sustituirlos y revisar quién aprobó la copia.

> [!TRAP] Trampas
> - "Cifrar la base de datos de test": los desarrolladores la usan descifrada; el dato real sigue expuesto.
> - Pseudonimizar ≠ anonimizar: con la tabla de correspondencia o el token vault se re-identifica.

## 7. Gestión de riesgos {#riesgo}

### 7.1 El ciclo, appetite y tolerance {#ciclo-riesgo}

**La idea en una frase:** gestionar riesgo es un ciclo continuo (contexto → identificar → analizar → evaluar → tratar → monitorizar), y **evaluar** solo tiene sentido si la junta fijó antes cuánto riesgo acepta.

> [!ANALOGY] El termostato
> El **risk appetite** es la temperatura elegida (22 °C); la **risk tolerance**, el margen antes de actuar (±2 °C); el **risk threshold**, el valor que dispara la alarma; la **risk capacity**, la temperatura a la que revientan las tuberías.
> *Dónde se rompe:* el termostato actúa solo; en riesgo, alguien con autoridad **decide** el tratamiento.

![Ciclo de gestión de riesgos con el risk register en el centro y las zonas de appetite, tolerance y capacity](../shared/img/w02-ciclo-riesgo.svg)

> [!HOW] El ciclo
> 1. **Frame/context**: alcance, criterios y **risk appetite statement** de la junta.
> 2. **Identify** activos, amenazas y vulnerabilidades; **analyze** probabilidad e impacto (§7.2).
> 3. **Evaluate**: comparar con appetite y tolerance, y **priorizar**.
> 4. **Treat** (§7.4) y **monitor & review** con KRIs y **validation**.
>
> Todo vive en el **risk register** y se comunica durante todo el ciclo.

> [!EXAM] Definiciones que el examen separa
> - **Risk appetite**: tipo y cantidad de riesgo que la organización **está dispuesta a perseguir o aceptar**; declaración amplia de la junta (*expansionary*, *conservative* o *neutral*).
> - **Risk tolerance**: **variación aceptable** para un objetivo concreto, medible ("ningún sistema clínico caído más de 4 h"). **Risk threshold**: el **punto de disparo** que obliga a actuar o escalar (un KRI). **Risk capacity**: el **máximo** soportable sin comprometer la supervivencia.
> - *"the residual risk **exceeds** the tolerance"* → más tratamiento o **escalar** al risk owner; nunca aceptarlo a nivel técnico.

### 7.2 Cualitativo vs cuantitativo {#cuantitativo}

**La idea en una frase:** el **qualitative analysis** ordena riesgos con escalas (bajo/medio/alto, matriz 5×5), de forma rápida y subjetiva; el **quantitative analysis** les pone dinero y frecuencia para compararlos con el coste de los controles.

> [!HOW] La cadena de fórmulas
> 1. **AV** (*asset value*): valor del activo (reposición, ingresos que sostiene). **EF** (*exposure factor*): % del valor que se pierde en **un** incidente.
> 2. **SLE** (*single loss expectancy*) = **AV × EF**.
> 3. **ARO** (*annualized rate of occurrence*): veces por año (0.25 = una vez cada 4 años).
> 4. **ALE** (*annualized loss expectancy*) = **SLE × ARO**.
> 5. **Valor del control** = **ALE antes − ALE después − coste anual del control** (ACS, *annualized cost of safeguard*); si es positivo, se justifica económicamente.

![Flujo cuantitativo AV → SLE → ALE y valor del control, con el ejemplo resuelto del clúster de facturación](../shared/img/w02-ale-flujo.svg)

> [!STEPS] Ejemplo resuelto: ransomware en el clúster de facturación
> - AV $800,000 × EF 40 % → **SLE $320,000**; un incidente cada 4 años → ARO 0.25 → **ALE $80,000/año**.
> - EDR + backups inmutables: EF 20 % y ARO 0.1 → **ALE después $16,000**; coste anual $30,000.
> - **Valor = 80,000 − 16,000 − 30,000 = $34,000 > 0** → se justifica. A $70,000/año saldría −$6,000 (aunque una ley podría exigirlo igualmente).
> - Formato del examen: coma de miles y punto decimal (`$1,200,000`, `0.25`).

> [!WHY] ¿Por qué no hacerlo todo cuantitativo?
> Porque ARO y EF suelen ser estimaciones pobres y cuantificar cuesta. Lo habitual es un enfoque **semi-quantitative** (NIST SP 800-30) y cuantificar a fondo solo las grandes inversiones; **FAIR** (§7.5) usa **rangos** y Monte Carlo en vez de un único número.

> [!EXAM] Cómo lo verás en inglés
> *"...exposure factor of Y %, expected **once every five years**"* → ARO = 0.2 → **ALE**. *"...**how much to spend**"* → quantitative; *"...**rank** risks quickly"* → qualitative (**heat map**). Vocabulario: *cost-benefit analysis*, *ROSI*.

> [!TRAP] Trampas
> - El SLE es de **un** incidente; el ALE es **por año**. "Una vez cada 10 años" es ARO = **0.1**, no 10.
> - Un control que cuesta al año más de lo que evita **no** es rentable.

> [!QUIZ] AV = $200,000, EF = 25 % y ocurre dos veces al año. Un control de $60,000 al año baja el ARO a 0.5. ¿Se justifica?
> SLE = $50,000; ALE = $100,000; ALE después = $25,000; valor = 100,000 − 25,000 − 60,000 = **$15,000 > 0** → sí se justifica.

### 7.3 Risk register, prioritization y severity impact {#risk-register}

> [!HOW] Registrar y priorizar
> 1. Campos: ID, escenario, **risk owner**, likelihood, impact, **inherent risk**, controles, **residual risk**, respuesta, KRI, fecha y estado.
> 2. **Severity impact** se mide en negocio (dinero, personas, regulación, reputación). **FIPS 199** clasifica el impacto en bajo, moderado o alto por pilar CIA y toma el más alto (*high water mark*).
> 3. **Risk prioritization**: riesgo residual frente al appetite, no severidad técnica aislada. En vulnerabilidades: **CVSS** (severidad) + **EPSS** (probabilidad de explotación) + **CISA KEV** (explotadas activamente) + exposición y criticidad del activo; **SSVC** lo traduce en decisiones (`Track`, `Track*`, `Attend`, `Act`). Un CVSS 9.8 en un laboratorio aislado va **después** de un 7.5 del KEV expuesto a Internet en el sistema de pagos.

### 7.4 Respuesta al riesgo, remediation y validation {#remediacion}

| Respuesta | Qué haces | Ejemplo |
|---|---|---|
| **Mitigate** | Bajar la probabilidad o el impacto | MFA, segmentación, backups inmutables |
| **Transfer** | Trasladar el impacto **financiero** | **Cyber insurance**, cláusulas contractuales |
| **Avoid** | Dejar la actividad | Retirar una función de poco valor que recoge biometría |
| **Accept** | Asumirlo por escrito | Riesgo bajo dentro del appetite, firmado por el risk owner |

> [!HOW] Remediation y validation
> **Remediation** ejecuta el tratamiento con dueño y fecha (en entornos federales, en un **POA&M**, *plan of action and milestones*). **Validation** **comprueba** que funcionó: re-scan, re-test del pentest o prueba del control. Solo entonces se rebaja el riesgo residual y se cierra la entrada.

> [!TRAP] Trampas
> - **Transfer** no transfiere la **accountability** ni el daño reputacional o regulatorio.
> - **Accept** exige autoridad, documentación y revisión periódica.
> - Cerrar un hallazgo porque "el ticket está resuelto", sin re-test, es el error que el examen castiga.

### 7.5 Risk assessment frameworks {#frameworks-riesgo}

| Framework | Qué aporta | Pista |
|---|---|---|
| **NIST SP 800-30 Rev. 1** | Cómo **realizar** un risk assessment (preparar, conducir, comunicar, mantener) | "conduct a risk assessment" |
| **NIST SP 800-37 Rev. 2 (RMF)** | Prepare, Categorize, Select, Implement, Assess, Authorize, Monitor → **ATO** | "federal system" |
| **NIST SP 800-39** | Riesgo de toda la organización: frame, assess, respond, monitor | "enterprise program" |
| **ISO 31000:2018** | Cualquier riesgo: *effect of uncertainty on objectives* | "not only IT" |
| **ISO/IEC 27005:2022** | Riesgo de seguridad para un ISMS | "supports the ISMS" |
| **FAIR** | *Loss event frequency* × *loss magnitude*, con rangos y Monte Carlo | "financial terms" |

### 7.6 Impact analysis: extreme but plausible scenarios {#escenarios-extremos}

**La idea en una frase:** además de lo probable, analiza escenarios **extremos pero plausibles** (*stress testing*) para saber si la organización sobrevive al peor día realista.

> [!ANALOGY] La prueba de carga de un puente
> El ingeniero no prueba el puente con el tráfico de un martes, sino con el peso máximo de un atasco con nieve; no prueba un meteorito, porque no es plausible.
> *Dónde se rompe:* en una empresa, los efectos en cadena (proveedores, reputación) son mucho menos predecibles que el acero.

> [!HOW] Cómo se construye
> 1. Parte de los servicios críticos y sus dependencias (BIA, CMDB, terceros).
> 2. Combina eventos creíbles: ransomware que también cifra los backups conectados, caída del proveedor cloud en el cierre de mes, una actualización defectuosa que tumba miles de equipos.
> 3. Mide contra el **MTD** o la *impact tolerance*; prueba también al revés (**reverse stress testing**) y convierte el resultado en decisiones (diversificar, aislar backups, procedimientos manuales).

> [!REAL] Origen y un caso real
> El término viene de la regulación financiera (CPMI-IOSCO: *extreme but plausible*; reguladores británicos: *severe but plausible*). El 19 de julio de 2024, una actualización defectuosa de CrowdStrike Falcon dejó inservibles unos 8,5 millones de equipos Windows (estimación de Microsoft): **concentration risk** en un solo proveedor.

> [!EXAM] Pista
> *"...assess resilience against **extreme but plausible** scenarios"* → **scenario analysis / stress testing**, no un risk assessment rutinario.

## 8. Third-party risk management {#terceros}

**La idea en una frase:** si un proveedor trata tus datos o sostiene tu servicio, su riesgo es tuyo, y se hereda por toda la cadena: **vendor** (proveedor directo), **subprocessor** (el proveedor de tu proveedor, la *fourth party*) y **supply chain** de software, hardware y servicios.

> [!ANALOGY] La cocina del restaurante
> Respondes ante el cliente aunque las verduras vengan de un distribuidor (vendor) que compra a varias granjas (subprocessors). Si una granja usa un pesticida prohibido, el cliente se intoxica en **tu** restaurante.
> *Dónde se rompe:* en software la contaminación puede llegar firmada y por el canal oficial de actualizaciones (SolarWinds, 2020).

> [!HOW] El ciclo de TPRM
> 1. **Tiering** por criticidad y por los datos a los que accede cada proveedor.
> 2. **Due diligence** proporcional al tier: **SOC 2 Type II** (controles operando durante un periodo) mejor que **Type I** (diseño en una fecha), revisando excepciones y **CUEC** (*complementary user entity controls*: lo que te toca a ti); alcance y vigencia del certificado **ISO/IEC 27001**; cuestionarios **SIG** (Shared Assessments) y **CAIQ** (CSA).
> 3. **Contracting**: **right-to-audit**, SLA, plazo de aviso de brechas, **DPA** (GDPR art. 28: el subencargado requiere autorización del responsable y hereda las mismas obligaciones) y **BAA** si hay PHI.
> 4. **Ongoing monitoring** (reevaluaciones, **security ratings**, avisos de nuevos subprocesadores) y **offboarding** (revocar accesos y borrar datos con certificado).

> [!WHY] Cuarta parte y concentración
> En 2023, la explotación de **MOVEit Transfer** por el grupo Cl0p expuso datos de cientos de organizaciones, muchas a través de proveedores que lo usaban. Y el **concentration risk** (muchos servicios críticos dependiendo de un proveedor, una región o un componente) convierte un fallo local en sistémico.

> [!EXAM] Cómo lo verás en inglés
> *"...the vendor provides a **SOC 2 Type I** report"* → pide un **Type II**. *"...the vendor will use a new **subprocessor** in another country"* → **DPA** (aviso previo, derecho de objeción, *flow-down*) y mecanismo de transferencia. Vocabulario: *right-to-audit clause*, *fourth-party risk*, *bridge letter*.

> [!TRAP] Trampas
> - El SOC 2 del proveedor no **transfiere** tu responsabilidad legal.
> - Un SOC 2 con método **carve-out** excluye al subservicio (p. ej. el hosting): pide su aseguramiento aparte.

## 9. Availability: BC/DR, pruebas y backups {#bcdr}

### 9.1 BIA y métricas {#bia}

**La idea en una frase:** la **BIA** (*business impact analysis*) pregunta al negocio cuánto tiempo y cuántos datos puede perder cada proceso; de ahí salen el **RTO** y el **RPO** que deben cumplir los planes de **BC** (*business continuity*) y **DR** (*disaster recovery*).

> [!ANALOGY] El documento y el vuelo
> El **RPO** es cuánto trabajo puedes perder: si guardas cada 15 minutos, pierdes como mucho 15 (mirada **hacia atrás**). El **RTO** es cuánto tardas en tener el sistema en marcha (mirada **hacia delante**). El **MTD** es la salida del vuelo: si llegas tarde, da igual lo rápido que corriste.
> *Dónde se rompe:* el MTD lo fija el negocio y puede variar (temporada alta, cierre de mes).

> [!HOW] Cómo se hace
> 1. Identifica los **procesos de negocio** críticos (no los servidores), sus dueños y dependencias.
> 2. Estima el impacto en el tiempo y fija el **MTD** (*maximum tolerable downtime*, también MTPD o MAO).
> 3. Deriva el **RTO** (restaurar el sistema), el **RPO** (pérdida máxima de datos, medida en tiempo) y el **WRT** (*work recovery time*: verificar datos y reanudar). Regla: **RTO + WRT ≤ MTD**.
> 4. Elige la estrategia: sitio **hot**, **warm** o **cold**, réplica, journaling o backups.
>
> **MTBF** (*mean time between failures*) mide la fiabilidad; **MTTR** (*mean time to repair*), la rapidez de reparación. Si tu MTTR real supera el RTO, el plan no es creíble.

> [!WHY] ¿Por qué los fija el negocio?
> Porque solo el negocio sabe cuánto cuesta cada hora parado. TI traduce esos números en arquitectura y presupuesto: un RPO cercano a cero exige replicación o journaling, mucho más caros que un backup nocturno.

![Línea temporal de la BIA: el RPO mira hacia atrás desde el incidente; RTO y WRT hacia delante, dentro del MTD](../shared/img/w02-bia-timeline.svg)

> [!EXAM] Cómo lo verás en inglés
> *"...lose **no more than 15 minutes of data**"* → **RPO** (replicación o journaling); *"...**back online within 4 hours**"* → **RTO**; *"...the business **cannot survive** more than 24 hours"* → **MTD** (los tres, en NIST SP 800-34 Rev. 1).

> [!TRAP] Trampas
> - Un RTO igual al MTD no deja margen para el WRT.
> - TI no fija el RTO ni el RPO por su cuenta: los decide el **negocio** en la BIA.

### 9.2 Pruebas de BC/DR {#pruebas-dr}

> [!HOW] De menor a mayor disrupción
> 1. **Checklist (read-through)**: cada responsable revisa el plan.
> 2. **Tabletop / structured walkthrough**: el equipo recorre un escenario hablando; revela huecos de roles y comunicación.
> 3. **Simulation**: se ensayan acciones reales en un entorno aislado.
> 4. **Parallel test**: el sitio alterno procesa datos reales **a la vez** que producción.
> 5. **Full interruption**: se **detiene** producción y se opera desde el sitio de recuperación; la más realista y arriesgada (requiere aprobación de la alta dirección).

![Escalera de pruebas de BC/DR ordenadas por disrupción, realismo y riesgo para producción](../shared/img/w02-pruebas-dr.svg)

> [!EXAM] Pistas
> *"...validate the plan **without affecting production**"* → tabletop o simulation; *"...**process real transactions** while the primary stays online"* → **parallel**; *"LEAST disruptive"* → **checklist**; *"MOST realistic"* → **full interruption** (guía de referencia: NIST SP 800-84).

### 9.3 Backups: connected vs disconnected {#backups}

**La idea en una frase:** un backup **connected** (online, alcanzable por la red) se restaura rápido, pero el ransomware y un admin comprometido también lo alcanzan; uno **disconnected** (offline, *air-gapped*) es más lento, pero sobrevive al peor día.

> [!ANALOGY] La copia de las llaves
> La copia colgada junto a la puerta (connected) es cómoda, pero el ladrón también la encuentra; la de la caja de seguridad del banco (disconnected) tarda en recuperarse, pero el ladrón no llega a ella.
> *Dónde se rompe:* un backup **inmutable** en la nube está en la red y aun así no se puede borrar mientras dura su retención: es una tercera vía.

> [!HOW] Opciones y la regla 3-2-1-1-0
> - **Connected**: snapshots, réplicas o un NAS unido al dominio; RTO corto, pero vulnerable al borrado y al cifrado.
> - **Disconnected**: cintas fuera de la sede o un **air gap** lógico (una bóveda con red y credenciales separadas).
> - **Immutable/WORM**: nadie puede borrar la copia hasta que vence la retención (p. ej. Amazon S3 Object Lock en modo *compliance*, ni siquiera el usuario root).
> - **3-2-1-1-0** (regla popularizada por fabricantes de backup): 3 copias, 2 medios, 1 fuera de la sede, 1 offline o inmutable y 0 errores en las pruebas de restauración. CISA recomienda backups **offline y cifrados** y probar su restauración.

> [!WHY] ¿Por qué caen los backups conectados?
> Porque comparten red y credenciales con producción: el atacante que roba Domain Admin ve el repositorio como un recurso más y lo borra antes de cifrar, para que no puedas recuperarte sin pagar.

> [!TRAP] Trampas
> - RAID, snapshots en el mismo almacenamiento o replicación síncrona **no son backups**: replican también el borrado o el cifrado.
> - Si la consola de backup usa el AD comprometido, el atacante con Domain Admin la borra: separa identidades y exige MFA.

> [!QUIZ] Un ransomware con credenciales de Domain Admin borró los snapshots y la réplica. ¿Qué dos controles habrían permitido recuperar?
> Una copia **inmutable** (WORM u Object Lock en modo compliance) y una copia **offline** con credenciales ajenas al dominio.

## 10. Integrity: remote journaling, interference y antitampering {#integridad}

**La idea en una frase:** la integridad se pierde por transacciones que no llegan a la copia, por interferencias que corrompen señales y por manipulaciones; cada caso tiene su control.

| Técnica | Qué envía al sitio remoto | Cuándo | RPO típico |
|---|---|---|---|
| **Electronic vaulting** | Backups completos | Por lotes (cada noche) | Horas |
| **Remote journaling** | El **journal** de transacciones, en orden | Casi en tiempo real | Segundos a minutos |
| **Replication / mirroring** | Una copia viva de la base de datos | Síncrona o asíncrona | Cero a segundos |

> [!HOW] Journaling, interference y antitampering
> - **Remote journaling**: tras restaurar el backup se reaplican (*roll forward*) las transacciones del journal, en su orden exacto, hasta el instante del fallo. Es la respuesta típica para un RPO de minutos en sistemas transaccionales.
> - **Interference**: la de señal (**EMI/RFI**, *crosstalk*, *jamming*, **spoofing GNSS**) corrompe datos, lecturas OT o marcas de tiempo → apantallamiento o fibra, **error detection/correction** (CRC, ECC, FEC) y fuentes de tiempo redundantes. La maliciosa (*data* y *system interference*, arts. 4 y 5 del Convenio de Budapest) → hashes, **digital signatures**, **FIM** y logs inmutables.
> - **Antitampering**: **tamper-evident** (precintos, logs encadenados con hashes), **tamper-resistant** (carcasas, resina) y **tamper-responsive** (**zeroization** de claves en un HSM; FIPS 140-3 pide evidencia de manipulación en el nivel 2 y respuesta en el nivel 3); en software, **code signing**, Secure Boot y logs **WORM**.

> [!EXAM] Pistas
> *"...recover **every committed transaction** at the DR site"* → **remote journaling**, no electronic vaulting. *"...sensor readings **corrupted near heavy machinery**"* → **EMI**. *"...keys **erased** if the device is opened"* → **tamper-responsive**. Trampa: cifrar no garantiza integridad; hace falta hash, MAC, firma o cifrado autenticado.

## 11. Confidentiality: fugas, brechas, pruebas, reporting y cifrado {#confidencialidad}

**La idea en una frase:** ante una exposición de datos sensibles, la respuesta debe estar **ensayada** y seguir un orden (contener → evaluar → notificar → remediar); si los datos estaban **cifrados** y la clave sigue a salvo, el daño y las obligaciones se reducen.

> [!HOW] Data leak response, pruebas y reporting
> 1. **Detect & validate**: alerta de DLP, aviso externo o datos publicados.
> 2. **Contain**: revocar accesos y tokens, rotar claves, cerrar el bucket o el enlace y pedir el *takedown*.
> 3. **Assess scope**: tipo de dato (PII, PHI, PAN o **privileged data**, como comunicaciones abogado-cliente o credenciales privilegiadas), registros, jurisdicciones y cifrado.
> 4. **Engage** a legal (que suele dirigir la investigación para preservar el *attorney-client privilege*), privacidad, comunicación y aseguradora; después, **notify** (§13) y **remediate**.
>
> **Incident response testing**: tabletops con la dirección, ejercicios del SOC y simulaciones (purple team, *breach and attack simulation*) que miden **MTTD**, **MTTR** y plazos legales. **Reporting**: interno, externo (reguladores, clientes) y post-incidente; NIST SP 800-61 Rev. 3 (2025) lo alinea con CSF 2.0.

> [!HOW] Encryption y el "safe harbor"
> El cifrado no impide el robo del soporte, pero vuelve los datos ininteligibles, y varias normas lo premian:
> - **HIPAA**: la PHI cifrada según la guía del HHS no es *unsecured PHI*: su pérdida no obliga a notificar.
> - **GDPR** art. 34(3)(a): no hay que avisar a los afectados si los datos eran ininteligibles (la notificación a la autoridad, art. 33, se evalúa aparte).
> - **FTC Safeguards Rule** y leyes estatales como la de California: se aplican a datos **no cifrados** o cifrados **cuya clave también se comprometió**.
>
> El safe harbor **desaparece si la clave se filtró** junto con los datos.

> [!EXAM] Pistas
> *"...a stolen laptop held **encrypted** PHI; the key was **not compromised**"* → probablemente no es notificable (*safe harbor*); documenta la evaluación. *"...data was exfiltrated; what FIRST?"* → **contain** y preservar evidencia. Trampa: una contraseña de Windows no es cifrado.

## 12. Privacy risk: derechos, soberanía y biometría {#privacidad}

**La idea en una frase:** la privacidad pregunta lo que la seguridad sola no responde: ¿tenemos derecho a tratar este dato, dónde puede estar y qué puede exigir la persona?

> [!HOW] Derechos, ubicación y biometría
> - **Data subject rights** (GDPR, arts. 15-22): **access** (exige *data mapping*), **rectification**, **erasure** (también en réplicas y backups, con excepciones legales), **restriction**, **portability** (formato estructurado y legible por máquina), **object** (p. ej. al marketing) y no quedar sujeto a **automated decision-making**. Plazo: **un mes**, ampliable dos (art. 12); verifica la identidad, porque un **DSAR** falso es una vía de fuga.
> - **Data residency** = **dónde** están los datos (decisión de negocio). **Data sovereignty** = quedan sujetos a las **leyes del país** donde están y a veces a las del proveedor (la **CLOUD Act** permite requerir datos a proveedores de EE. UU. aunque estén fuera). **Data localization** = una **ley exige** que no salgan del país. Transferencias GDPR: **adequacy decision** (EU-US Data Privacy Framework, 2023), **SCC** o **BCR**, más regiones acotadas y **customer-managed keys**.
> - **Biometrics**: en GDPR, la biometría para **identificar de forma unívoca** es **categoría especial** (art. 9) y suele exigir una **DPIA**; la CPRA la trata como *sensitive personal information* y la BIPA de Illinois exige consentimiento escrito. Una contraseña filtrada se cambia, una huella no: guarda **plantillas** (no imágenes), haz el **match en el dispositivo** (FIDO2/passkeys), combínala con otro factor y exige **liveness detection**.

> [!EXAM] Pistas
> *"...delete **all** my data"* → **erasure**; *"...my data in a **machine-readable format**"* → **portability**; *"...data must **remain within national borders**"* → **localization** (región local + claves del cliente); *"...**facial recognition** for timekeeping"* → DPIA, base legal y plantillas. Trampa: la residency no garantiza la sovereignty.

## 13. Crisis management y breach response {#crisis}

**La idea en una frase:** **incident response** resuelve el problema técnico; **crisis management** gestiona la amenaza a la organización (reputación, clientes, reguladores); el **BCP** mantiene vivo el negocio y el **DRP** recupera la TI. Un ransomware grande activa los cuatro.

> [!ANALOGY] Un incendio en un hotel
> Los bomberos apagan el fuego (**incident response**); la gerencia decide qué decir a huéspedes, prensa y aseguradora (**crisis management**); recepción sigue registrando huéspedes en el edificio de al lado (**BCP**); mantenimiento reconstruye la cocina (**DRP**).
> *Dónde se rompe:* en un ciberataque, el "fuego" puede seguir oculto mientras ya estás comunicando.

| | Incident response | Crisis management | BCP | DRP |
|---|---|---|---|---|
| Quién | CSIRT/SOC | **Crisis management team** (dirección, legal, comunicación) | Dueños de procesos | TI |
| Objetivo (guía) | Contener y erradicar (SP 800-61) | Decidir y comunicar (ISO 22361) | Funciones críticas en marcha (ISO 22301) | Restaurar sistemas (SP 800-34) |

> [!HOW] Plazos de notificación (verificados)
> | Régimen | A quién | Plazo |
> |---|---|---|
> | **GDPR** arts. 33-34 | Autoridad de control; afectados si hay alto riesgo | **72 h** desde que se tiene constancia; afectados sin dilación indebida |
> | **HIPAA** | Afectados, HHS y medios (más de 500 residentes de un estado) | Afectados en ≤ **60 días**; HHS a la vez si son 500 o más (si no, registro anual) |
> | **FTC Safeguards Rule** (GLBA) | FTC | ≤ **30 días** si hay 500 o más consumidores con datos no cifrados |
> | **SEC** (empresas cotizadas) | Form 8-K, Item 1.05 | **4 días hábiles** tras determinar que es **material** |
> | **NIS2** (UE) | CSIRT o autoridad | Alerta en **24 h**, notificación en **72 h**, informe final en **1 mes** |
> | **LGPD** (Brasil) | ANPD y titulares | **3 días hábiles** (Resolución ANPD 15/2024) |
> | **PCI DSS** | Marcas y adquirente | Según sus reglas (plan de IR, req. 12.10.1) |

> [!EXAM] Pistas
> *"...EU residents affected; **notification deadline**?"* → **72 hours** a la **supervisory authority**; *"...who speaks to the media?"* → el portavoz del **crisis communication plan**. Trampas: GDPR permite notificar **por fases** (el reloj corre igual) y la crisis se coordina **out-of-band**, no por el correo comprometido.

> [!QUIZ] ¿Quién decide si se paga un rescate o cómo se informa a los clientes?
> El **crisis management team**, con la alta dirección y legal (consultando a la aseguradora y a las fuerzas del orden); el CSIRT aporta los hechos técnicos.

## 14. Compliance por industria {#industria}

**La idea en una frase:** el sector determina cuáles son las "joyas de la corona" y quién te supervisa; la estrategia se diseña para cumplir y **demostrarlo**.

![Mapa de regulaciones por industria y región: leyes, estándares contractuales y marcos voluntarios](../shared/img/w02-mapa-regulaciones.svg)

| Industria | Normas clave |
|---|---|
| **Healthcare** | **HIPAA** (Privacy, Security y Breach Notification Rules: salvaguardas para la **PHI**) y **HITECH** (2009: más sanciones y obligaciones directas para los *business associates*, que firman un **BAA**) |
| **Financial** | **GLBA** (Safeguards Rule: programa escrito, *Qualified Individual*, MFA, cifrado), **SOX** (control interno financiero, secciones 302 y 404 → **ITGC** de acceso, cambios y operaciones) y **PCI DSS** (por contrato) |
| **Government** | **FISMA** (agencias: RMF y SP 800-53), **FedRAMP** (autorización cloud Low/Moderate/High con un **3PAO**) y **CMMC** (defensa: nivel 1 = 15 requisitos de FAR 52.204-21; nivel 2 = 110 de NIST SP 800-171; nivel 3 = además, requisitos de SP 800-172; exigible en contratos desde el 10 de noviembre de 2025) |
| **Utilities** | **NERC CIP** (red eléctrica de Norteamérica; p. ej. CIP-005 perímetro electrónico, CIP-010 cambios, CIP-013 supply chain) |

> [!EXAM] Pistas
> *"...hospital shares records with a cloud vendor"* → **BAA**; *"...SaaS selling to federal agencies"* → **FedRAMP**; *"...defense contractor with CUI"* → **CMMC nivel 2**; *"...public company, financial reporting"* → **SOX**; *"...electric utility"* → **NERC CIP**. Trampas: **PCI DSS no es una ley** (lo imponen las marcas por contrato) y FedRAMP es una **authorization**, no una certificación.

## 15. Industry standards: PCI DSS, ISO/IEC 27000 y DMA {#estandares}

### 15.1 PCI DSS v4.0 {#pci-dss}

**La idea en una frase:** **PCI DSS** protege los datos de tarjeta allí donde se almacenan, procesan o transmiten, y el gran movimiento de arquitectura es **reducir el alcance** (*scope*).

> [!ANALOGY] La cámara acorazada
> El **CDE** (*cardholder data environment*) es la cámara acorazada: lo que está dentro o conectado se audita con lupa. Si su puerta da a un vestíbulo sin control (red plana), el vestíbulo entero pasa a ser "cámara". Segmentar y tokenizar es achicar la cámara.
> *Dónde se rompe:* el CDE incluye **personas y procesos**, no solo sistemas.

> [!HOW] Alcance, requisitos y validación
> 1. **Alcance**: lo que almacena, procesa o transmite datos de titular (**CHD**, p. ej. el PAN) o **SAD** (CVV, PIN, banda: prohibido guardarlos tras la autorización), más lo conectado o lo que pueda afectar a su seguridad.
> 2. **Reducirlo**: **segmentation** probada con pentest, **tokenization**, P2PE o página de pago alojada por el procesador.
> 3. **12 requisitos**: controles de red, configuración segura, datos almacenados, cifrado en redes públicas, antimalware, software seguro, acceso por necesidad de conocer, autenticación, acceso físico, logs y monitorización, pruebas periódicas, y políticas y programa.
> 4. **v4.0** añade el **customized approach**, el **targeted risk analysis** y MFA para **todo** acceso al CDE (8.4.2). Vigente: **v4.0.1** (2024); los requisitos *future-dated* son obligatorios desde el 31 de marzo de 2025.
> 5. **Validación**: **ROC** de un **QSA** + **AOC** (grandes) o **SAQ** (pequeños); escaneos trimestrales de un **ASV**.

> [!WHY] ¿Por qué obsesionarse con el alcance?
> Porque todo lo que está en el CDE hereda los 12 requisitos: reducir el alcance baja a la vez el coste de la auditoría y la superficie de ataque.

> [!EXAM] Pistas
> *"...**reduce PCI DSS scope**"* → **tokenization**, **segmentation** o página alojada; *"...store the CVV2 for recurring billing"* → **prohibido**. Trampas: cifrar el PAN no lo saca del alcance si tú tienes las claves, y segmentar sin probarlo no reduce el alcance.

### 15.2 ISO/IEC 27000 series {#iso-27000}

> [!HOW] La familia que más aparece
> - **ISO/IEC 27001:2022**: requisitos de un **ISMS**; cláusulas **4 a 10** obligatorias (ciclo **PDCA**) y **certificable**. El **Annex A** lista **93 controles** en **4 temas**: organizacionales (37), de personas (8), físicos (14) y tecnológicos (34), cuya selección se justifica en el **Statement of Applicability (SoA)**.
> - **ISO/IEC 27002:2022**: **guía de implementación** de esos controles, con atributos; **no** es certificable.
> - Otras: **27005** (riesgo), **27017** (cloud), **27018** (PII en nube pública), **27701** (privacidad), **27035** (incidentes) y **27037** (evidencia digital).
> - Certificación: auditoría en dos etapas, **surveillance audits** anuales y recertificación cada **3 años** (la migración desde la versión 2013 terminó el 31 de octubre de 2025). Trampa: "certificarse en 27002" no existe, y todo certificado cubre un **alcance** concreto.

### 15.3 Digital Markets Act (DMA) {#dma}

> [!HOW] Qué es y por qué importa en seguridad
> - **Reglamento (UE) 2022/1925**, aplicable desde mayo de 2023, para **gatekeepers**: grandes plataformas de **core platform services** (sistemas operativos, navegadores, buscadores, tiendas de apps, redes sociales, mensajería, cloud, publicidad). Designados: Alphabet, Amazon, Apple, ByteDance, Meta y Microsoft (2023) y Booking (2024), por superar umbrales de facturación o capitalización y de usuarios (más de 45 millones de usuarios finales mensuales en la UE).
> - Obligaciones con impacto en seguridad: **interoperabilidad** (mensajería), **sideloading** y tiendas alternativas, **portabilidad** y no combinar datos personales sin consentimiento; el gatekeeper solo puede limitarlas con medidas **estrictamente necesarias y proporcionadas**.
> - Multas de hasta el **10 %** de la facturación mundial (20 % si reincide); en abril de 2025, Apple (500 millones de euros) y Meta (200 millones).

> [!TRAP] DMA vs DSA vs GDPR
> **DMA** = competencia en mercados digitales; **DSA** = contenido ilegal y moderación; **GDPR** = datos personales. *Gatekeeper*, *interoperability*, *sideloading* → DMA. En una empresa, el impacto suele ser controlar con **MDM** las fuentes de apps de los dispositivos corporativos.

## 16. Security and reporting frameworks {#frameworks-seguridad}

### 16.1 Benchmarks y foundational best practices {#benchmarks}

**La idea en una frase:** un **benchmark** es una receta de configuración segura para una tecnología (la materia prima de tus baselines); una **foundational best practice** es la lista priorizada de qué hacer primero.

> [!HOW] CIS Benchmarks, STIGs y CIS Controls
> - **CIS Benchmarks** (*Center for Internet Security*): guías de consenso por producto con perfiles **Level 1** (básico) y **Level 2** (defensa en profundidad); se verifican con **CIS-CAT** y hay **CIS Hardened Images** en los marketplaces cloud.
> - **DISA STIGs**: obligatorias en el Departamento de Defensa de EE. UU.; hallazgos **CAT I** (alta), **CAT II** (media) y **CAT III** (baja), en formato SCAP/XCCDF.
> - **CIS Controls v8/v8.1**: 18 controles y 153 *safeguards* por **Implementation Groups**: **IG1** (56, *essential cyber hygiene*), **IG2** (entornos más complejos) e **IG3** (las 153, frente a adversarios sofisticados); la v8.1 (2024) se alinea con **Govern** de CSF 2.0.
> - Flujo: benchmark → *tailoring* → baseline aprobada → despliegue (GPO, MDM, IaC) → escaneo de drift → excepciones.

> [!EXAM] Pistas
> *"...DoD hardening"* → **STIG**; *"...commercial cloud workload hardening"* → **CIS Benchmark**; *"...small company, **prioritized** safeguards"* → **CIS Controls IG1**.

### 16.2 SOC 2 {#soc2}

**La idea en una frase:** un **SOC 2** es un **informe de attestation** de una firma CPA independiente sobre los controles de una organización de servicios, evaluados contra los **Trust Services Criteria** del AICPA.

> [!HOW] Cómo leerlo
> 1. Criterios: **Security** (obligatorio) más **Availability**, **Processing Integrity**, **Confidentiality** y **Privacy**.
> 2. **Type I**: diseño **en una fecha**. **Type II**: diseño **y eficacia operativa** durante un **periodo** (normalmente 3-12 meses), con pruebas y excepciones.
> 3. Revisa la opinión (*unqualified* = limpia), los **CUEC** y los subservicios (**inclusive** o **carve-out**).
> 4. **SOC 1** = controles sobre la información financiera (SOX); **SOC 2** = seguridad, uso restringido; **SOC 3** = resumen público.
>
> Trampas: SOC 2 **no es una certificación**, y un SOC 1 no responde a preguntas de seguridad.

### 16.3 NIST Cybersecurity Framework 2.0 {#nist-csf}

> [!HOW] Estructura (febrero de 2024)
> 1. **Core**: 6 **functions**, 22 categorías y 106 subcategorías: **Govern (GV)**, **Identify (ID)**, **Protect (PR)**, **Detect (DE)**, **Respond (RS)** y **Recover (RC)**. **Govern** es nueva y envuelve a las demás (estrategia de riesgo, roles, políticas, supervisión y **supply chain**, GV.SC).
> 2. **Profiles**: **Current** frente a **Target** = **gap analysis** y hoja de ruta; los **Community Profiles** los comparte un sector o caso de uso (SP 800-61 Rev. 3 es uno).
> 3. **Tiers**: rigor de la gestión del riesgo (**Partial**, **Risk Informed**, **Repeatable**, **Adaptive**), no una nota que "aprobar".
> 4. **Voluntario** y no certificable; se enlaza con SP 800-53, ISO 27001 o CIS mediante *informative references*.
>
> Pistas: *"...compare **current** with **desired** state"* → **Profiles**; *"...the board sets risk strategy and oversight"* → **Govern**; *"...a shared baseline for a sector"* → **Community Profile**.

### 16.4 Cloud Security Alliance: CCM y STAR {#csa}

> [!HOW] El kit de confianza cloud
> - **CCM** (*Cloud Controls Matrix*, v4.1): 197 objetivos de control en 17 dominios, mapeados a ISO, NIST y PCI, con la responsabilidad repartida entre proveedor y cliente.
> - **CAIQ** (*Consensus Assessments Initiative Questionnaire*): cuestionario de sí/no derivado de la CCM.
> - **STAR Registry** (*Security, Trust, Assurance and Risk*): **Level 1** = autoevaluación (CAIQ publicado); **Level 2** = auditoría de un tercero vía ISO/IEC 27001 o SOC 2.
> - Pista: *"...evaluate cloud providers with a **standardized questionnaire**"* → **CAIQ / STAR**.

## 17. Audits vs assessments vs certifications {#auditorias}

**La idea en una frase:** un **assessment** evalúa para mejorar (puede hacerlo tu equipo); un **audit** verifica formalmente y con independencia contra criterios; una **certification** es la declaración de un organismo acreditado de que cumples una norma certificable.

> [!ANALOGY] El coche
> **Assessment** = la revisión de tu mecánico; **audit** = la inspección técnica oficial; **certification** = la pegatina que te dan si la pasas. *Dónde se rompe:* algunas auditorías (SOC 2) acaban en una *attestation*, no en una pegatina.

| | Internal security assessment | Regulatory audit | External certification |
|---|---|---|---|
| Quién | Equipo propio, consultor o auditoría interna | Regulador (p. ej. la OCR para HIPAA) | **Certification body** acreditado (ISO/IEC 17021-1, 27006) |
| Resultado | Hallazgos y plan de mejora (*readiness*) | Hallazgos, correcciones y sanciones | Certificado (ISO 27001: 3 años, vigilancia anual) |

> [!EXAM] Pistas
> *"...third party **issues a certificate**"* → **certification**; *"...regulator **may impose penalties**"* → **regulatory audit**; *"...**gap analysis** before the audit"* → **readiness assessment**. Recuerda el modelo de las tres líneas (IIA, 2020): operación, riesgo/cumplimiento e **internal audit** independiente, que por eso no opera controles.

## 18. Privacy regulations comparadas {#leyes-privacidad}

| | **GDPR** (UE) | **CCPA/CPRA** (California) | **LGPD** (Brasil) | **COPPA** (EE. UU.) |
|---|---|---|---|---|
| Aplica a | Datos de personas que están en la UE (extraterritorial) | Empresas sobre umbrales (más de $25 millones de ingresos ajustados, 100 000 consumidores u hogares, o la mitad de ingresos por vender o compartir datos) | Datos tratados en Brasil o de personas en Brasil | Servicios online dirigidos a **menores de 13** |
| Modelo | **Base legal** previa (6 bases) | Transparencia + **opt-out** de la venta (opt-in para menores de 16) | Base legal (10 bases) | **Verifiable parental consent** |
| Supervisor | Autoridades nacionales | **CPPA** y fiscal general | **ANPD** | **FTC** |
| Sanción máxima | 20 millones de euros o 4 % de la facturación mundial | Multa por violación; acción privada por ciertas brechas | 2 % de la facturación en Brasil, hasta R$50 millones por infracción | Multa civil por violación |

> [!HOW] Derechos y novedades
> GDPR y LGPD comparten acceso, rectificación, supresión, portabilidad, oposición y revisión de decisiones automatizadas; la CCPA/CPRA da derecho a saber, borrar, corregir, hacer opt-out, limitar el uso de datos sensibles y no ser discriminado. La **COPPA Rule de 2025** (vigente desde el 23 de junio de 2025; obligatoria desde el 22 de abril de 2026) exige consentimiento parental **separado** para revelar datos a terceros, **política de retención** y **programa de seguridad** escritos, e incluye los identificadores biométricos.
>
> Pistas: *"...EU residents, 72 hours, DPO"* → **GDPR**; *"...California, opt out of the sale"* → **CCPA/CPRA**; *"...Brazil, ANPD"* → **LGPD**; *"...children under 13"* → **COPPA**. Trampa: GDPR protege a quien **está en la UE**, no solo a sus ciudadanos.

## 19. Cumplimiento transjurisdiccional {#transjurisdiccional}

### 19.1 e-discovery y legal hold {#legal-hold}

**La idea en una frase:** cuando un litigio o una investigación es **razonablemente previsible**, debes **preservar** la información relevante (**legal hold**) aunque la retención diga que toca borrarla, y entregarla después de forma defendible (**e-discovery**).

> [!ANALOGY] El precinto de la escena
> El legal hold es la cinta policial: desde que se sabe que habrá juicio, nadie limpia ni tira nada de la "escena" (buzones, chats, logs, backups relevantes), aunque toque recoger la basura (la retention policy).
> *Dónde se rompe:* la cinta rodea un lugar; el hold se aplica a **personas (custodians) y repositorios** repartidos entre cloud, SaaS y dispositivos.

> [!HOW] Cómo funciona
> 1. **Trigger**: demanda, carta de reclamación o investigación regulatoria; no esperes a la citación formal.
> 2. Legal emite el **hold notice** a los **custodians** y a TI, y se suspenden los borrados automáticos (correo, rotación de logs, cuentas de quien se va).
> 3. Se preserva **in place** (*in-place hold* de Microsoft 365, *legal hold* de S3 Object Lock) o se recoge con **chain of custody**, siguiendo el **EDRM**: identification → preservation → collection → processing → review → analysis → production → presentation (la revisión de 2026 añade *disposition*).
> 4. Legal **libera** el hold al cerrar el asunto.
>
> Destruir evidencia relevante es **spoliation**: sanciones judiciales en EE. UU. (FRCP 37(e)) e incluso delitos (SOX, sección 802).

> [!WHY] ¿Por qué tanta prisa?
> Porque el deber de preservar nace con la previsión del litigio, no con la demanda: si una purga automática borra evidencia después, el tribunal puede imponer medidas correctivas, y sanciones graves si hubo intención de privar a la otra parte de esa información.

> [!EXAM] Pista
> *"...notice of a **lawsuit**; email is deleted after 90 days"* → **legal hold** inmediato sobre custodios y sistemas relevantes. Vocabulario: *ESI* (*electronically stored information*), *custodian*, *preserve*, *spoliation*.

### 19.2 Due diligence vs due care {#due-care}

> [!HOW] La distinción que pide el examen
> - **Due diligence** = **investigar y conocer** (evaluar riesgos, revisar el SOC 2 antes de firmar, examinar una empresa antes de comprarla): "hacer los deberes".
> - **Due care** = **actuar** como lo haría una persona prudente con lo que sabes (implantar y mantener controles, parchear, formar): "hacer lo correcto, de forma continuada".
> - Si **sabías** y **no actuaste**, hay **negligence**.
>
> | Situación | Es... |
> |---|---|
> | Revisar los pentests de la empresa que vas a adquirir | **Due diligence** |
> | Tras la compra, desplegar MFA y corregir los hallazgos | **Due care** |
> | Pedir el SOC 2 Type II y el SIG a un proveedor candidato | **Due diligence** |
> | Revisar cada trimestre los accesos privilegiados | **Due care** |

### 19.3 Export controls {#export-controls}

> [!HOW] Lo esencial
> - **EAR** (Departamento de Comercio, BIS): bienes de **doble uso**, incluido casi todo el **cifrado** comercial (Categoría 5, Parte 2); el de mercado masivo suele salir con la **License Exception ENC**. **ITAR** (Departamento de Estado, DDTC): artículos, datos técnicos y servicios de **defensa**, más estricto.
> - **Wassenaar Arrangement**: 42 estados coordinan listas de armas convencionales y bienes de doble uso.
> - **Deemed export**: dar acceso a tecnología controlada a un **extranjero dentro de tu país** cuenta como exportación; afecta a quién administra repositorios ITAR o da soporte cloud (de ahí regiones como AWS GovCloud (US), operadas por personal estadounidense). Las **sanciones** (OFAC) limitan a quién vendes.

### 19.4 Contractual obligations {#contratos}

| Acuerdo | Qué fija |
|---|---|
| **MSA** / **SOW** | Términos generales (responsabilidad, jurisdicción, **right-to-audit**) / entregables, plazos y precio de un proyecto |
| **SLA** | Métricas medibles (disponibilidad, respuesta) y penalizaciones (*service credits*) |
| **NDA** | Confidencialidad de lo que se comparte |
| **DPA** (*data processing agreement*) | Obligaciones del encargado (GDPR art. 28): instrucciones, subencargados, seguridad, brechas, borrado |
| **BAA** (*business associate agreement*) | Obligaciones HIPAA de quien trata PHI por cuenta de otro |
| **ISA / MOU** | Requisitos técnicos de una interconexión / acuerdo de intenciones |

> [!TRAP] Trampas
> - Un SLA no protege datos personales (para eso, **DPA** o **BAA**) y un NDA no da derecho a auditar.
> - La jurisdicción del contrato no anula la ley de privacidad de los afectados: las obligaciones se **suman**.

> [!QUIZ] Un proveedor de soporte de EE. UU. accederá a historias clínicas de pacientes de EE. UU. y de la UE. ¿Qué acuerdos necesitas?
> Un **BAA** (HIPAA), un **DPA** con mecanismo de transferencia (SCC o Data Privacy Framework) y, en el contrato, **right-to-audit**, plazos de aviso de brechas y un **SLA**.

## 20. Comparativas y decisiones {#decisiones}

| Si el escenario dice... | Elige |
|---|---|
| "management intent" / "must, measurable" / "minimum configuration" | **Policy** / **Standard** / **Baseline** |
| "cannot meet the standard" | **Exception** con controles compensatorios y caducidad |
| "unclear ownership" / "which services depend on this server" | **RACI** / **CMDB** |
| "align IT with business goals" / "standardize incident and change" | **COBIT** / **ITIL** |
| "developers need realistic data" | **Masking**, **tokenization** o **synthetic data** |
| "residual risk exceeds tolerance" | Tratar más o **escalar** |
| "vendor provides a Type I report" / "lose no more than 15 minutes of data" | **SOC 2 Type II** / **RPO** con journaling |
| "ransomware deleted the backups" | Backups **inmutables** + **offline** |
| "litigation is anticipated" | **Legal hold** |
| "gatekeeper", "sideloading" | **DMA** |

## Resumen en inglés (Read it like the exam) {#resumen-en}

**Governance** turns management intent into enforceable rules: a **policy** states intent, **standards** set mandatory and measurable requirements, **baselines** fix minimum configurations, **procedures** give step-by-step instructions and **guidelines** recommend. When a system cannot comply, grant a time-bound **exception** with **compensating controls**. A **RACI matrix** needs exactly one **Accountable** role per activity. **COBIT** governs enterprise IT, while **ITIL** manages services and **change enablement**. Keep an **asset inventory** and a **CMDB**, use **GRC tools** to map one control to many frameworks, and never copy production data into lower environments: **mask**, **tokenize** or use **synthetic data**.

**Risk management** compares analyzed risk with the board's **risk appetite** and **tolerance**. **SLE = AV × EF** and **ALE = SLE × ARO**; a safeguard pays off when the ALE reduction exceeds its annual cost. After you mitigate, transfer, avoid or accept a risk, **validate** the remediation. Stress-test **extreme but plausible scenarios**, assess **vendors** and **subprocessors** with **SOC 2 Type II** reports and **DPAs**, and let the **BIA** set the **MTD**, **RTO** and **RPO**. Keep **immutable** and **offline** backups.

**Compliance** depends on industry and jurisdiction: **HIPAA**, **GLBA**, **SOX**, **PCI DSS**, **FedRAMP**, **CMMC**, **NERC CIP**, **GDPR** (72-hour notification), **CCPA/CPRA**, **LGPD**, **COPPA** and the **DMA**. Issue a **legal hold** when litigation is reasonably anticipated, perform **due diligence** before you commit and **due care** while you operate, and respect **export controls** on cryptography.

## Glosario de la semana {#glosario}

:::glossary w02

## Cobertura de objetivos {#cobertura}

| Sub-tema oficial (EN) | Dónde |
|---|---|
| **1.1** Policies, procedures, standards, guidelines | [§1](#documentacion) |
| Awareness and training: phishing, security, social engineering, privacy, operational security, situational awareness | [§2.1](#awareness) |
| Communication, reporting, management commitment | [§2.2](#comunicacion) |
| RACI matrix | [§2.3](#raci) |
| COBIT, ITIL | [§3](#cobit-itil) |
| Asset management life cycle, CMDB, inventory | [§4](#change-config) |
| GRC tools: mapping, automation, compliance tracking, documentation, continuous monitoring | [§5](#grc-tools) |
| Staging environments: production, development, testing, QA; data life cycle management | [§6](#staging) |
| **1.2** Impact analysis: extreme but plausible scenarios | [§7.6](#escenarios-extremos) |
| Quantitative vs. qualitative analysis; risk assessment frameworks | [§7.2](#cuantitativo), [§7.5](#frameworks-riesgo) |
| Appetite/tolerance | [§7.1](#ciclo-riesgo) |
| Risk prioritization, severity impact, remediation, validation | [§7.3](#risk-register), [§7.4](#remediacion) |
| Supply chain, vendor and subprocessor risk | [§8](#terceros) |
| Business continuity/disaster recovery, testing, connected/disconnected backups | [§9](#bcdr) |
| Remote journaling, interference, antitampering | [§10](#integridad) |
| Data leak response, sensitive/privileged data breach, incident response testing, reporting, encryption | [§11](#confidencialidad) |
| Data subject rights, data sovereignty, biometrics | [§12](#privacidad) |
| Crisis management, breach response | [§13](#crisis) |
| **1.3** Healthcare, financial, government, utilities | [§14](#industria) |
| PCI DSS, ISO/IEC 27000 series, DMA | [§15](#estandares) |
| Benchmarks, foundational best practices, CIS | [§16.1](#benchmarks) |
| SOC 2, NIST CSF, CSA | [§16.2](#soc2), [§16.3](#nist-csf), [§16.4](#csa) |
| External certification bodies, internal security assessments, regulatory audits | [§17](#auditorias) |
| GDPR, CCPA, LGPD, COPPA | [§18](#leyes-privacidad) |
| e-discovery, legal holds, due diligence, due care, export controls, contractual obligations | [§19](#transjurisdiccional) |

## Practica {#practica}

- Preguntas interactivas: [objetivo 1.1](../evaluaciones/practica.html?obj=1.1) · [objetivo 1.2](../evaluaciones/practica.html?obj=1.2) · [objetivo 1.3](../evaluaciones/practica.html?obj=1.3)
- Lab: [Lab 16 — Risk & BIA workshop](../labs/lab-16-risk-bia/index.html) (SLE/ALE, tratamiento, BIA, backups, pruebas DR, regulaciones, subprocessors, legal hold y notificación de brechas).
