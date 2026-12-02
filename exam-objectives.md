# CompTIA SecurityX (CAS-005) — Mapa oficial de objetivos

> [!KEY] Cómo usar este documento
> Este es el **temario oficial** (CAS-005, versión V5) con la redacción en inglés tal como la publica CompTIA, más una traducción y la semana del kit donde se estudia cada objetivo. Todo lo que puede salir en el examen está aquí. Si un tema **no** aparece en esta lista, no pierdas tiempo memorizándolo.
>
> Fuente: documento *CompTIA SecurityX CAS-005 Exam Objectives* (descarga gratuita en comptia.org registrándote). La lista está reconstruida a partir del documento oficial y del resumen público de CompTIA; si encuentras una discrepancia, manda siempre el PDF oficial.

## Datos del examen (confirmados en comptia.org)

| Dato | Valor |
|---|---|
| Código | **CAS-005** (SecurityX, antes CASP+) |
| Lanzamiento | 17 de diciembre de 2024 — retiro estimado: 2027 |
| Preguntas | **Máximo 90** — opción múltiple (*multiple choice*, una o varias respuestas) + **PBQ** (*performance-based questions*, simulaciones) |
| Duración | **165 minutos** |
| Puntuación | **Pass/Fail** — no hay puntuación escalada (no te dan un número, solo aprobado/suspenso) |
| Idiomas | Inglés y japonés |
| Experiencia recomendada | 10 años en IT, de ellos 5 en seguridad *hands-on* |
| Conocimiento previo | Equivalente a Network+, Security+, CySA+, Cloud+ y PenTest+ |

## Lee los verbos: te dicen el tipo de pregunta

CompTIA redacta cada objetivo con un verbo que anticipa **cómo** te van a preguntar. Aprende a leerlos: es el primer paso del *Exam English*.

| Verbo del objetivo | Qué significa en el examen | Tipo de pregunta esperada |
|---|---|---|
| **Given a scenario, ...** | "Dado un escenario..." — aplicar criterio | Escenario largo + elegir la MEJOR acción/control. Casi siempre hay varias respuestas "correctas"; gana la que mejor respeta las restricciones |
| **Given a set of requirements, ...** | "Dado un conjunto de requisitos..." | Diseño: mapear requisitos (compliance, costo, disponibilidad) a controles |
| **Troubleshoot** | Diagnosticar y arreglar | Te muestran síntomas, logs o configuraciones y debes encontrar la causa raíz |
| **Analyze** | Analizar datos | Logs, alertas, resultados de escaneo, artefactos forenses |
| **Implement / Apply / Integrate** | Implementar / aplicar / integrar | Elegir la configuración o el diseño correcto |
| **Explain / Summarize** | Explicar / resumir | Más conceptual: definiciones, "por qué", comparaciones |

> [!EXAM] El 90% del examen es "Given a scenario"
> El examen CAS-005 es de nivel **arquitecto/ingeniero senior**: casi nunca pregunta "¿qué es X?". Pregunta "**Which of the following is the BEST** way to...", "**What should the security architect do FIRST?**", "**Which of the following would MOST likely** cause...". Por eso cada módulo del kit te entrena con escenarios en inglés.

## Pesos y plan del kit

| Dominio | Peso | ~Preguntas de 90 | Objetivos | Semanas del kit |
|---|---|---|---|---|
| 1. Governance, Risk, and Compliance | 20% | ~18 | 1.1 – 1.5 | 02 – 03 |
| 2. Security Architecture | 27% | ~24 | 2.1 – 2.6 | 04 – 06 |
| 3. Security Engineering | 31% | ~28 | 3.1 – 3.8 | 07 – 10 |
| 4. Security Operations | 22% | ~20 | 4.1 – 4.4 | 11 – 12 |

Prerrequisito transversal (semana 01): [Fundamentos de criptografía y PKI desde cero](semana-01-fundamentos/teoria-cripto-pki.md).

---

## Domain 1.0 — Governance, Risk, and Compliance (20%)

### 1.1 Given a set of organizational security requirements, implement the appropriate governance components.

*Dado un conjunto de requisitos de seguridad de la organización, implementa los componentes de gobierno apropiados.* — **Semana 02**

- Security program documentation
  - Policies, Procedures, Standards, Guidelines
- Security program management
  - Awareness and training: Phishing, Security, Social engineering, Privacy, Operational security, Situational awareness
  - Communication
  - Reporting
  - Management commitment
  - Responsible, accountable, consulted, and informed (RACI) matrix
- Governance frameworks
  - Control Objectives for Information and Related Technologies (COBIT)
  - Information Technology Infrastructure Library (ITIL)
- Change/configuration management
  - Asset management life cycle
  - Configuration management database (CMDB)
  - Inventory
- Governance, risk, and compliance (GRC) tools
  - Mapping, Automation, Compliance tracking, Documentation, Continuous monitoring
- Data governance in staging environments
  - Production, Development, Testing, Quality assurance (QA)
  - Data life cycle management

### 1.2 Given a set of organizational security requirements, perform risk management activities.

*Dado un conjunto de requisitos, realiza actividades de gestión de riesgos.* — **Semana 02**

- Impact analysis
  - Extreme but plausible scenarios
- Risk assessment and management
  - Quantitative vs. qualitative analysis
  - Risk assessment frameworks
  - Appetite/tolerance
  - Risk prioritization
  - Severity impact
  - Remediation
  - Validation
- Third-party risk management
  - Supply chain risk, Vendor risk, Subprocessor risk
- Availability risk considerations
  - Business continuity/disaster recovery
  - Testing
  - Backups: Connected, Disconnected
- Integrity risk considerations
  - Remote journaling, Interference, Antitampering
- Confidentiality risk considerations
  - Data leak response
  - Sensitive/privileged data breach
  - Incident response testing
  - Reporting
  - Encryption
- Privacy risk considerations
  - Data subject rights, Data sovereignty, Biometrics
- Crisis management
- Breach response

### 1.3 Explain how compliance affects information security strategies.

*Explica cómo el cumplimiento normativo afecta las estrategias de seguridad.* — **Semana 02**

- Awareness of industry-specific compliance
  - Healthcare, Financial, Government, Utilities
- Industry standards
  - Payment Card Industry Data Security Standard (PCI DSS)
  - ISO/IEC 27000 series
  - Digital Markets Act (DMA)
- Security and reporting frameworks
  - Benchmarks
  - Foundational best practices
  - System and Organization Controls 2 (SOC 2)
  - NIST Cybersecurity Framework (CSF)
  - Center for Internet Security (CIS)
  - Cloud Security Alliance (CSA)
- Audits vs. assessments vs. certifications
  - External certification bodies, Internal security assessments, Regulatory audits
- Privacy regulations
  - General Data Protection Regulation (GDPR)
  - California Consumer Privacy Act (CCPA)
  - General Data Protection Law (LGPD — Brasil)
  - Children's Online Privacy Protection Act (COPPA)
- Awareness of cross-jurisdictional compliance requirements
  - e-discovery, Legal holds, Due diligence, Due care, Export controls, Contractual obligations

### 1.4 Given a scenario, perform threat-modeling activities.

*Dado un escenario, realiza actividades de modelado de amenazas.* — **Semana 03**

- Actor characteristics
  - Motivation: Financial, Geopolitical, Activism, Notoriety, Espionage
  - Resources: Time, Money
  - Capabilities: Supply chain access, Vulnerability creation, Knowledge, Exploit creation
- Attack patterns
- Frameworks
  - MITRE ATT&CK (Adversarial Tactics, Techniques, and Common Knowledge)
  - CAPEC (Common Attack Pattern Enumeration and Classification)
  - Cyber Kill Chain
  - Diamond Model of Intrusion Analysis
  - STRIDE (Spoofing, Tampering, Repudiation, Information disclosure, Denial of service, Elevation of privilege)
  - OWASP (Open Web Application Security Project)
- Attack surface determination
  - Architecture reviews, Data flows, Trust boundaries, Code reviews, User factors
  - Organizational change: Mergers, Acquisitions, Divestitures, Staffing changes
  - Enumeration/discovery: Internally and externally facing assets, Third-party connections, Unsanctioned assets/accounts, Cloud services discovery, Public digital presence
- Methods
  - Abuse cases, Antipatterns, Attack trees/graphs
- Modeling applicability of threats to the organization/environment
  - With an existing system in place
  - Without an existing system in place

### 1.5 Summarize the information security challenges associated with artificial intelligence (AI) adoption.

*Resume los desafíos de seguridad asociados a la adopción de inteligencia artificial.* — **Semana 03**

- Legal and privacy implications
  - Potential misuse, Explainable vs. non-explainable models, Organizational policies on the use of AI, Ethical governance
- Threats to the model
  - Prompt injection, Insecure output handling, Training data poisoning, Model denial of service (DoS), Supply chain vulnerabilities, Model theft, Model inversion
- AI-enabled attacks
  - Unsecured plug-in design
  - Deep fake: Digital media, Interactivity
  - AI pipeline injections, Social engineering, Automated exploit generation
- Risks of AI usage
  - Overreliance
  - Sensitive information disclosure: To the model, From the model
  - Excessive agency of the AI
- AI-enabled assistants/digital workers
  - Access/permissions, Guardrails, Data loss prevention (DLP), Disclosure of AI usage

---

## Domain 2.0 — Security Architecture (27%)

### 2.1 Given a scenario, analyze requirements to design resilient systems.

*Dado un escenario, analiza requisitos para diseñar sistemas resilientes.* — **Semana 04**

- Component placement and configuration
  - Firewall, Intrusion prevention system (IPS), Intrusion detection system (IDS), Vulnerability scanner, Virtual private network (VPN), Network access control (NAC), Web application firewall (WAF), Proxy, Reverse proxy, API gateway, Taps, Collectors, Content delivery network (CDN)
- Availability and integrity design considerations
  - Load balancing, Recoverability, Interoperability, Geographical considerations, Vertical vs. horizontal scaling, Persistence vs. non-persistence

### 2.2 Given a scenario, implement security in the early stages of the systems life cycle and throughout subsequent stages.

*Dado un escenario, implementa seguridad desde las primeras etapas del ciclo de vida y en todas las siguientes.* — **Semana 04**

- Security requirements definition
  - Functional requirements, Non-functional requirements, Security vs. usability trade-off
- Software assurance
  - SAST, DAST, IAST, RASP (Runtime application self-protection), Vulnerability analysis, Software composition analysis (SCA), Software bill of materials (SBoM), Formal methods
- Continuous integration/continuous deployment (CI/CD)
  - Coding standards and linting, Branch protection, Continuous improvement
  - Testing activities: Canary, Regression, Integration, Automated test and retest, Unit
- Supply chain risk management
  - Software, Hardware
- Hardware assurance
  - Certification and validation process
- End-of-life (EOL) considerations

### 2.3 Given a scenario, integrate appropriate controls in the design of a secure architecture.

*Dado un escenario, integra los controles apropiados en el diseño de una arquitectura segura.* — **Semana 04**

- Attack surface management and reduction
  - Vulnerability management, Hardening, Defense-in-depth, Legacy components within an architecture
- Detection and threat-hunting enablers
  - Centralized logging, Continuous monitoring, Alerting, Sensor placement
- Information and data security design
  - Classification models, Data labeling, Tagging strategies
- Data loss prevention (DLP)
  - At rest, In transit, Data discovery
- Hybrid infrastructures
- Third-party integrations
- Control effectiveness
  - Assessments, Scanning, Metrics

### 2.4 Given a scenario, apply security concepts to the design of access, authentication, and authorization systems.

*Dado un escenario, aplica conceptos de seguridad al diseño de sistemas de acceso, autenticación y autorización.* — **Semana 05**

- Provisioning/deprovisioning
  - Credential management, Identity proofing, Service accounts
- Federation
- Single sign-on (SSO)
- Conditional access
- Identity provider
- Service provider
- Attestations
- Policy decision and enforcement points
- Access control models
  - Rule-based, Role-based, Attribute-based, Mandatory, Discretionary
- Logging and auditing
- Public key infrastructure (PKI) architecture
  - Certificate extensions, Certificate types, Online Certificate Status Protocol (OCSP) stapling, Certificate authority/registration authority (CA/RA), Templates, Deployment/integration approach
- Access control systems
  - Physical, Logical

### 2.5 Given a scenario, securely implement cloud capabilities in an enterprise environment.

*Dado un escenario, implementa de forma segura capacidades cloud en un entorno empresarial.* — **Semana 06**

- Cloud access security broker (CASB)
  - API-based, Proxy-based
- Shadow IT detection
- Shared responsibility model
- CI/CD pipeline
- Terraform
- Ansible
- Package monitoring
- Container security
- Container orchestration
- Serverless
  - Workloads, Functions, Resources
- API security
  - Authorization, Logging, Rate limiting
- Cloud vs. customer-managed
  - Encryption keys, Licenses
- Cloud data security considerations
  - Data exposure, Data leakage, Data remanence, Insecure storage resources
- Cloud control strategies
  - Proactive, Detective, Preventative
- Customer-to-cloud connectivity
- Cloud service integration
- Cloud service adoption

### 2.6 Given a scenario, integrate Zero Trust concepts into system architecture design.

*Dado un escenario, integra conceptos de Zero Trust en el diseño de la arquitectura.* — **Semana 06**

- Continuous authorization
- Context-based reauthentication
- Network architecture
  - Segmentation, Microsegmentation, VPN, Always-on VPN
- API integration and validation
- Asset identification or management
- Security boundaries
  - Data perimeters, Secure zone, System components
- Deperimeterization
  - Secure access service edge (SASE), Software-defined wide area network (SD-WAN), Software-defined networking (SDN)
- Defining subject-object relationships

---

## Domain 3.0 — Security Engineering (31%)

### 3.1 Given a scenario, troubleshoot common issues with identity and access management (IAM) components in an enterprise environment.

*Dado un escenario, diagnostica problemas comunes de componentes IAM en un entorno empresarial.* — **Semana 07**

- Subject access control
  - User, Process, Device, Service
- Biometrics
- Secrets management
  - Tokens, Certificates, Passwords, Keys, Rotation, Deletion
- Conditional access
  - User-to-device binding, Geographic location, Time-based, Configuration
- Attestation
- Cloud IAM access and trust policies
- Logging and monitoring
- Privilege identity management
- Authentication and authorization
  - Security Assertion Markup Language (SAML), OpenID, Multifactor authentication (MFA), Single sign-on (SSO), Kerberos, Simultaneous Authentication of Equals (SAE), Privileged access management (PAM), Open Authorization (OAuth), Extensible Authentication Protocol (EAP), Identity proofing, IEEE 802.1X, Federation

### 3.2 Given a scenario, analyze requirements to enhance the security of endpoints and servers.

*Dado un escenario, analiza requisitos para reforzar la seguridad de endpoints y servidores.* — **Semana 07**

- Application control
- Endpoint detection and response (EDR)
- Event logging and monitoring
- Endpoint privilege management
- Attack surface monitoring and reduction
- Host-based intrusion prevention system/host-based intrusion detection system (HIPS/HIDS)
- Anti-malware
- SELinux
- Host-based firewall
- Browser isolation
- Configuration management
- Mobile device management (MDM) technologies
- Threat-actor tactics, techniques, and procedures (TTPs)
  - Injections, Privilege escalation, Credential dumping, Unauthorized execution, Lateral movement, Defensive evasion

### 3.3 Given a scenario, troubleshoot complex network infrastructure security issues.

*Dado un escenario, diagnostica problemas complejos de seguridad en la infraestructura de red.* — **Semana 08**

- Network misconfigurations
  - Configuration drift, Routing errors, Switching errors, Insecure routing, VPN/tunnel errors
- IPS/IDS issues
  - Rule misconfigurations, Lack of rules, False positives/false negatives, Placement
- Observability
- Domain Name System (DNS) security
  - DNSSEC, DNS poisoning, Sinkholing, Zone transfers
- Email security
  - DomainKeys Identified Mail (DKIM), Sender Policy Framework (SPF), Domain-based Message Authentication, Reporting, and Conformance (DMARC), Secure/Multipurpose Internet Mail Extensions (S/MIME)
- Transport Layer Security (TLS) errors
- Cipher mismatch
- PKI issues
- Issues with cryptographic implementations
- DoS/distributed denial of service (DDoS)
- Resource exhaustion
- Network access control list (ACL) issues

### 3.4 Given a scenario, implement hardware security technologies and techniques.

*Dado un escenario, implementa tecnologías y técnicas de seguridad de hardware.* — **Semana 08**

- Roots of trust
  - Trusted Platform Module (TPM), Hardware security module (HSM), Virtual TPM (vTPM)
- Security coprocessors
  - Central processing unit (CPU) security extensions, Secure enclave
- Virtual hardware
- Host-based encryption
- Self-encrypting drive (SED)
- Secure Boot
- Measured boot
- Self-healing hardware
- Tamper detection and countermeasures
- Threat-actor TTPs
  - Firmware tampering, Shimming, USB-based attacks, BIOS/UEFI, Memory, Electromagnetic interference (EMI), Electromagnetic pulse (EMP)

### 3.5 Given a set of requirements, secure specialized and legacy systems against threats.

*Dado un conjunto de requisitos, protege sistemas especializados y heredados (legacy).* — **Semana 08**

- Operational technology (OT)
  - Supervisory control and data acquisition (SCADA), Industrial control system (ICS), Heating, ventilation, and air conditioning (HVAC)/environmental
- Internet of Things (IoT)
- System-on-chip (SoC)
- Embedded systems
- Wireless technologies/radio frequency (RF)
- Security and privacy considerations
  - Segmentation, Monitoring, Aggregation, Hardening, Data analytics, Environmental, Regulatory, Safety
- Industry-specific challenges
  - Utilities, Transportation, Healthcare, Manufacturing, Financial, Government/defense
- Characteristics of specialized/legacy systems
  - Unable to secure, Obsolescence, Unsupported software, Highly constrained compute

### 3.6 Given a scenario, use automation to secure the enterprise.

*Dado un escenario, usa automatización para proteger la empresa.* — **Semana 09**

- Scripting
  - PowerShell, Bash, Python
- Cron/scheduled tasks
- Event-based triggers
- Infrastructure as code (IaC)
- Configuration files
  - YAML, XML, JSON, TOML (Tom's Obvious, Minimal Language)
- Cloud APIs/software development kits (SDKs)
- Generative AI
  - Code assist, Documentation
- Containerization
- Automated patching
- Auto-containment
- Security orchestration, automation, and response (SOAR)
  - Runbooks, Playbooks
- Vulnerability scanning and reporting
- Security Content Automation Protocol (SCAP)
  - Open Vulnerability and Assessment Language (OVAL), Extensible Configuration Checklist Description Format (XCCDF), Common Platform Enumeration (CPE), Common Vulnerabilities and Exposures (CVE), Common Vulnerability Scoring System (CVSS)
- Workflow automation

### 3.7 Explain the importance of advanced cryptographic concepts.

*Explica la importancia de conceptos criptográficos avanzados.* — **Semana 10** (base: [cripto y PKI desde cero](semana-01-fundamentos/teoria-cripto-pki.md))

- Post-quantum cryptography (PQC)
  - Post-quantum vs. Diffie-Hellman and elliptic curve cryptography (ECC)
  - Resistance to quantum computing decryption attack
  - Emerging implementations
- Key stretching
- Key splitting
- Homomorphic encryption
- Forward secrecy
- Hardware acceleration
- Envelope encryption
- Performance vs. security
- Secure multiparty computation
- Authenticated encryption with associated data (AEAD)
- Mutual authentication

### 3.8 Given a scenario, apply the appropriate cryptographic use case and/or technique.

*Dado un escenario, aplica el caso de uso o la técnica criptográfica apropiada.* — **Semana 10**

- Use cases
  - Data at rest
  - Data in transit: Encrypted tunnels, Web services
  - Data in use/processing
  - Secure email
  - Immutable databases/blockchain
  - Non-repudiation
  - Privacy applications
  - Legal/regulatory considerations
  - Resource considerations
  - Data sanitization
  - Data anonymization
  - Certificate-based authentication
  - Passwordless authentication
  - Software provenance
  - Software/code integrity
  - Centralized vs. decentralized key management
- Techniques
  - Tokenization, Code signing, Cryptographic erase/obfuscation, Digital signatures, Obfuscation, Serialization, Hashing, One-time pad, Symmetric cryptography, Asymmetric cryptography, Lightweight cryptography

---

## Domain 4.0 — Security Operations (22%)

### 4.1 Given a scenario, analyze data to enable monitoring and response activities.

*Dado un escenario, analiza datos para habilitar monitoreo y respuesta.* — **Semana 11**

- Security information and event management (SIEM)
  - Event parsing, Event duplication, Non-reporting devices, Retention, Event false positives/false negatives
- Aggregate data analysis
  - Correlation, Audit log reduction, Prioritization, Trends
- Behavior baselines and analytics
  - Network, Systems, Users, Applications/services
- Incorporating diverse data sources
  - Third-party reports and logs, Threat intelligence feeds, Vulnerability scans, CVE details, Bounty programs, DLP data, Endpoint logs, Infrastructure device logs, Application logs, Cloud security posture management (CSPM) data
- Alerting
  - False positives/false negatives, Alert failures
  - Prioritization factors: Criticality, Impact, Asset type, Residual risk, Data classification
  - Malware, Vulnerabilities
- Reporting and metrics
  - Visualization, Dashboards

### 4.2 Given a scenario, analyze vulnerabilities and attacks, and recommend solutions to reduce the attack surface.

*Dado un escenario, analiza vulnerabilidades y ataques y recomienda soluciones para reducir la superficie de ataque.* — **Semana 11**

- Vulnerabilities and attacks
  - Injection, Cross-site scripting (XSS), Unsafe memory utilization, Race conditions, Cross-site request forgery (CSRF), Server-side request forgery (SSRF), Unsecure configuration, Embedded secrets, Outdated/unpatched software and libraries, End-of-life software, Poisoning, Directory service misconfiguration, Overflows, Deprecated functions, Vulnerable third parties, Time of check, time of use (TOCTOU), Deserialization, Weak ciphers, Confused deputy, Implants
- Mitigations
  - Input validation, Output encoding
  - Safe functions: Atomic functions, Memory-safe functions, Thread-safe functions
  - Security design patterns
  - Updating/patching: Operating system (OS), Software, Hypervisor, Firmware, System images
  - Least privilege, Fail secure/fail safe
  - Secrets management: Key rotation
  - Least function/functionality, Defense-in-depth, Dependency management, Code signing, Encryption, Indexing, Allow listing

### 4.3 Given a scenario, apply threat-hunting and threat intelligence concepts.

*Dado un escenario, aplica conceptos de threat hunting e inteligencia de amenazas.* — **Semana 12**

- Internal intelligence sources
  - Adversary emulation engagements, Internal reconnaissance, Hypothesis-based searches, Honeypots, Honeynets, User behavior analytics (UBA)
- External intelligence sources
  - Open-source intelligence (OSINT), Dark web monitoring, Information sharing and analysis centers (ISACs), Reliability factors
- Counterintelligence and operational security
- Threat intelligence platforms (TIPs)
  - Third-party vendors
- Indicator of compromise (IoC) sharing
  - Structured Threat Information eXpression (STIX), Trusted Automated eXchange of Indicator Information (TAXII)
- Rule-based languages
  - Sigma, YARA, RITA, Snort
- Indicators of attack
  - Tactics, techniques, and procedures (TTPs)

### 4.4 Given a scenario, analyze data and artifacts in support of incident response activities.

*Dado un escenario, analiza datos y artefactos para apoyar la respuesta a incidentes.* — **Semana 12**

- Malware analysis
  - Detonation, IoC extractions, Sandboxing
  - Code stylometry: Variant matching, Code similarity, Malware attribution
- Reverse engineering
  - Disassembly and decompilation, Binary, Byte code
- Volatile/non-volatile storage analysis
- Network analysis
- Host analysis
- Metadata analysis
  - Email header, Images, Audio/video, Files/filesystem
- Hardware analysis
  - Joint Test Action Group (JTAG)
- Data recovery and extraction
- Threat response
- Preparedness exercises
- Timeline reconstruction
- Root cause analysis
- Cloud workload protection platform (CWPP)
- Insider threat

---

## Checklist de cobertura del kit {#cobertura-kit}

Los 23 objetivos están cubiertos con teoría, labs PBQ y preguntas propias en inglés (**347 preguntas únicas**). Cada teoría termina con una tabla "Cobertura de objetivos" que mapea cada sub-tema oficial a su sección.

| Objetivo(s) | Teoría | Labs | Preguntas | Práctica |
|---|---|---|---|---|
| 1.1 · 1.2 · 1.3 | [Semana 02 — GRC](semana-02-grc/teoria.md) | [Lab 16 — Risk & BIA workshop](labs/lab-16-risk-bia/index.html) | 14 · 14 · 14 | [practicar 1.1](evaluaciones/practica.html?obj=1.1) · [practicar 1.2](evaluaciones/practica.html?obj=1.2) · [practicar 1.3](evaluaciones/practica.html?obj=1.3) |
| 1.4 · 1.5 | [Semana 03 — Threat modeling + IA](semana-03-grc-threat/teoria.md) | [Lab 01 — Threat model a payment API](labs/lab-01-threat-model/index.html)<br>[Lab 13 — Governing an AI assistant rollout](labs/lab-13-ai-security/index.html) | 14 · 14 | [practicar 1.4](evaluaciones/practica.html?obj=1.4) · [practicar 1.5](evaluaciones/practica.html?obj=1.5) |
| 2.1 · 2.2 · 2.3 | [Semana 04 — Arquitectura resiliente](semana-04-arch-resilient/teoria.md) | [Lab 19 — Design the secure architecture](labs/lab-19-architecture-placement/index.html) | 15 · 15 · 15 | [practicar 2.1](evaluaciones/practica.html?obj=2.1) · [practicar 2.2](evaluaciones/practica.html?obj=2.2) · [practicar 2.3](evaluaciones/practica.html?obj=2.3) |
| 2.4 | [Semana 05 — Identidad y PKI](semana-05-arch-access/teoria.md) + [Cripto y PKI desde cero](semana-01-fundamentos/teoria-cripto-pki.md) | [Lab 02 — Enterprise access design](labs/lab-02-iam-policy/index.html)<br>[Lab 03 — Enterprise PKI end to end](labs/lab-03-pki-chain/index.html) | 18 | [practicar 2.4](evaluaciones/practica.html?obj=2.4) |
| 2.5 · 2.6 | [Semana 06 — Cloud + Zero Trust](semana-06-arch-cloud-zt/teoria.md) | [Lab 09 — Cloud account security audit](labs/lab-09-cloud-security/index.html)<br>[Lab 20 — From VPN to Zero Trust](labs/lab-20-zero-trust/index.html) | 15 · 15 | [practicar 2.5](evaluaciones/practica.html?obj=2.5) · [practicar 2.6](evaluaciones/practica.html?obj=2.6) |
| 3.1 · 3.2 | [Semana 07 — IAM troubleshooting + endpoints](semana-07-eng-iam/teoria.md) | [Lab 17 — IAM help desk](labs/lab-17-iam-troubleshooting/index.html) | 13 · 13 | [practicar 3.1](evaluaciones/practica.html?obj=3.1) · [practicar 3.2](evaluaciones/practica.html?obj=3.2) |
| 3.3 | [Semana 08A — Red](semana-08-eng-network-hw/teoria.md) | [Lab 08 — NOC escalations](labs/lab-08-network-troubleshoot/index.html)<br>[Lab 11 — Email authentication troubleshooting](labs/lab-11-email-security/index.html) | 15 | [practicar 3.3](evaluaciones/practica.html?obj=3.3) |
| 3.4 · 3.5 | [Semana 08B — Hardware, OT e IoT](semana-08-eng-network-hw/teoria-hardware-ot.md) | [Lab 18 — Trust the platform](labs/lab-18-hardware-root-of-trust/index.html)<br>[Lab 12 — Securing a water treatment plant](labs/lab-12-ot-ics/index.html) | 13 · 13 | [practicar 3.4](evaluaciones/practica.html?obj=3.4) · [practicar 3.5](evaluaciones/practica.html?obj=3.5) |
| 3.6 | [Semana 09 — Automatización](semana-09-eng-automation/teoria.md) | [Lab 10 — Automate the SOC safely](labs/lab-10-automation-scripts/index.html) | 15 | [practicar 3.6](evaluaciones/practica.html?obj=3.6) |
| 3.7 · 3.8 | [Semana 10 — Criptografía avanzada](semana-10-eng-crypto/teoria.md) | [Lab 07 — Crypto architecture review](labs/lab-07-crypto-analysis/index.html) | 13 · 13 | [practicar 3.7](evaluaciones/practica.html?obj=3.7) · [practicar 3.8](evaluaciones/practica.html?obj=3.8) |
| 4.1 | [Semana 11A — SIEM y monitoreo](semana-11-ops-siem/teoria.md) | [Lab 04 — SOC shift: correlate or drown](labs/lab-04-siem-correlation/index.html) | 19 | [practicar 4.1](evaluaciones/practica.html?obj=4.1) |
| 4.2 | [Semana 11B — Debilidades y mitigaciones](semana-11-ops-siem/teoria-vulnerabilidades.md) | [Lab 14 — Secure code review](labs/lab-14-secure-code/index.html) | 19 | [practicar 4.2](evaluaciones/practica.html?obj=4.2) |
| 4.3 · 4.4 | [Semana 12 — Hunting + IR](semana-12-ops-hunting-ir/teoria.md) | [Lab 05 — Detection engineering review](labs/lab-05-sigma-rules/index.html)<br>[Lab 06 — Ransomware incident tabletop](labs/lab-06-incident-response/index.html)<br>[Lab 15 — Forensics & timeline](labs/lab-15-forensics/index.html) | 19 · 19 | [practicar 4.3](evaluaciones/practica.html?obj=4.3) · [practicar 4.4](evaluaciones/practica.html?obj=4.4) |
