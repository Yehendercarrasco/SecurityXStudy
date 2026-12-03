# Semana 02 — Gobierno, riesgo y cumplimiento (Governance, Risk & Compliance)

> [!KEY] Qué vas a dominar
> Esta semana aprendes cómo una organización **decide** su seguridad (*governance*), **prioriza** qué proteger y cuánto invertir (*risk management*) y **demuestra** que cumple (*compliance*). Es el núcleo del dominio 1 (20 % del examen). CAS-005 no te pide recitar leyes: te sienta en la silla del CISO y te pide la opción **BEST** según el apetito de riesgo, el regulador, el contrato o el presupuesto.
> **Objetivos CAS-005:** 1.1 (Given a set of organizational security requirements, implement the appropriate governance components) · 1.2 (Given a set of organizational security requirements, perform risk management activities) · 1.3 (Explain how compliance affects information security strategies)

:::toc

## 0. Fundamentos previos {#fundamentos}

> [!TIP] Repaso exprés
> Si algo de esta sección te suena nuevo, repásalo en la Semana 00: [Security+ · gobierno y riesgo](../semana-00-nivelacion/teoria-security-plus.md#sp-gobierno) · [Security+ · conceptos y tipos de control](../semana-00-nivelacion/teoria-security-plus.md#sp-conceptos) · [Security+ · change management](../semana-00-nivelacion/teoria-security-plus.md#sp-cambio).

Antes de entrar en documentos, marcos y leyes, conviene fijar el vocabulario con el que se habla todo el tema. Casi todo lo que viene después es una combinación de estas piezas.

- **Governance** responde a quién fija la dirección, quién decide y quién rinde cuentas. **Risk management** responde a qué proteger, cuánto y en qué orden. **Compliance** consiste en cumplir obligaciones externas (leyes, contratos) e internas (políticas) **y demostrarlo con evidencia**: cumplir sin poder demostrarlo, para un auditor, es lo mismo que no cumplir.
- Un **risk** combina la **likelihood** (probabilidad) y el **impact** (daño) de que una **threat** (quien o lo que puede dañar) explote una **vulnerability** (la debilidad) sobre un **asset** (lo que vale). El **inherent risk** es el riesgo antes de aplicar controles; el **residual risk** es el que queda después.
- Los **controls** se clasifican por categoría (**technical**, **managerial**, **operational**, **physical**) y por función (**preventive**, **detective**, **corrective**, **deterrent**, **directive**, **compensating**).
- Los roles son estos: el **board** (la junta directiva), la **senior management** (la alta dirección), el **CISO** (*Chief Information Security Officer*, el responsable de seguridad), el **data owner** (clasifica los datos y aprueba accesos), el **data custodian** (opera backups y permisos), el **data controller** (decide para qué y con qué medios se tratan los datos personales) y el **data processor** (los trata por cuenta de otro). El objetivo 1.2 ordena los riesgos según la **CIA triad** (confidencialidad, integridad, disponibilidad) más la privacidad.

## 1. Documentación del programa {#documentacion}

Cuando una empresa crece, la seguridad deja de vivir en la cabeza de una persona. Si el administrador que "sabía cómo se hacía todo" se marcha, o si dos equipos configuran lo mismo de formas distintas, no hay forma de exigir nada ni de demostrar nada a un auditor. Por eso la dirección escribe su intención en documentos, y cada documento tiene un nivel de obligación, un autor y una firma.

**La idea en una frase:** la dirección expresa su intención en una **policy**; los **standards** y **baselines** la convierten en requisitos medibles, los **procedures** en pasos ejecutables y las **guidelines** aconsejan sin obligar.

> [!ANALOGY] Constitución, ley, reglamento y folleto
> La **policy** es la constitución: pocos principios estables aprobados por la máxima autoridad. El **standard** es la ley concreta ("máximo 120 km/h"): obligatoria y medible. El **procedure** es el reglamento ("cómo se tramita una multa, paso a paso"). La **guideline** es el folleto de consejos: útil, pero nadie te multa por ignorarlo.
> *Dónde se rompe:* un standard no pasa por la "junta"; lo aprueba el CISO o un comité.

La realidad tangible es mucho más prosaica: cada uno de estos documentos es un archivo (normalmente un PDF o una página de wiki) con un número de versión, un propietario y una fecha de revisión, guardado en un repositorio documental o un portal de políticas donde los empleados pueden consultarlo. La firma de quien lo aprueba, y el registro de que cada empleado lo ha leído, son la evidencia que luego pedirá el auditor.

> [!HOW] Qué es cada documento
> 1. **Policy**: dice **qué** se exige y **por qué**, con alcance, roles y consecuencias. Es obligatoria, neutral respecto a la tecnología y se revisa cada año. La aprueba la **senior management** o el **board**, y esa firma es la evidencia del **management commitment** (ejemplos: la *Information Security Policy* y la *AUP*, *Acceptable Use Policy*).
> 2. **Standard**: fija requisitos **obligatorios y medibles** ("AES-256 en reposo", "MFA en todo acceso remoto"). Lo aprueba el CISO o un comité, y es lo que realmente se audita.
> 3. **Baseline**: es la configuración mínima segura de **una plataforma concreta**. Se deriva de un **CIS Benchmark** o un **STIG** (§16.1) y se aplica con GPO, Intune o IaC; cualquier desviación posterior se llama **configuration drift**.
> 4. **Procedure** (SOP, *Standard Operating Procedure*): son pasos **obligatorios** y repetibles. Lo aprueba el dueño del proceso y cambia a menudo.
> 5. **Guideline**: es una recomendación **no obligatoria** (*should*, no *must*).

Fíjate en cómo baja un mismo tema por toda la jerarquía. La figura lo hace con la autenticación, y justo debajo lo tienes narrado.

![Jerarquía documental: policy → standard/baseline → procedure, con guidelines como recomendación y un ejemplo completo para el tema "autenticación"](../shared/img/w02-piramide-documental.svg)

> [!REAL] Un mismo tema en toda la jerarquía
> La **policy** pide una fuerza de autenticación proporcional a la clasificación de los datos. El **standard** concreta que se exige MFA y que, si la contraseña es el único factor, debe tener 15 caracteres y no caducar periódicamente (NIST SP 800-63B-4). La **baseline** es la GPO del CIS Benchmark que lo implanta en los equipos. El **procedure** describe el reset de MFA con callback. Y la **guideline** recomienda usar un gestor de contraseñas.

Ahora piensa en qué pasa cuando un activo real no puede cumplir el standard. Ni se ignora la norma ni se reescribe la policy: se gestiona una excepción.

> [!HOW] El proceso de excepciones
> Si un activo no puede cumplir (por ejemplo, un HMI legacy sin EDR), se sigue este camino:
> 1. El solicitante documenta la **business justification** y el alcance, es decir, por qué el negocio lo necesita así y qué sistemas afecta.
> 2. Seguridad evalúa el riesgo y propone **compensating controls** (segmentación, monitorización, jump host con MFA) que reduzcan el riesgo por otra vía.
> 3. Aprueba el **risk owner** con autoridad suficiente, nunca el solicitante, porque quien pide la excepción no puede ser quien la autoriza.
> 4. La excepción **caduca** (por ejemplo, a los 90 días) y queda registrada. Al vencer, se renueva, se cierra o se remedia.

> [!WHY] ¿Por qué tantos niveles?
> Porque cada nivel cambia a una velocidad distinta. Si "AES-256" estuviera escrito en la policy, cada cambio técnico tendría que volver a la junta para su aprobación. Y, además, para auditar hace falta algo medible, y eso es el standard.

> [!EXAM] Cómo lo verás en inglés
> - Colocaciones: *draft / approve / enforce a policy*, *mandatory standard*, *step-by-step procedure*, *non-binding guideline*, *grant an exception*.
> - *"...statement of **management's intent**"* → **policy**; *"...laptops **must** use AES-256"* → **standard**; *"...**minimum configuration**"* → **baseline**; *"...**step-by-step**"* → **procedure**; *"...**recommended**"* → **guideline**; *"a legacy system cannot comply"* → **exception + compensating controls + expiration date**.

> [!TRAP] Distractores típicos
> - Confundir **standard** (*must*, obligatorio) con **guideline** (*should*, recomendado).
> - Responder "actualizar la policy" cuando el problema es técnico, o conceder excepciones permanentes aprobadas por quien las pide.

> [!QUIZ] Un HMI con Windows 7 no admite el agente EDR que exige el standard de endpoints. ¿Qué haces?
> Una **exception** documentada: justificación, análisis de riesgo, controles compensatorios (zona OT aislada, allowlisting, monitorización pasiva), aprobación del risk owner y caducidad ligada al reemplazo.

## 2. Gestión del programa de seguridad {#programa}

Tener documentos no basta: hace falta que las personas los conozcan, que la dirección los respalde y que cada tarea tenga un responsable. Esta sección recorre esas tres piezas, en ese orden.

### 2.1 Awareness and training {#awareness}

Un empleado recibe un correo que parece de su jefe y hace clic. El cortafuegos más caro del mundo no lo evita, porque la persona es quien abre la puerta. De ahí nace la formación: no para que la gente "sepa de seguridad", sino para que cambie lo que hace.

**La idea en una frase:** **awareness** cambia lo que la gente **percibe**; **training** cambia lo que **sabe hacer** en su rol. Lo que se mide es el comportamiento, no la asistencia.

> [!ANALOGY] La vacuna
> Una simulación de phishing es una exposición controlada para que el "sistema inmune" de la persona reaccione cuando llegue la amenaza real, con refuerzos periódicos y dosis específicas para los grupos de mayor riesgo.
> *Dónde se rompe:* si castigas a quien hace clic, la gente deja de reportar, y eso es peor que el clic.

En la práctica, una simulación es un correo falso que envía el propio equipo de seguridad (normalmente con una plataforma especializada). Si el usuario hace clic o introduce credenciales, la plataforma lo registra y le muestra al instante una página de aprendizaje; si pulsa el botón de reporte del cliente de correo, el mensaje llega al equipo de seguridad. Esos registros son las métricas.

> [!HOW] Audiencias, temas y métricas
> 1. **Todo el personal**: **phishing**, **social engineering** (vishing, smishing, pretexting), higiene de **security**, **privacy** (cómo tratar la PII) y cómo reportar un incidente.
> 2. **Role-based training**: cada rol recibe lo que le toca. Los devs, secure coding; finanzas, **BEC** (*business email compromise*, el fraude por correo que suplanta a un directivo o proveedor); el help desk, verificar la identidad antes de resetear MFA; los ejecutivos, whaling y deepfakes.
> 3. **OPSEC** (*operations security*) consiste en no revelar lo que ayuda al adversario: viajes, proyectos, fotos de badges. **Situational awareness** es reconocer el riesgo del contexto, por ejemplo esperar un phishing dirigido justo después de anunciar una fusión.
> 4. Las **phishing simulations** deben ser periódicas y de dificultad creciente, con aprendizaje inmediato y botón de reporte. Se miden con **click rate**, **credential submission rate**, **report rate**, **time to report** y **repeat clickers**. La mejor señal de madurez es que suba el **report rate**, porque cada usuario que reporta es un sensor para el SOC.

> [!REAL] El help desk como objetivo
> Según lo publicado, el ataque de 2023 a MGM Resorts empezó con una llamada al help desk suplantando a un empleado (impacto estimado en su 8-K: unos $100 millones). Por eso el procedure de reset y el training del help desk son controles de primera línea (referencia: NIST SP 800-50 Rev. 1).

> [!EXAM] Cómo lo verás en inglés
> - *run a phishing simulation*, *reporting rate*, *role-based training*, *acknowledge the AUP*.
> - *"Which metric BEST demonstrates effectiveness?"* → **report rate** al alza, no el % de cursos completados (eso mide actividad). *"...attackers called the service desk impersonating an employee"* → **procedure de verificación + training del help desk**.

### 2.2 Communication, reporting y management commitment {#comunicacion}

Imagina que presentas a la junta una lista de 1.200 CVE críticos. Nadie sabe qué hacer con ella, así que no se decide nada y el presupuesto no llega. La dirección solo se compromete con lo que entiende, y eso exige traducir la seguridad al idioma del negocio.

> [!HOW] Reporting a la junta y compromiso de la dirección
> Sin **management commitment** no hay presupuesto, autoridad ni cultura. Para conseguirlo, se le reporta a la dirección en términos de negocio ("el 8 % de los sistemas de facturación está fuera del SLA de parcheo y el riesgo residual supera la tolerancia", no "1.200 CVE críticos"). Se usan **KPI** (indicadores de rendimiento del programa) y **KRI** (indicadores de riesgo, señales tempranas como las cuentas privilegiadas sin MFA), se compara con el **risk appetite**, se **piden decisiones** y se escalan de inmediato los incidentes materiales.
>
> El compromiso se demuestra aprobando la policy, asignando roles y presupuesto y presidiendo la **management review** (*tone at the top*, el ejemplo que da la cúpula). Lo exigen ISO/IEC 27001 (cláusula 5.1), NIS2 (órganos de dirección responsables y formados) y la SEC (el 10-K describe cómo supervisa la junta el riesgo cyber). Trampa: un listado de CVE no es un informe para la junta.

### 2.3 Matriz RACI {#raci}

¿Quién aprueba el cambio en el firewall? Si la respuesta es "todos" o "no sé", el control que era de todos no lo hace nadie. La matriz RACI existe para que esa pregunta tenga siempre una respuesta única.

**La idea en una frase:** una **RACI matrix** asigna por actividad quién la ejecuta (**Responsible**), quién responde por el resultado (**Accountable**), a quién se consulta antes (**Consulted**) y a quién se informa después (**Informed**).

> [!ANALOGY] Una mudanza
> Los operarios cargan las cajas (**R**); tú firmas el contrato y respondes si algo sale mal (**A**); a tu pareja le **consultas** dónde va cada mueble (**C**, ida y vuelta); al portero le **informas** del día (**I**, una sola vía).
> *Dónde se rompe:* en casa pueden mandar dos; en RACI **nunca** hay dos A en una actividad.

En la realidad, una RACI es simplemente una tabla (una hoja de cálculo o una página de wiki) que se anexa a la policy o al procedure y se guarda con ellos. Esa tabla es lo primero que consulta un auditor para saber a quién pedir la evidencia de cada control.

> [!HOW] Reglas de construcción
> 1. Las filas son actividades y las columnas son **roles**, no personas, para que la matriz sobreviva a los cambios de plantilla.
> 2. Cada actividad tiene **exactamente una A** (dos A equivalen a ninguna) y al menos una R. La A puede ser también R.
> 3. Conviene poner pocas C, porque cada consulta añade latencia. La matriz se revisa con cada reorganización u outsourcing.

![RACI de ejemplo para la revisión trimestral de accesos de un ERP: una sola A por fila](../shared/img/w02-raci.svg)

> [!WHY] ¿Por qué una sola A?
> Porque casi todos los fallos de gobierno son de **accountability**: el control que "era de todos" no lo hace nadie. Con una sola A, el auditor sabe a quién pedir la evidencia. Existen variantes, como **RASCI** (añade *Supportive*) y **DACI**.

> [!EXAM] Cómo lo verás en inglés
> *Accountable = owns / signs off*; *Responsible = performs*; *Consulted = provides input before*; *Informed = kept up to date*. Pistas: *"ownership is unclear"*, *"two managers both approve"* → **RACI** con una sola A.

> [!TRAP] Trampas
> - El R hace; el A responde. Se delega la ejecución, no la rendición de cuentas.
> - **Internal audit** como R o A de un control operativo rompe su independencia: como mucho, **I**.

## 3. Governance frameworks: COBIT vs ITIL {#cobit-itil}

Si en el examen te dan un escenario con "alinear la TI con los objetivos del negocio" y otro con "estandarizar cómo se atienden incidentes y cambios", la pregunta real es qué marco corresponde a cada nivel de la organización. Un marco de gobierno es, en la práctica, un documento publicado (libros y guías de la propia entidad que lo mantiene) del que una empresa toma objetivos y procesos para construir sus políticas internas.

**La idea en una frase:** **COBIT** define **qué** debe lograr y controlar la empresa con su tecnología y cómo se gobierna; **ITIL** define **cómo** se entregan y operan los servicios de TI.

> [!ANALOGY] El consejo del hospital y el manual de enfermería
> **COBIT** es el consejo: fija objetivos, asigna recursos y supervisa resultados y riesgos. **ITIL** es el manual del personal: cómo se atiende una urgencia o se cambia un protocolo sin poner a nadie en riesgo.
> *Dónde se rompe:* COBIT también tiene objetivos operativos que se mapean con ITIL; se complementan.

> [!HOW] COBIT 2019 (ISACA)
> 1. Separa **governance** de **management**. El governance es **EDM** (*Evaluate, Direct and Monitor*) y lo ejerce la junta. El management se reparte en **APO** (*Align, Plan and Organize*), **BAI** (*Build, Acquire and Implement*), **DSS** (*Deliver, Service and Support*) y **MEA** (*Monitor, Evaluate and Assess*).
> 2. Tiene **40 objetivos**, por ejemplo APO12 *Managed Risk*, APO13 *Managed Security*, BAI06 *Managed IT Changes* y BAI10 *Managed Configuration*.
> 3. La **goals cascade** baja desde las necesidades de los stakeholders hasta los **enterprise goals** y los **alignment goals**, y el marco mide la madurez con **capability levels** (0-5).

> [!HOW] ITIL 4
> 1. Su núcleo es el **Service Value System**: 7 **guiding principles**, governance, **service value chain**, 34 **practices** y **continual improvement**.
> 2. Las prácticas clave para este examen son **change enablement**, **incident** y **problem management**, **IT asset management**, **service configuration management** e **information security management**.
> 3. Distingue tres tipos de cambio: **standard** (preautorizado, de bajo riesgo), **normal** (lo autoriza una **change authority**, por ejemplo un **CAB**, *Change Advisory Board*) y **emergency** (vía rápida y revisión posterior).
> 4. CAS-005 se escribió sobre ITIL 4; ya existe **ITIL (Version 5)**, pero los conceptos que se preguntan no cambian.

> [!WHY] ¿Por qué separar governance de management?
> Porque quien fija objetivos y supervisa (la junta) no debe ser quien ejecuta: solo así puede pedir cuentas. ITIL vive en la ejecución; COBIT, en la dirección y el control.

> [!EXAM] Cuándo cada uno
> *"...align IT investments with **business objectives**, board responsibilities, capability"* → **COBIT**. *"...standardize **incident and change** processes"* → **ITIL**. Trampa: COBIT no certifica organizaciones como lo hace ISO/IEC 27001.

## 4. Change and configuration management {#change-config}

Un viernes por la tarde alguien "mejora" una regla del firewall sin avisar y el lunes los pagos no funcionan. Nadie sabe qué cambió, quién lo hizo ni de qué dependía esa regla. Esta sección trata de evitar exactamente eso: saber qué tienes, saber cómo se relaciona y controlar cómo cambia.

**La idea en una frase:** no proteges lo que no sabes que tienes (**inventory**), no prevés el impacto de un cambio sin conocer las dependencias (**CMDB**) y no mantienes la seguridad si los cambios entran sin control (**change management**).

### 4.1 Asset management life cycle {#ciclo-activos}

Un activo no aparece y desaparece de golpe: pasa por etapas, y cada etapa tiene un riesgo distinto. Un portátil puede llegar manipulado, quedarse sin parches durante años o acabar en un contenedor con los datos de un cliente. El ciclo de vida pone un control en cada paso.

> [!HOW] De la compra a la destrucción
> 1. **Plan/request**: se solicita el activo con sus requisitos de seguridad desde el principio.
> 2. **Acquire**: se compra a proveedores autorizados, para reducir el riesgo de hardware falsificado o manipulado.
> 3. **Register**: se le pone un *asset tag* (la etiqueta física) y se da de alta en el inventario o la CMDB, con su **owner** y su clasificación.
> 4. **Deploy** con la **baseline**; después **operate/maintain**: parches, cambios controlados y vigilancia del **EOL** (*end of life*, cuando el fabricante deja de dar soporte).
> 5. **Decommission**: se retiran cuentas, certificados y licencias asociados.
> 6. **Dispose**: se aplica la **sanitization** según NIST SP 800-88 (**clear**, **purge**, **destroy**), o **cryptographic erase** en discos cifrados, y se guarda un **certificate of destruction** con su **chain of custody**.

### 4.2 Inventory vs CMDB {#cmdb}

Dos cosas que se confunden: saber qué tienes y saber cómo se conecta. El inventario te dice que existe el servidor; la CMDB te dice que, si lo apagas, tres aplicaciones dejan de funcionar.

> [!ANALOGY] Lista de invitados y árbol genealógico
> El **inventory** es la lista de invitados; la **CMDB** es el árbol genealógico: muestra **cómo se relacionan** ("si la abuela no viene, tampoco los tres nietos que la traen en coche"). Para el impacto de un cambio necesitas el árbol.
> *Dónde se rompe:* la CMDB solo sirve si se mantiene al día con **discovery** automático.

La CMDB (*Configuration Management Database*) es, en concreto, una base de datos dentro de una herramienta ITSM; el inventario suele vivir en una herramienta de ITAM (*IT Asset Management*). Esta tabla te ayuda a decidir cuál usar según la pregunta del escenario.

| | Inventory (ITAM) | CMDB |
|---|---|---|
| Guarda | Activos: owner, ubicación, coste, licencia, fin de soporte | **Configuration items (CI)**, atributos y **relaciones** (*runs on*, *depends on*) |
| Responde | "¿Qué tenemos y de quién es?" | "Si cambio este CI, ¿qué servicios caen?" |

> [!WHY] Sin inventario no hay seguridad
> No parcheas el servidor que no conoces ni monitorizas el bucket que nadie registró. Por eso **CIS Controls v8** empieza por los inventarios de activos y de software, y **NIST CSF 2.0** abre Identify con **ID.AM** (*Asset Management*).

> [!HOW] Change management
> 1. Se abre una **RFC** (*request for change*) con el motivo, la ventana y un **backout plan** (cómo deshacerlo si sale mal), y un **impact analysis** apoyado en la CMDB.
> 2. La change authority o el CAB aprueba, salvo que sea un *standard change* ya preaprobado.
> 3. Se implementa en una **maintenance window**, tras haberlo probado fuera de producción.
> 4. Se hace una **post-implementation review** y se actualizan la CMDB y la baseline. Después, **configuration management** vigila el **drift** (NIST SP 800-128).

> [!EXAM] Cómo lo verás en inglés
> *"...outage after a firewall change made **without approval**"* → **formal change management**; *"...which services **depend on** the cluster"* → **CMDB**; *"...**unknown devices** on the network"* → **asset inventory** + discovery.

> [!TRAP] Trampas
> - Si preguntan por dependencias o por el impacto de un cambio, la respuesta es la CMDB, no el inventario.
> - Un **emergency change** también se registra y se revisa; solo cambia el momento de la aprobación.

## 5. Herramientas GRC {#grc-tools}

Una empresa que cumple a la vez ISO 27001, SOC 2 y PCI DSS suele descubrir que cada auditor le pide "evidencia de MFA" con un formato distinto, y que tres equipos están capturando pantallas del mismo control. Las plataformas GRC (*Governance, Risk and Compliance*) nacieron para acabar con esa duplicación.

**La idea en una frase:** una plataforma **GRC** centraliza controles, riesgos, evidencias y obligaciones para probar un control **una vez** y reutilizarlo en **muchos** frameworks.

> [!ANALOGY] El adaptador de viaje universal
> Un solo cargador (tu control real, p. ej. MFA) y un adaptador para los enchufes de cada país (NIST, ISO, PCI, SOC 2): eso es **control mapping**.
> *Dónde se rompe:* algunos enchufes piden más voltaje (PCI exige MFA en **todo** acceso al CDE); el mapeo debe marcar esas brechas.

> [!HOW] Las cinco funciones del objetivo
> 1. **Mapping**: la empresa mantiene un **common control framework** propio, vinculado a cada marco (*test once, comply many*).
> 2. **Automation**: conectores por API recogen la evidencia directamente de los sistemas (MFA del IdP, cifrado del MDM, AWS Config).
> 3. **Compliance tracking**: se ve qué % de controles pasa y cuántos hallazgos siguen abiertos por framework.
> 4. **Documentation**: se guardan policies versionadas, aceptaciones, excepciones y trazabilidad.
> 5. **Continuous monitoring**: la herramienta alerta cuando un control falla (bucket público, admin sin MFA) en vez de esperar a la foto anual (NIST SP 800-137, **ISCM**).

> [!WHY] ¿Por qué mapear?
> Porque los marcos piden casi lo mismo con distinto nombre: sin mapeo pagas varias veces por probar el mismo control y cada auditor recibe una evidencia distinta.

La tabla siguiente muestra dos controles reales y el requisito equivalente en cada marco, para que veas que un mismo control del mundo físico se cita con identificadores distintos.

> [!REAL] Un control, muchos marcos
> | Control | Requisitos equivalentes |
> |---|---|
> | MFA administrativo y remoto | SP 800-53 IA-2(1)/(2) · ISO 27001:2022 A.8.5 · PCI DSS 8.4.2 · CIS 6.4/6.5 · CSF 2.0 PR.AA-03 · SOC 2 CC6.1 |
> | Inventario de activos | SP 800-53 CM-8 · ISO 27001:2022 A.5.9 · PCI DSS 12.5.1 · CIS 1.1 · CSF 2.0 ID.AM-01 |


> [!EXAM] Cómo lo verás en inglés
> *"...ISO 27001, SOC 2 and PCI DSS; **reduce duplicate audit effort**"* → **control mapping**. *"...evidence collected **manually**; controls **fail unnoticed** between audits"* → **automation** + **continuous control monitoring**. Trampa: **CCM** también es la *Cloud Controls Matrix* de la CSA (§16.4).

## 6. Data governance en staging environments {#staging}

Un desarrollador necesita reproducir un error y pide "una copia de producción". Es lo más cómodo, pero a partir de ese momento los datos reales de clientes viven en un portátil, en un entorno con permisos amplios y sin monitorización. La brecha de datos más barata de provocar es la que sale de un entorno de pruebas.

**La idea en una frase:** los datos de producción no viajan tal cual a **development**, **testing** o **QA**, porque allí los controles son más débiles: se usan datos enmascarados, tokenizados o sintéticos, y cada dato se gobierna durante todo su **data life cycle**.

> [!ANALOGY] Los ensayos de teatro
> En los ensayos se usan joyas de bisutería con el mismo peso y aspecto que las reales; las auténticas (los datos reales) solo salen en la función, con seguridad en la puerta.
> *Dónde se rompe:* algunas pruebas necesitan realismo estadístico; por eso hay técnicas que preservan formato y relaciones.

> [!HOW] Entornos y técnicas
> 1. **Production**: datos reales y controles completos.
> 2. **Development** (permisos amplios, terceros): se usa **synthetic data**, generada con la estructura y la distribución reales pero sin personas reales.
> 3. **Testing**: se aplica **static data masking** (sustitución irreversible que conserva formatos y relaciones) y **subsetting** (solo la muestra necesaria).
> 4. **QA/staging**: se usa **tokenization** (un token sin relación matemática con el dato, cuyo mapeo vive en un **token vault** fuera del entorno) o **format-preserving encryption**.
> 5. **Dynamic data masking** enmascara al consultar según el rol: es útil en producción, pero no frena a quien lee la tabla directamente. El **data owner** aprueba cada copia, que se registra y se borra al terminar.

> [!WHY] ¿Por qué no copiar producción?
> Porque en dev y test hay más personas con más permisos, menos monitorización y a veces terceros: el dato vale lo mismo para un atacante, pero está peor protegido. Además, usarlo para pruebas choca con la limitación de finalidad del GDPR y arrastra el entorno al alcance PCI.

![Data life cycle y flujo de datos de producción a entornos no productivos con synthetic data, masking y tokenization](../shared/img/w02-staging-datos.svg)

Un dato real recorre seis etapas desde que nace hasta que se destruye, y en cada una hay un control distinto.

> [!HOW] Data life cycle management
> **Create** (clasificar, etiquetar, minimizar) → **Store** (cifrado, control de acceso) → **Use** (least privilege, DLP, masking) → **Share** (TLS, DLP, IRM, DPA) → **Archive** (**retention policy**, WORM, legal hold) → **Destroy** (NIST SP 800-88 o **crypto-shredding**: destruir la clave vuelve ilegibles todas las copias).

> [!REAL] Lo que dicen las normas
> PCI DSS v4.0 prohíbe usar PAN reales en pre-producción salvo que ese entorno esté dentro del CDE y protegido como tal (6.5.5), y exige retirar los datos y las cuentas de prueba antes de pasar a producción (6.5.6). ISO/IEC 27001:2022 incluye A.8.31 (separación de entornos), A.8.33 (*test information*) y A.8.11 (*data masking*). En GDPR, el dato **pseudonimizado** sigue siendo personal.

> [!EXAM] Cómo lo verás en inglés
> *"Developers need **realistic data** to reproduce a bug, but it contains PII"* → **static masking** de un subconjunto (o **synthetic data** si no necesitan realismo). *"...a QA database contains **live customer records**"* → eliminarlos, sustituirlos y revisar quién aprobó la copia.

> [!TRAP] Trampas
> - "Cifrar la base de datos de test": los desarrolladores la usan descifrada, así que el dato real sigue expuesto.
> - Pseudonimizar no es anonimizar: con la tabla de correspondencia o el token vault se puede re-identificar.

## 7. Gestión de riesgos {#riesgo}

Ninguna organización puede proteger todo con el mismo esfuerzo: el presupuesto es finito y los riesgos no lo son. La gestión de riesgos existe para decidir con criterio qué proteger primero, qué aceptar y qué no merece la pena gastar. La herramienta central es un documento vivo, el **risk register**, que esta sección va llenando paso a paso.

### 7.1 El ciclo, appetite y tolerance {#ciclo-riesgo}

Antes de medir un solo riesgo hay que contestar otra pregunta: ¿cuánto riesgo está dispuesta a asumir la empresa? Si nadie lo ha dicho, cualquier prioridad es una opinión. Por eso el ciclo empieza en la junta y no en el equipo técnico.

**La idea en una frase:** gestionar riesgo es un ciclo continuo (contexto → identificar → analizar → evaluar → tratar → monitorizar), y **evaluar** solo tiene sentido si la junta fijó antes cuánto riesgo acepta.

> [!ANALOGY] El termostato
> El **risk appetite** es la temperatura elegida (22 °C); la **risk tolerance**, el margen antes de actuar (±2 °C); el **risk threshold**, el valor que dispara la alarma; la **risk capacity**, la temperatura a la que revientan las tuberías.
> *Dónde se rompe:* el termostato actúa solo; en riesgo, alguien con autoridad **decide** el tratamiento.

![Ciclo de gestión de riesgos con el risk register en el centro y las zonas de appetite, tolerance y capacity](../shared/img/w02-ciclo-riesgo.svg)

> [!HOW] El ciclo
> 1. **Frame/context**: se define el alcance, los criterios y el **risk appetite statement** de la junta, que es un documento firmado.
> 2. **Identify**: se listan activos, amenazas y vulnerabilidades. Después se **analyze** la probabilidad y el impacto (§7.2).
> 3. **Evaluate**: se compara con el appetite y la tolerance y se **prioriza**.
> 4. **Treat** (§7.4) y **monitor & review** con KRIs y **validation**.
>
> Todo se anota en el **risk register** y se comunica durante todo el ciclo.

> [!EXAM] Definiciones que el examen separa
> - **Risk appetite**: tipo y cantidad de riesgo que la organización **está dispuesta a perseguir o aceptar**; declaración amplia de la junta (*expansionary*, *conservative* o *neutral*).
> - **Risk tolerance**: **variación aceptable** para un objetivo concreto, medible ("ningún sistema clínico caído más de 4 h"). **Risk threshold**: el **punto de disparo** que obliga a actuar o escalar (un KRI). **Risk capacity**: el **máximo** soportable sin comprometer la supervivencia.
> - *"the residual risk **exceeds** the tolerance"* → más tratamiento o **escalar** al risk owner; nunca aceptarlo a nivel técnico.

### 7.2 Cualitativo vs cuantitativo {#cuantitativo}

¿Cuánto cuesta un ransomware? Una respuesta es "alto"; otra es "$80,000 al año". La primera se decide en minutos pero no sirve para justificar una compra; la segunda sí, pero exige estimar números que nadie conoce con exactitud. De ahí los dos enfoques.

**La idea en una frase:** el **qualitative analysis** ordena riesgos con escalas (bajo/medio/alto, matriz 5×5), de forma rápida y subjetiva; el **quantitative analysis** les pone dinero y frecuencia para compararlos con el coste de los controles.

Para pasar de "alto" a una cifra se encadenan unas pocas fórmulas. Cada una usa el resultado de la anterior, así que léelas en orden.

> [!HOW] La cadena de fórmulas
> 1. **AV** (*asset value*) es el valor del activo (reposición, ingresos que sostiene). **EF** (*exposure factor*) es el % del valor que se pierde en **un** incidente.
> 2. **SLE** (*single loss expectancy*) = **AV × EF**: lo que cuesta un incidente.
> 3. **ARO** (*annualized rate of occurrence*) es cuántas veces ocurre por año (0.25 = una vez cada 4 años).
> 4. **ALE** (*annualized loss expectancy*) = **SLE × ARO**: la pérdida esperada al año.
> 5. **Valor del control** = **ALE antes − ALE después − coste anual del control** (ACS, *annualized cost of safeguard*). Si es positivo, el control se justifica económicamente.

![Flujo cuantitativo AV → SLE → ALE y valor del control, con el ejemplo resuelto del clúster de facturación](../shared/img/w02-ale-flujo.svg)

> [!STEPS] Ejemplo resuelto: ransomware en el clúster de facturación
> - El clúster vale AV $800,000 y un incidente destruye el 40 % (EF 40 %), así que el **SLE es $320,000**. Si ocurre una vez cada 4 años, ARO = 0.25 y el **ALE es $80,000/año**.
> - Con EDR y backups inmutables, el EF baja al 20 % y el ARO a 0.1, de modo que el **ALE después es $16,000**. Los controles cuestan $30,000 al año.
> - **Valor = 80,000 − 16,000 − 30,000 = $34,000 > 0**, así que se justifica. A $70,000/año saldría −$6,000 (aunque una ley podría exigirlo igualmente).
> - Formato del examen: coma de miles y punto decimal (`$1,200,000`, `0.25`).

> [!WHY] ¿Por qué no hacerlo todo cuantitativo?
> Porque ARO y EF suelen ser estimaciones pobres y cuantificar cuesta. Lo habitual es un enfoque **semi-quantitative** (NIST SP 800-30) y cuantificar a fondo solo las grandes inversiones; **FAIR** (§7.5) usa **rangos** y Monte Carlo en vez de un único número.

> [!EXAM] Cómo lo verás en inglés
> *"...exposure factor of Y %, expected **once every five years**"* → ARO = 0.2 → **ALE**. *"...**how much to spend**"* → quantitative; *"...**rank** risks quickly"* → qualitative (**heat map**). Vocabulario: *cost-benefit analysis*, *ROSI*.

> [!TRAP] Trampas
> - El SLE es de **un** incidente; el ALE es **por año**. "Una vez cada 10 años" es ARO = **0.1**, no 10.
> - Un control que cuesta al año más de lo que evita **no** es rentable.

> [!QUIZ] AV = $200,000, EF = 25 % y ocurre dos veces al año. Un control de $60,000 al año baja el ARO a 0.5. ¿Se justifica?
> SLE = $50,000; ALE = $100,000; ALE después = $25,000; valor = 100,000 − 25,000 − 60,000 = **$15,000 > 0**, así que sí se justifica.

### 7.3 Risk register, prioritization y severity impact {#risk-register}

El risk register es una hoja de cálculo o un módulo de la herramienta GRC (§5), con una fila por riesgo. Es el documento que el auditor abre primero para ver si la organización conoce sus riesgos y quién responde de cada uno.

> [!HOW] Registrar y priorizar
> 1. Los campos habituales son: ID, escenario, **risk owner**, likelihood, impact, **inherent risk**, controles, **residual risk**, respuesta, KRI, fecha y estado.
> 2. El **severity impact** se mide en negocio (dinero, personas, regulación, reputación). **FIPS 199** clasifica el impacto en bajo, moderado o alto por cada pilar de la CIA y se queda con el más alto (*high water mark*).
> 3. La **risk prioritization** se hace sobre el riesgo residual frente al appetite, no sobre la severidad técnica aislada. En vulnerabilidades se combinan **CVSS** (severidad), **EPSS** (probabilidad de explotación), **CISA KEV** (las explotadas activamente), y la exposición y criticidad del activo; **SSVC** lo traduce en decisiones (`Track`, `Track*`, `Attend`, `Act`). Un CVSS 9.8 en un laboratorio aislado va **después** de un 7.5 del KEV expuesto a Internet en el sistema de pagos.

### 7.4 Respuesta al riesgo, remediation y validation {#remediacion}

Una vez priorizado un riesgo, solo hay cuatro cosas que se pueden hacer con él. Esta tabla te sirve para elegir la respuesta cuando el escenario describe una acción concreta.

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

Cuando el escenario menciona un organismo o un tipo de sistema, esa pista suele decidir qué framework de riesgo corresponde. La columna "Pista" de esta tabla resume esas señales.

| Framework | Qué aporta | Pista |
|---|---|---|
| **NIST SP 800-30 Rev. 1** | Cómo **realizar** un risk assessment (preparar, conducir, comunicar, mantener) | "conduct a risk assessment" |
| **NIST SP 800-37 Rev. 2 (RMF)** | Prepare, Categorize, Select, Implement, Assess, Authorize, Monitor → **ATO** | "federal system" |
| **NIST SP 800-39** | Riesgo de toda la organización: frame, assess, respond, monitor | "enterprise program" |
| **ISO 31000:2018** | Cualquier riesgo: *effect of uncertainty on objectives* | "not only IT" |
| **ISO/IEC 27005:2022** | Riesgo de seguridad para un ISMS | "supports the ISMS" |
| **FAIR** | *Loss event frequency* × *loss magnitude*, con rangos y Monte Carlo | "financial terms" |

### 7.6 Impact analysis: extreme but plausible scenarios {#escenarios-extremos}

Los planes de continuidad suelen fallar no por el incidente que se esperaba, sino por una combinación que nadie había imaginado, como un ransomware que además cifra los backups. Por eso, además de lo probable, se prueba lo extremo.

**La idea en una frase:** además de lo probable, analiza escenarios **extremos pero plausibles** (*stress testing*) para saber si la organización sobrevive al peor día realista.

> [!ANALOGY] La prueba de carga de un puente
> El ingeniero no prueba el puente con el tráfico de un martes, sino con el peso máximo de un atasco con nieve; no prueba un meteorito, porque no es plausible.
> *Dónde se rompe:* en una empresa, los efectos en cadena (proveedores, reputación) son mucho menos predecibles que el acero.

> [!HOW] Cómo se construye
> 1. Se parte de los servicios críticos y sus dependencias (BIA, CMDB, terceros).
> 2. Se combinan eventos creíbles: ransomware que también cifra los backups conectados, caída del proveedor cloud en el cierre de mes, una actualización defectuosa que tumba miles de equipos.
> 3. Se mide el resultado contra el **MTD** o la *impact tolerance*. También se prueba al revés (**reverse stress testing**: ¿qué haría falta para romper la empresa?) y se convierte el resultado en decisiones (diversificar, aislar backups, procedimientos manuales).

> [!REAL] Origen y un caso real
> El término viene de la regulación financiera (CPMI-IOSCO: *extreme but plausible*; reguladores británicos: *severe but plausible*). El 19 de julio de 2024, una actualización defectuosa de CrowdStrike Falcon dejó inservibles unos 8,5 millones de equipos Windows (estimación de Microsoft): **concentration risk** en un solo proveedor.

> [!EXAM] Pista
> *"...assess resilience against **extreme but plausible** scenarios"* → **scenario analysis / stress testing**, no un risk assessment rutinario.

## 8. Third-party risk management {#terceros}

Tu empresa puede tener un programa impecable y aun así sufrir una brecha porque el proveedor que aloja tus datos no lo tenía. El problema es que el riesgo no se queda en la puerta de tu organización: viaja con los datos hacia cada tercero que los toca.

**La idea en una frase:** si un proveedor trata tus datos o sostiene tu servicio, su riesgo es tuyo, y se hereda por toda la cadena: **vendor** (proveedor directo), **subprocessor** (el proveedor de tu proveedor, la *fourth party*) y **supply chain** de software, hardware y servicios.

> [!ANALOGY] La cocina del restaurante
> Respondes ante el cliente aunque las verduras vengan de un distribuidor (vendor) que compra a varias granjas (subprocessors). Si una granja usa un pesticida prohibido, el cliente se intoxica en **tu** restaurante.
> *Dónde se rompe:* en software la contaminación puede llegar firmada y por el canal oficial de actualizaciones (SolarWinds, 2020).

En la práctica, la gestión de terceros deja un rastro documental concreto: un contrato con sus anexos (SLA, DPA), el informe de auditoría que el proveedor te entrega (un PDF de SOC 2 o el certificado ISO) y un cuestionario de seguridad respondido. Todo eso queda archivado por proveedor.

> [!HOW] El ciclo de TPRM
> 1. **Tiering**: se clasifica a cada proveedor según su criticidad y los datos a los que accede.
> 2. **Due diligence** proporcional al tier. Un **SOC 2 Type II** (controles operando durante un periodo) vale más que un **Type I** (diseño en una fecha); se revisan sus excepciones y los **CUEC** (*complementary user entity controls*: lo que te toca a ti); se comprueban el alcance y la vigencia del certificado **ISO/IEC 27001**; y se piden cuestionarios **SIG** (Shared Assessments) y **CAIQ** (CSA).
> 3. **Contracting**: el contrato incluye **right-to-audit**, SLA, plazo de aviso de brechas, **DPA** (GDPR art. 28: el subencargado requiere autorización del responsable y hereda las mismas obligaciones) y **BAA** si hay PHI.
> 4. **Ongoing monitoring** (reevaluaciones, **security ratings**, avisos de nuevos subprocesadores) y **offboarding** (revocar accesos y borrar datos con certificado).

> [!WHY] Cuarta parte y concentración
> En 2023, la explotación de **MOVEit Transfer** por el grupo Cl0p expuso datos de cientos de organizaciones, muchas a través de proveedores que lo usaban. Y el **concentration risk** (muchos servicios críticos dependiendo de un proveedor, una región o un componente) convierte un fallo local en sistémico.

> [!EXAM] Cómo lo verás en inglés
> *"...the vendor provides a **SOC 2 Type I** report"* → pide un **Type II**. *"...the vendor will use a new **subprocessor** in another country"* → **DPA** (aviso previo, derecho de objeción, *flow-down*) y mecanismo de transferencia. Vocabulario: *right-to-audit clause*, *fourth-party risk*, *bridge letter*.

> [!TRAP] Trampas
> - El SOC 2 del proveedor no **transfiere** tu responsabilidad legal.
> - Un SOC 2 con método **carve-out** excluye al subservicio (p. ej. el hosting): pide su aseguramiento aparte.

## 9. Availability: BC/DR, pruebas y backups {#bcdr}

Un sistema caído cuesta dinero cada minuto, pero no todos los sistemas cuestan lo mismo. Esta sección responde, en orden, a tres preguntas: cuánto puede permitirse perder y esperar cada proceso (BIA), cómo se comprueba que el plan funciona (pruebas) y cómo se garantiza que las copias sobreviven a un ataque (backups).

### 9.1 BIA y métricas {#bia}

Cuando un hospital se queda sin sistema de historias clínicas, esperar una hora es incómodo y esperar un día es peligroso. Pero el sistema de nóminas puede esperar tres días. Quien lo sabe es el negocio, no el equipo de TI, y la BIA es el ejercicio que lo pone por escrito.

**La idea en una frase:** la **BIA** (*business impact analysis*) pregunta al negocio cuánto tiempo y cuántos datos puede perder cada proceso; de ahí salen el **RTO** y el **RPO** que deben cumplir los planes de **BC** (*business continuity*) y **DR** (*disaster recovery*).

> [!ANALOGY] El documento y el vuelo
> El **RPO** es cuánto trabajo puedes perder: si guardas cada 15 minutos, pierdes como mucho 15 (mirada **hacia atrás**). El **RTO** es cuánto tardas en tener el sistema en marcha (mirada **hacia delante**). El **MTD** es la salida del vuelo: si llegas tarde, da igual lo rápido que corriste.
> *Dónde se rompe:* el MTD lo fija el negocio y puede variar (temporada alta, cierre de mes).

> [!HOW] Cómo se hace
> 1. Identifica los **procesos de negocio** críticos (no los servidores), sus dueños y dependencias.
> 2. Estima el impacto a lo largo del tiempo y fija el **MTD** (*maximum tolerable downtime*, también MTPD o MAO): el tiempo a partir del cual el daño es inaceptable.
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

Un plan de continuidad que nunca se ha probado es, en el mejor caso, una hipótesis. El problema es que probar de verdad puede tumbar producción. Por eso las pruebas forman una escalera: se sube de peldaño solo cuando el anterior ha dado confianza.

> [!HOW] De menor a mayor disrupción
> 1. **Checklist (read-through)**: cada responsable lee el plan y revisa que su parte esté vigente.
> 2. **Tabletop / structured walkthrough**: el equipo recorre un escenario hablando alrededor de una mesa. Revela huecos de roles y de comunicación.
> 3. **Simulation**: se ensayan acciones reales, pero en un entorno aislado.
> 4. **Parallel test**: el sitio alterno procesa datos reales **a la vez** que producción.
> 5. **Full interruption**: se **detiene** producción y se opera desde el sitio de recuperación. Es la más realista y la más arriesgada, y requiere aprobación de la alta dirección.

![Escalera de pruebas de BC/DR ordenadas por disrupción, realismo y riesgo para producción](../shared/img/w02-pruebas-dr.svg)

> [!EXAM] Pistas
> *"...validate the plan **without affecting production**"* → tabletop o simulation; *"...**process real transactions** while the primary stays online"* → **parallel**; *"LEAST disruptive"* → **checklist**; *"MOST realistic"* → **full interruption** (guía de referencia: NIST SP 800-84).

### 9.3 Backups: connected vs disconnected {#backups}

Durante años, un backup era una cinta que alguien guardaba en un cajón. Con la copia en red llegó la comodidad, y con ella el problema: el ransomware moderno busca los backups antes de cifrar, porque sin ellos la víctima no tiene más opción que pagar.

**La idea en una frase:** un backup **connected** (online, alcanzable por la red) se restaura rápido, pero el ransomware y un admin comprometido también lo alcanzan; uno **disconnected** (offline, *air-gapped*) es más lento, pero sobrevive al peor día.

> [!ANALOGY] La copia de las llaves
> La copia colgada junto a la puerta (connected) es cómoda, pero el ladrón también la encuentra; la de la caja de seguridad del banco (disconnected) tarda en recuperarse, pero el ladrón no llega a ella.
> *Dónde se rompe:* un backup **inmutable** en la nube está en la red y aun así no se puede borrar mientras dura su retención: es una tercera vía.

> [!HOW] Opciones y la regla 3-2-1-1-0
> - **Connected**: son snapshots, réplicas o un NAS unido al dominio. Tienen un RTO corto, pero son vulnerables al borrado y al cifrado.
> - **Disconnected**: son cintas fuera de la sede o un **air gap** lógico (una bóveda con red y credenciales separadas).
> - **Immutable/WORM** (*write once, read many*): nadie puede borrar la copia hasta que vence la retención (p. ej. Amazon S3 Object Lock en modo *compliance*, ni siquiera el usuario root).
> - **3-2-1-1-0** (regla popularizada por fabricantes de backup): 3 copias, 2 medios, 1 fuera de la sede, 1 offline o inmutable y 0 errores en las pruebas de restauración. CISA recomienda backups **offline y cifrados** y probar su restauración.

> [!WHY] ¿Por qué caen los backups conectados?
> Porque comparten red y credenciales con producción: el atacante que roba Domain Admin ve el repositorio como un recurso más y lo borra antes de cifrar, para que no puedas recuperarte sin pagar.

> [!TRAP] Trampas
> - RAID, snapshots en el mismo almacenamiento o replicación síncrona **no son backups**: replican también el borrado o el cifrado.
> - Si la consola de backup usa el AD comprometido, el atacante con Domain Admin la borra: separa identidades y exige MFA.

> [!QUIZ] Un ransomware con credenciales de Domain Admin borró los snapshots y la réplica. ¿Qué dos controles habrían permitido recuperar?
> Una copia **inmutable** (WORM u Object Lock en modo compliance) y una copia **offline** con credenciales ajenas al dominio.

## 10. Integrity: remote journaling, interference y antitampering {#integridad}

Un banco restaura su base de datos tras un fallo y descubre que faltan las transferencias de las últimas dos horas, porque el backup era de anoche. Los datos existen, pero ya no son íntegros. Esta sección cubre tres amenazas a la integridad: las transacciones que no llegan a la copia, las señales corrompidas y las manipulaciones.

**La idea en una frase:** la integridad se pierde por transacciones que no llegan a la copia, por interferencias que corrompen señales y por manipulaciones; cada caso tiene su control.

La tabla siguiente te ayuda a elegir cuando el escenario fija un RPO: lo que cambia entre las tres técnicas es qué se envía al sitio remoto y con qué frecuencia.

| Técnica | Qué envía al sitio remoto | Cuándo | RPO típico |
|---|---|---|---|
| **Electronic vaulting** | Backups completos | Por lotes (cada noche) | Horas |
| **Remote journaling** | El **journal** de transacciones, en orden | Casi en tiempo real | Segundos a minutos |
| **Replication / mirroring** | Una copia viva de la base de datos | Síncrona o asíncrona | Cero a segundos |

El **journal** es, físicamente, un archivo de registro donde la base de datos anota cada transacción confirmada, en orden. Enviar ese archivo al sitio remoto a medida que se escribe es lo que se llama remote journaling.

> [!HOW] Journaling, interference y antitampering
> - **Remote journaling**: tras restaurar el backup se reaplican (*roll forward*) las transacciones del journal, en su orden exacto, hasta el instante del fallo. Es la respuesta típica para un RPO de minutos en sistemas transaccionales.
> - **Interference**: la de señal (**EMI/RFI**, *crosstalk*, *jamming*, **spoofing GNSS**) corrompe datos, lecturas OT o marcas de tiempo; se combate con apantallamiento o fibra, **error detection/correction** (CRC, ECC, FEC) y fuentes de tiempo redundantes. La maliciosa (*data* y *system interference*, arts. 4 y 5 del Convenio de Budapest) se combate con hashes, **digital signatures**, **FIM** y logs inmutables.
> - **Antitampering**: puede ser **tamper-evident** (precintos, logs encadenados con hashes), **tamper-resistant** (carcasas, resina) o **tamper-responsive** (**zeroization** de claves en un HSM; FIPS 140-3 pide evidencia de manipulación en el nivel 2 y respuesta en el nivel 3). En software se usan **code signing**, Secure Boot y logs **WORM**.

> [!EXAM] Pistas
> *"...recover **every committed transaction** at the DR site"* → **remote journaling**, no electronic vaulting. *"...sensor readings **corrupted near heavy machinery**"* → **EMI**. *"...keys **erased** if the device is opened"* → **tamper-responsive**. Trampa: cifrar no garantiza integridad; hace falta hash, MAC, firma o cifrado autenticado.

## 11. Confidentiality: fugas, brechas, pruebas, reporting y cifrado {#confidencialidad}

Un lunes alguien avisa de que una base de datos de clientes aparece en un foro. En ese momento no hay tiempo para decidir quién llama a quién: o el equipo ensayó la respuesta, o improvisa con las horas contadas por los reguladores. Esta sección cuenta el orden de esa respuesta y por qué el cifrado puede cambiar las obligaciones legales.

**La idea en una frase:** ante una exposición de datos sensibles, la respuesta debe estar **ensayada** y seguir un orden (contener → evaluar → notificar → remediar); si los datos estaban **cifrados** y la clave sigue a salvo, el daño y las obligaciones se reducen.

> [!HOW] Data leak response, pruebas y reporting
> 1. **Detect & validate**: se confirma la alerta de DLP, el aviso externo o los datos publicados.
> 2. **Contain**: se revocan accesos y tokens, se rotan claves, se cierra el bucket o el enlace y se pide el *takedown*.
> 3. **Assess scope**: se determina el tipo de dato (PII, PHI, PAN o **privileged data**, como comunicaciones abogado-cliente o credenciales privilegiadas), los registros, las jurisdicciones y si estaba cifrado.
> 4. **Engage**: se implica a legal (que suele dirigir la investigación para preservar el *attorney-client privilege*), privacidad, comunicación y la aseguradora. Después se hace la **notify** (§13) y se **remediate**.
>
> **Incident response testing**: son tabletops con la dirección, ejercicios del SOC y simulaciones (purple team, *breach and attack simulation*) que miden **MTTD**, **MTTR** y plazos legales. **Reporting**: puede ser interno, externo (reguladores, clientes) y post-incidente; NIST SP 800-61 Rev. 3 (2025) lo alinea con CSF 2.0.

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

Un cliente escribe a tu empresa: "borra todos mis datos". Parece sencillo, hasta que descubres que están en la base de datos, en tres réplicas, en los backups y en el CRM de un proveedor. La privacidad obliga a saber dónde está cada dato y a cumplir derechos que la seguridad sola no contempla.

**La idea en una frase:** la privacidad pregunta lo que la seguridad sola no responde: ¿tenemos derecho a tratar este dato, dónde puede estar y qué puede exigir la persona?

> [!HOW] Derechos, ubicación y biometría
> - **Data subject rights** (GDPR, arts. 15-22): **access** (exige *data mapping*), **rectification**, **erasure** (también en réplicas y backups, con excepciones legales), **restriction**, **portability** (formato estructurado y legible por máquina), **object** (p. ej. al marketing) y no quedar sujeto a **automated decision-making**. El plazo es de **un mes**, ampliable dos (art. 12). Hay que verificar la identidad, porque un **DSAR** (*data subject access request*) falso es una vía de fuga.
> - **Data residency** = **dónde** están los datos (decisión de negocio). **Data sovereignty** = quedan sujetos a las **leyes del país** donde están y a veces a las del proveedor (la **CLOUD Act** permite requerir datos a proveedores de EE. UU. aunque estén fuera). **Data localization** = una **ley exige** que no salgan del país. Para las transferencias GDPR se usa una **adequacy decision** (EU-US Data Privacy Framework, 2023), **SCC** o **BCR**, más regiones acotadas y **customer-managed keys**.
> - **Biometrics**: en GDPR, la biometría para **identificar de forma unívoca** es **categoría especial** (art. 9) y suele exigir una **DPIA** (*data protection impact assessment*); la CPRA la trata como *sensitive personal information* y la BIPA de Illinois exige consentimiento escrito. Una contraseña filtrada se cambia, una huella no. Por eso se guardan **plantillas** (no imágenes), se hace el **match en el dispositivo** (FIDO2/passkeys), se combina con otro factor y se exige **liveness detection**.

> [!EXAM] Pistas
> *"...delete **all** my data"* → **erasure**; *"...my data in a **machine-readable format**"* → **portability**; *"...data must **remain within national borders**"* → **localization** (región local + claves del cliente); *"...**facial recognition** for timekeeping"* → DPIA, base legal y plantillas. Trampa: la residency no garantiza la sovereignty.

## 13. Crisis management y breach response {#crisis}

Un ransomware paraliza la empresa. El equipo técnico trabaja en contener el ataque, pero alguien tiene que decidir qué se dice a los clientes, si se avisa al regulador y si se paga el rescate. Esas decisiones no son técnicas, y mezclar los dos planos provoca retrasos y errores de comunicación.

**La idea en una frase:** **incident response** resuelve el problema técnico; **crisis management** gestiona la amenaza a la organización (reputación, clientes, reguladores); el **BCP** mantiene vivo el negocio y el **DRP** recupera la TI. Un ransomware grande activa los cuatro.

> [!ANALOGY] Un incendio en un hotel
> Los bomberos apagan el fuego (**incident response**); la gerencia decide qué decir a huéspedes, prensa y aseguradora (**crisis management**); recepción sigue registrando huéspedes en el edificio de al lado (**BCP**); mantenimiento reconstruye la cocina (**DRP**).
> *Dónde se rompe:* en un ciberataque, el "fuego" puede seguir oculto mientras ya estás comunicando.

Los cuatro planes se diferencian por quién los ejecuta y qué documento los guía. Esta tabla te sirve cuando una pregunta describe una actividad y te pide a qué plan pertenece.

| | Incident response | Crisis management | BCP | DRP |
|---|---|---|---|---|
| Quién | CSIRT/SOC | **Crisis management team** (dirección, legal, comunicación) | Dueños de procesos | TI |
| Objetivo (guía) | Contener y erradicar (SP 800-61) | Decidir y comunicar (ISO 22361) | Funciones críticas en marcha (ISO 22301) | Restaurar sistemas (SP 800-34) |

Cada regulador pone su propio reloj a la notificación, y el escenario suele darte la jurisdicción para que elijas el plazo correcto.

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

Un hospital, un banco y una eléctrica guardan datos distintos y los supervisa un regulador distinto. Si preguntas "¿qué ley me aplica?", lo primero que debes saber es en qué sector estás: el sector decide qué datos son las joyas de la corona y quién te va a auditar.

**La idea en una frase:** el sector determina cuáles son las "joyas de la corona" y quién te supervisa; la estrategia se diseña para cumplir y **demostrarlo**.

![Mapa de regulaciones por industria y región: leyes, estándares contractuales y marcos voluntarios](../shared/img/w02-mapa-regulaciones.svg)

Esta tabla relaciona cada industria con sus normas clave. En el examen, la pista casi siempre es el sector que menciona el escenario.

| Industria | Normas clave |
|---|---|
| **Healthcare** | **HIPAA** (Privacy, Security y Breach Notification Rules: salvaguardas para la **PHI**) y **HITECH** (2009: más sanciones y obligaciones directas para los *business associates*, que firman un **BAA**) |
| **Financial** | **GLBA** (Safeguards Rule: programa escrito, *Qualified Individual*, MFA, cifrado), **SOX** (control interno financiero, secciones 302 y 404 → **ITGC** de acceso, cambios y operaciones) y **PCI DSS** (por contrato) |
| **Government** | **FISMA** (agencias: RMF y SP 800-53), **FedRAMP** (autorización cloud Low/Moderate/High con un **3PAO**) y **CMMC** (defensa: nivel 1 = 15 requisitos de FAR 52.204-21; nivel 2 = 110 de NIST SP 800-171; nivel 3 = además, requisitos de SP 800-172; exigible en contratos desde el 10 de noviembre de 2025) |
| **Utilities** | **NERC CIP** (red eléctrica de Norteamérica; p. ej. CIP-005 perímetro electrónico, CIP-010 cambios, CIP-013 supply chain) |

> [!EXAM] Pistas
> *"...hospital shares records with a cloud vendor"* → **BAA**; *"...SaaS selling to federal agencies"* → **FedRAMP**; *"...defense contractor with CUI"* → **CMMC nivel 2**; *"...public company, financial reporting"* → **SOX**; *"...electric utility"* → **NERC CIP**. Trampas: **PCI DSS no es una ley** (lo imponen las marcas por contrato) y FedRAMP es una **authorization**, no una certificación.

## 15. Industry standards: PCI DSS, ISO/IEC 27000 y DMA {#estandares}

Hay normas que no son leyes pero que, en la práctica, no puedes ignorar: las impone un contrato, un mercado o un cliente. Esta sección reúne tres de ellas, de naturaleza muy distinta: una exigida por las marcas de tarjeta (PCI DSS), una voluntaria y certificable (ISO/IEC 27000) y una ley de competencia europea con efectos en seguridad (DMA).

### 15.1 PCI DSS v4.0 {#pci-dss}

A principios de los 2000 los robos masivos de números de tarjeta eran constantes y cada marca (Visa, Mastercard, etc.) tenía sus propias exigencias. Las marcas se unieron en el **PCI SSC** (*Payment Card Industry Security Standards Council*) y publicaron un único estándar que cualquier comercio o procesador debe cumplir si toca datos de tarjeta. No lo impone un gobierno, sino el contrato con el banco adquirente.

**La idea en una frase:** **PCI DSS** (*Payment Card Industry Data Security Standard*) protege los datos de tarjeta allí donde se almacenan, procesan o transmiten, y el gran movimiento de arquitectura es **reducir el alcance** (*scope*).

> [!ANALOGY] La cámara acorazada
> El **CDE** (*cardholder data environment*) es la cámara acorazada: lo que está dentro o conectado se audita con lupa. Si su puerta da a un vestíbulo sin control (red plana), el vestíbulo entero pasa a ser "cámara". Segmentar y tokenizar es achicar la cámara.
> *Dónde se rompe:* el CDE incluye **personas y procesos**, no solo sistemas.

> [!HOW] Alcance, requisitos y validación
> 1. **Alcance**: entra todo lo que almacena, procesa o transmite datos de titular (**CHD**, *cardholder data*, p. ej. el PAN) o **SAD** (*sensitive authentication data*: CVV, PIN, banda; prohibido guardarlos tras la autorización), y también lo conectado o lo que pueda afectar a su seguridad.
> 2. **Reducirlo**: se logra con **segmentation** probada mediante pentest, **tokenization**, P2PE (*point-to-point encryption*) o una página de pago alojada por el procesador.
> 3. **12 requisitos**: controles de red, configuración segura, datos almacenados, cifrado en redes públicas, antimalware, software seguro, acceso por necesidad de conocer, autenticación, acceso físico, logs y monitorización, pruebas periódicas, y políticas y programa.
> 4. **v4.0** añade el **customized approach**, el **targeted risk analysis** y MFA para **todo** acceso al CDE (8.4.2). Vigente: **v4.0.1** (2024); los requisitos *future-dated* son obligatorios desde el 31 de marzo de 2025.
> 5. **Validación**: un **QSA** (*Qualified Security Assessor*) emite el **ROC** (*Report on Compliance*) y el **AOC** (*Attestation of Compliance*) en los casos grandes; los pequeños usan un **SAQ** (*Self-Assessment Questionnaire*). Un **ASV** (*Approved Scanning Vendor*) hace escaneos trimestrales.

> [!WHY] ¿Por qué obsesionarse con el alcance?
> Porque todo lo que está en el CDE hereda los 12 requisitos: reducir el alcance baja a la vez el coste de la auditoría y la superficie de ataque.

> [!EXAM] Pistas
> *"...**reduce PCI DSS scope**"* → **tokenization**, **segmentation** o página alojada; *"...store the CVV2 for recurring billing"* → **prohibido**. Trampas: cifrar el PAN no lo saca del alcance si tú tienes las claves, y segmentar sin probarlo no reduce el alcance.

### 15.2 ISO/IEC 27000 series {#iso-27000}

Las empresas necesitaban una forma reconocida internacionalmente de demostrar que gestionan bien su seguridad, algo que un cliente pudiera comprobar sin leer cientos de páginas. La respuesta fue un sistema de gestión certificable. Un **ISMS** (*Information Security Management System*) es el conjunto de políticas, procesos y registros con los que una organización gestiona su seguridad de forma continua.

> [!HOW] La familia que más aparece
> - **ISO/IEC 27001:2022**: define los requisitos de un **ISMS**; las cláusulas **4 a 10** son obligatorias (ciclo **PDCA**, *Plan-Do-Check-Act*) y es **certificable**. El **Annex A** lista **93 controles** en **4 temas**: organizacionales (37), de personas (8), físicos (14) y tecnológicos (34). La selección de controles se justifica en el **Statement of Applicability (SoA)**, el documento donde dices cuáles aplicas y por qué.
> - **ISO/IEC 27002:2022**: es la **guía de implementación** de esos controles, con atributos; **no** es certificable.
> - Otras: **27005** (riesgo), **27017** (cloud), **27018** (PII en nube pública), **27701** (privacidad), **27035** (incidentes) y **27037** (evidencia digital).
> - Certificación: auditoría en dos etapas, **surveillance audits** anuales y recertificación cada **3 años** (la migración desde la versión 2013 terminó el 31 de octubre de 2025). Trampa: "certificarse en 27002" no existe, y todo certificado cubre un **alcance** concreto.

### 15.3 Digital Markets Act (DMA) {#dma}

Unas pocas plataformas controlan la puerta de entrada de millones de usuarios: sistemas operativos, tiendas de apps, navegadores. La UE concluyó que la competencia normal no bastaba para limitar ese poder y aprobó una norma específica, que afecta a seguridad porque obliga a abrir cosas que antes estaban cerradas.

> [!HOW] Qué es y por qué importa en seguridad
> - Es el **Reglamento (UE) 2022/1925**, aplicable desde mayo de 2023, para **gatekeepers**: grandes plataformas de **core platform services** (sistemas operativos, navegadores, buscadores, tiendas de apps, redes sociales, mensajería, cloud, publicidad). Los designados son Alphabet, Amazon, Apple, ByteDance, Meta y Microsoft (2023) y Booking (2024), por superar umbrales de facturación o capitalización y de usuarios (más de 45 millones de usuarios finales mensuales en la UE).
> - Las obligaciones con impacto en seguridad son la **interoperabilidad** (mensajería), el **sideloading** y las tiendas alternativas, la **portabilidad** y no combinar datos personales sin consentimiento. El gatekeeper solo puede limitarlas con medidas **estrictamente necesarias y proporcionadas**.
> - Las multas llegan hasta el **10 %** de la facturación mundial (20 % si reincide); en abril de 2025, Apple (500 millones de euros) y Meta (200 millones).

> [!TRAP] DMA vs DSA vs GDPR
> **DMA** = competencia en mercados digitales; **DSA** = contenido ilegal y moderación; **GDPR** = datos personales. *Gatekeeper*, *interoperability*, *sideloading* → DMA. En una empresa, el impacto suele ser controlar con **MDM** las fuentes de apps de los dispositivos corporativos.

## 16. Security and reporting frameworks {#frameworks-seguridad}

Si cada empresa inventara sus propios controles desde cero, ningún auditor ni cliente podría compararlas. Los frameworks resuelven eso con un lenguaje común. Aquí tienes los que el examen espera que distingas, empezando por los más técnicos y terminando por los que sirven para rendir cuentas ante terceros.

### 16.1 Benchmarks y foundational best practices {#benchmarks}

Un administrador que instala un servidor Windows con la configuración por defecto lo deja con servicios y opciones que nadie necesita. ¿Quién decide qué activar y qué apagar? Los benchmarks son esa respuesta publicada por quien lo ha estudiado.

**La idea en una frase:** un **benchmark** es una receta de configuración segura para una tecnología (la materia prima de tus baselines); una **foundational best practice** es la lista priorizada de qué hacer primero.

> [!HOW] CIS Benchmarks, STIGs y CIS Controls
> - **CIS Benchmarks** (*Center for Internet Security*): son guías de consenso por producto con perfiles **Level 1** (básico) y **Level 2** (defensa en profundidad). Se verifican con **CIS-CAT** y hay **CIS Hardened Images** en los marketplaces cloud.
> - **DISA STIGs** (*Security Technical Implementation Guides*): son obligatorias en el Departamento de Defensa de EE. UU. Sus hallazgos se clasifican en **CAT I** (alta), **CAT II** (media) y **CAT III** (baja), en formato SCAP/XCCDF.
> - **CIS Controls v8/v8.1**: son 18 controles y 153 *safeguards* repartidos en **Implementation Groups**: **IG1** (56, *essential cyber hygiene*), **IG2** (entornos más complejos) e **IG3** (las 153, frente a adversarios sofisticados). La v8.1 (2024) se alinea con **Govern** de CSF 2.0.
> - Flujo: benchmark → *tailoring* → baseline aprobada → despliegue (GPO, MDM, IaC) → escaneo de drift → excepciones.

> [!EXAM] Pistas
> *"...DoD hardening"* → **STIG**; *"...commercial cloud workload hardening"* → **CIS Benchmark**; *"...small company, **prioritized** safeguards"* → **CIS Controls IG1**.

### 16.2 SOC 2 {#soc2}

Un cliente quiere saber si su proveedor cloud es seguro, pero no puede auditarlo él mismo, ni el proveedor puede dejar entrar a cientos de auditores. La solución fue que un auditor independiente examine al proveedor una vez y entregue un informe que cualquier cliente pueda leer. Ese informe es el SOC 2: un PDF firmado por una firma de auditoría, que el proveedor comparte bajo NDA.

**La idea en una frase:** un **SOC 2** (*System and Organization Controls 2*) es un **informe de attestation** de una firma CPA independiente sobre los controles de una organización de servicios, evaluados contra los **Trust Services Criteria** del AICPA.

> [!HOW] Cómo leerlo
> 1. Criterios: **Security** (obligatorio) más **Availability**, **Processing Integrity**, **Confidentiality** y **Privacy**.
> 2. **Type I**: describe el diseño **en una fecha**. **Type II**: cubre el diseño **y la eficacia operativa** durante un **periodo** (normalmente 3-12 meses), con pruebas y excepciones.
> 3. Revisa la opinión (*unqualified* = limpia), los **CUEC** y los subservicios (**inclusive** o **carve-out**).
> 4. **SOC 1** = controles sobre la información financiera (SOX); **SOC 2** = seguridad, uso restringido; **SOC 3** = resumen público.
>
> Trampas: SOC 2 **no es una certificación**, y un SOC 1 no responde a preguntas de seguridad.

### 16.3 NIST Cybersecurity Framework 2.0 {#nist-csf}

Tras los ataques a infraestructuras críticas, el gobierno de EE. UU. pidió un lenguaje común para que organizaciones de cualquier tamaño hablaran de ciberseguridad, sin imponer controles concretos. De ahí nació el CSF, un documento voluntario del NIST (*National Institute of Standards and Technology*).

> [!HOW] Estructura (febrero de 2024)
> 1. **Core**: 6 **functions**, 22 categorías y 106 subcategorías: **Govern (GV)**, **Identify (ID)**, **Protect (PR)**, **Detect (DE)**, **Respond (RS)** y **Recover (RC)**. **Govern** es nueva y envuelve a las demás (estrategia de riesgo, roles, políticas, supervisión y **supply chain**, GV.SC).
> 2. **Profiles**: comparar el perfil **Current** con el **Target** da el **gap analysis** y la hoja de ruta. Los **Community Profiles** los comparte un sector o caso de uso (SP 800-61 Rev. 3 es uno).
> 3. **Tiers**: miden el rigor de la gestión del riesgo (**Partial**, **Risk Informed**, **Repeatable**, **Adaptive**); no son una nota que "aprobar".
> 4. Es **voluntario** y no certificable; se enlaza con SP 800-53, ISO 27001 o CIS mediante *informative references*.
>
> Pistas: *"...compare **current** with **desired** state"* → **Profiles**; *"...the board sets risk strategy and oversight"* → **Govern**; *"...a shared baseline for a sector"* → **Community Profile**.

### 16.4 Cloud Security Alliance: CCM y STAR {#csa}

Cuando contratas cloud, la responsabilidad de seguridad se reparte entre el proveedor y tú, y cada proveedor lo explica a su manera. La CSA (*Cloud Security Alliance*) publicó un conjunto de herramientas comunes para que esa conversación sea comparable.

> [!HOW] El kit de confianza cloud
> - **CCM** (*Cloud Controls Matrix*, v4.1): 197 objetivos de control en 17 dominios, mapeados a ISO, NIST y PCI, con la responsabilidad repartida entre proveedor y cliente.
> - **CAIQ** (*Consensus Assessments Initiative Questionnaire*): cuestionario de sí/no derivado de la CCM.
> - **STAR Registry** (*Security, Trust, Assurance and Risk*): **Level 1** = autoevaluación (CAIQ publicado); **Level 2** = auditoría de un tercero vía ISO/IEC 27001 o SOC 2.
> - Pista: *"...evaluate cloud providers with a **standardized questionnaire**"* → **CAIQ / STAR**.

## 17. Audits vs assessments vs certifications {#auditorias}

Tres palabras que en la vida diaria se usan como sinónimos y que en el examen significan cosas distintas: quién evalúa, con qué independencia y qué documento entrega al final.

**La idea en una frase:** un **assessment** evalúa para mejorar (puede hacerlo tu equipo); un **audit** verifica formalmente y con independencia contra criterios; una **certification** es la declaración de un organismo acreditado de que cumples una norma certificable.

> [!ANALOGY] El coche
> **Assessment** = la revisión de tu mecánico; **audit** = la inspección técnica oficial; **certification** = la pegatina que te dan si la pasas. *Dónde se rompe:* algunas auditorías (SOC 2) acaban en una *attestation*, no en una pegatina.

Si dudas entre estos tres, esta tabla lo resuelve mirando quién actúa y qué entrega: el assessment da un plan de mejora, el audit regulatorio puede acabar en sanciones y la certificación termina en un certificado.

| | Internal security assessment | Regulatory audit | External certification |
|---|---|---|---|
| Quién | Equipo propio, consultor o auditoría interna | Regulador (p. ej. la OCR para HIPAA) | **Certification body** acreditado (ISO/IEC 17021-1, 27006) |
| Resultado | Hallazgos y plan de mejora (*readiness*) | Hallazgos, correcciones y sanciones | Certificado (ISO 27001: 3 años, vigilancia anual) |

> [!EXAM] Pistas
> *"...third party **issues a certificate**"* → **certification**; *"...regulator **may impose penalties**"* → **regulatory audit**; *"...**gap analysis** before the audit"* → **readiness assessment**. Recuerda el modelo de las tres líneas (IIA, 2020): operación, riesgo/cumplimiento e **internal audit** independiente, que por eso no opera controles.

## 18. Privacy regulations comparadas {#leyes-privacidad}

Las leyes de privacidad se parecen en lo que protegen pero difieren en lo que exigen primero: algunas piden una base legal antes de tratar el dato, otras te dejan tratarlo y solo permiten que el usuario se oponga. Esta tabla contrasta cuatro leyes que el examen suele enfrentar.

| | **GDPR** (UE) | **CCPA/CPRA** (California) | **LGPD** (Brasil) | **COPPA** (EE. UU.) |
|---|---|---|---|---|
| Aplica a | Datos de personas que están en la UE (extraterritorial) | Empresas sobre umbrales (más de $25 millones de ingresos ajustados, 100 000 consumidores u hogares, o la mitad de ingresos por vender o compartir datos) | Datos tratados en Brasil o de personas en Brasil | Servicios online dirigidos a **menores de 13** |
| Modelo | **Base legal** previa (6 bases) | Transparencia + **opt-out** de la venta (opt-in para menores de 16) | Base legal (10 bases) | **Verifiable parental consent** |
| Supervisor | Autoridades nacionales | **CPPA** y fiscal general | **ANPD** | **FTC** |
| Sanción máxima | 20 millones de euros o 4 % de la facturación mundial | Multa por violación; acción privada por ciertas brechas | 2 % de la facturación en Brasil, hasta R$50 millones por infracción | Multa civil por violación |

> [!HOW] Derechos y novedades
> GDPR y LGPD comparten acceso, rectificación, supresión, portabilidad, oposición y revisión de decisiones automatizadas. La CCPA/CPRA da derecho a saber, borrar, corregir, hacer opt-out, limitar el uso de datos sensibles y no ser discriminado. La **COPPA Rule de 2025** (vigente desde el 23 de junio de 2025; obligatoria desde el 22 de abril de 2026) exige consentimiento parental **separado** para revelar datos a terceros, y una **política de retención** y un **programa de seguridad** escritos; además, incluye los identificadores biométricos.
>
> Pistas: *"...EU residents, 72 hours, DPO"* → **GDPR**; *"...California, opt out of the sale"* → **CCPA/CPRA**; *"...Brazil, ANPD"* → **LGPD**; *"...children under 13"* → **COPPA**. Trampa: GDPR protege a quien **está en la UE**, no solo a sus ciudadanos.

## 19. Cumplimiento transjurisdiccional {#transjurisdiccional}

Una empresa moderna tiene empleados en un país, servidores en otro y clientes en un tercero. Cada jurisdicción tiene sus reglas sobre qué conservar, qué exportar y qué firmar con quién. Esta sección recoge los cuatro cruces que el examen pregunta: litigios, deber de diligencia, controles de exportación y contratos.

### 19.1 e-discovery y legal hold {#legal-hold}

Imagina que recibes una carta de reclamación y, esa misma noche, el sistema borra los correos de más de 90 días como siempre ha hecho. Sin querer, has destruido pruebas. Para evitarlo existe el legal hold.

**La idea en una frase:** cuando un litigio o una investigación es **razonablemente previsible**, debes **preservar** la información relevante (**legal hold**) aunque la retención diga que toca borrarla, y entregarla después de forma defendible (**e-discovery**).

> [!ANALOGY] El precinto de la escena
> El legal hold es la cinta policial: desde que se sabe que habrá juicio, nadie limpia ni tira nada de la "escena" (buzones, chats, logs, backups relevantes), aunque toque recoger la basura (la retention policy).
> *Dónde se rompe:* la cinta rodea un lugar; el hold se aplica a **personas (custodians) y repositorios** repartidos entre cloud, SaaS y dispositivos.

> [!HOW] Cómo funciona
> 1. **Trigger**: una demanda, una carta de reclamación o una investigación regulatoria. No esperes a la citación formal.
> 2. Legal emite el **hold notice** (un escrito formal) a los **custodians** y a TI, y se suspenden los borrados automáticos (correo, rotación de logs, cuentas de quien se va).
> 3. Se preserva **in place** (*in-place hold* de Microsoft 365, *legal hold* de S3 Object Lock) o se recoge con **chain of custody**, siguiendo el **EDRM**: identification → preservation → collection → processing → review → analysis → production → presentation (la revisión de 2026 añade *disposition*).
> 4. Legal **libera** el hold al cerrar el asunto.
>
> Destruir evidencia relevante es **spoliation**: sanciones judiciales en EE. UU. (FRCP 37(e)) e incluso delitos (SOX, sección 802).

> [!WHY] ¿Por qué tanta prisa?
> Porque el deber de preservar nace con la previsión del litigio, no con la demanda: si una purga automática borra evidencia después, el tribunal puede imponer medidas correctivas, y sanciones graves si hubo intención de privar a la otra parte de esa información.

> [!EXAM] Pista
> *"...notice of a **lawsuit**; email is deleted after 90 days"* → **legal hold** inmediato sobre custodios y sistemas relevantes. Vocabulario: *ESI* (*electronically stored information*), *custodian*, *preserve*, *spoliation*.

### 19.2 Due diligence vs due care {#due-care}

Son dos expresiones casi idénticas en español ("diligencia debida" y "cuidado debido") y por eso el examen las enfrenta. Lo que las separa es el momento: una es antes de decidir y la otra es después.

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

El cifrado fuerte, que hoy está en cualquier navegador, fue durante años considerado munición. Ese origen explica por qué todavía hay reglas sobre quién puede recibir ciertas tecnologías.

> [!HOW] Lo esencial
> - **EAR** (Departamento de Comercio, BIS): regula los bienes de **doble uso**, incluido casi todo el **cifrado** comercial (Categoría 5, Parte 2); el de mercado masivo suele salir con la **License Exception ENC**. **ITAR** (Departamento de Estado, DDTC): regula artículos, datos técnicos y servicios de **defensa**, y es más estricto.
> - **Wassenaar Arrangement**: 42 estados coordinan listas de armas convencionales y bienes de doble uso.
> - **Deemed export**: dar acceso a tecnología controlada a un **extranjero dentro de tu país** cuenta como exportación. Afecta a quién administra repositorios ITAR o da soporte cloud (de ahí regiones como AWS GovCloud (US), operadas por personal estadounidense). Las **sanciones** (OFAC) limitan a quién vendes.

### 19.4 Contractual obligations {#contratos}

En GRC, el contrato es donde las obligaciones se vuelven exigibles. Esta tabla te ayuda cuando el escenario describe una necesidad (auditar, proteger PHI, medir disponibilidad) y te pide qué documento falta.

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

Cuando llegues al examen, las pistas del enunciado te llevan casi directamente a la respuesta. Esta tabla junta las más frecuentes de toda la semana: busca la frase que reconoces y mira qué se elige.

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
