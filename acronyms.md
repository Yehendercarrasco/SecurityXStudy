# CompTIA SecurityX (CAS-005) -- Acronyms Reference

Alphabetical quick reference. Pair with [flashcards/flashcards-acronimos.html](flashcards/flashcards-acronimos.html).

| Acronym | Definition |
|---------|------------|
| ABAC | Attribute-Based Access Control; permissions from user/resource/environment attributes |
| ACL | Access Control List; permits/denies on object |
| AD | Active Directory; Microsoft directory and Kerberos domain |
| AEAD | Authenticated Encryption with Associated Data (e.g. AES-GCM) |
| AES | Advanced Encryption Standard; symmetric block cipher |
| AI | Artificial Intelligence |
| APT | Advanced Persistent Threat |
| ARP | Address Resolution Protocol |
| ASVS | OWASP Application Security Verification Standard |
| ATT&CK | MITRE Adversary Tactics, Techniques, and Common Knowledge |
| AUP | Acceptable Use Policy |
| BCP | Business Continuity Plan |
| BEC | Business Email Compromise |
| BIA | Business Impact Analysis |
| BYOD | Bring Your Own Device |
| CA | Certificate Authority; issues digital certificates |
| CAPEC | Common Attack Pattern Enumeration and Classification |
| CASB | Cloud Access Security Broker |
| CBC | Cipher Block Chaining mode (needs careful IV handling) |
| CDM | Continuous Diagnostics and Mitigation (federal) |
| CIS | Center for Internet Security (controls/benchmarks) |
| CI/CD | Continuous Integration / Continuous Delivery |
| CNAPP | Cloud-Native Application Protection Platform |
| COBIT | Control Objectives for Information and Related Technologies |
| CRL | Certificate Revocation List |
| CSPM | Cloud Security Posture Management |
| CSRF | Cross-Site Request Forgery |
| CSF | NIST Cybersecurity Framework |
| CVSS | Common Vulnerability Scoring System |
| CWE | Common Weakness Enumeration |
| DAC | Discretionary Access Control |
| DAST | Dynamic Application Security Testing |
| DEK | Data Encryption Key (often per-object) |
| DHCP | Dynamic Host Configuration Protocol |
| DLP | Data Loss Prevention |
| DMARC | Domain-based Message Authentication, Reporting, and Conformance |
| DNP3 | Distributed Network Protocol (ICS) |
| DNSSEC | DNS Security Extensions |
| DoH | DNS over HTTPS |
| DoT | DNS over TLS |
| DDoS | Distributed Denial of Service |
| EASM | External Attack Surface Management |
| ECDSA | Elliptic Curve Digital Signature Algorithm |
| EDR | Endpoint Detection and Response |
| ELK | Elasticsearch, Logstash, Kibana stack |
| ETA | Encrypted Traffic Analysis |
| FIDO | Fast Identity Online; phishing-resistant auth standards |
| FIPS | Federal Information Processing Standards |
| GDPR | EU General Data Protection Regulation |
| GCM | Galois/Counter Mode (AEAD) |
| GPO | Group Policy Object (Windows) |
| GRC | Governance, Risk, and Compliance |
| HA | High Availability |
| HIPS | Host-based Intrusion Prevention System |
| HMAC | Hash-based Message Authentication Code |
| HSM | Hardware Security Module |
| IaC | Infrastructure as Code |
| IAM | Identity and Access Management |
| IAST | Interactive Application Security Testing |
| ICS | Industrial Control System |
| IDP / IdP | Identity Provider |
| IDS | Intrusion Detection System |
| IoT | Internet of Things |
| IPS | Intrusion Prevention System |
| IR | Incident Response |
| ISO | International Organization for Standardization (27001 etc.) |
| ISP | Internet Service Provider |
| ITIL | IT Infrastructure Library (service management) |
| JIT | Just-In-Time (access provisioning) |
| KEK | Key Encryption Key (wraps DEKs) |
| KVM | Kernel-based Virtual Machine (also keyboard-video-mouse in physical) |
| LDAP | Lightweight Directory Access Protocol |
| MAC | Mandatory Access Control (also Media Access Control in networking) |
| MFA | Multi-Factor Authentication |
| ML | Machine Learning |
| MTBF | Mean Time Between Failures |
| MTTD | Mean Time to Detect |
| MTTR | Mean Time to Repair/Recover |
| NAC | Network Access Control |
| NDA | Non-Disclosure Agreement |
| NGFW | Next-Generation Firewall |
| NIST | National Institute of Standards and Technology |
| NTP | Network Time Protocol |
| OAuth | Open Authorization (delegated access framework) |
| OCSP | Online Certificate Status Protocol |
| OIDC | OpenID Connect (identity layer on OAuth) |
| OSINT | Open-Source Intelligence |
| OT | Operational Technology |
| OVAL | Open Vulnerability and Assessment Language |
| OWASP | Open Web Application Security Project |
| PAM | Privileged Access Management |
| PBKDF2 | Password-Based Key Derivation Function 2 |
| PCI DSS | Payment Card Industry Data Security Standard |
| PFS | Perfect Forward Secrecy |
| PGP | Pretty Good Privacy (email/file encryption) |
| PHI | Protected Health Information |
| PKI | Public Key Infrastructure |
| PII | Personally Identifiable Information |
| PIV | Personal Identity Verification card |
| PQC | Post-Quantum Cryptography |
| PSK | Pre-Shared Key |
| PASTA | Process for Attack Simulation and Threat Analysis |
| RADIUS | Remote Authentication Dial-In User Service |
| RBAC | Role-Based Access Control |
| RPO | Recovery Point Objective |
| RTO | Recovery Time Objective |
| SAML | Security Assertion Markup Language (federation) |
| SANS | SysAdmin, Audit, Network, and Security institute |
| SASE | Secure Access Service Edge |
| SAST | Static Application Security Testing |
| SCA | Software Composition Analysis |
| SCAP | Security Content Automation Protocol |
| SDLC | Software Development Life Cycle |
| SD-WAN | Software-Defined Wide Area Network |
| SIEM | Security Information and Event Management |
| SLA | Service Level Agreement |
| S/MIME | Secure MIME (email signing/encryption) |
| SOAR | Security Orchestration, Automation, and Response |
| SOC | Security Operations Center |
| SPF | Sender Policy Framework (email) |
| SQLi | SQL Injection |
| SSO | Single Sign-On |
| STIG | Security Technical Implementation Guide (DoD) |
| STIX | Structured Threat Information Expression |
| STRIDE | Spoofing, Tampering, Repudiation, Info disclosure, DoS, Elevation |
| SWG | Secure Web Gateway |
| TAXII | Trusted Automated Exchange of Intelligence Information |
| TDE | Transparent Data Encryption |
| TLS | Transport Layer Security |
| TPM | Trusted Platform Module |
| UEBA | User and Entity Behavior Analytics |
| UEM | Unified Endpoint Management |
| VLAN | Virtual LAN |
| VM | Virtual Machine |
| VPN | Virtual Private Network |
| WAF | Web Application Firewall |
| WPA3 | Wi-Fi Protected Access 3 |
| XSS | Cross-Site Scripting |
| YARA | Pattern matching for malware classification |
| ZTA | Zero Trust Architecture |
| ZTNA | Zero Trust Network Access |

## Zero Trust and cloud cluster

| Term | Notes |
|------|-------|
| Never trust, always verify | Core Zero Trust mantra |
| Micro-segmentation | Limits lateral movement |
| Policy decision point (PDP) | Evaluates access requests |
| Policy enforcement point (PEP) | Enforces allow/deny |
| Shared responsibility | Cloud provider vs customer duties |

## Exam trap pairs (do not confuse)

| Pair | Distinction |
|------|-------------|
| IDS vs IPS | Detect vs inline block |
| SAST vs DAST | Source/static vs running app |
| CRL vs OCSP | Revocation list pull vs online check |
| RBAC vs ABAC | Role vs attributes |
| RTO vs RPO | Time to restore vs max data loss |
| MTTD vs MTTR | Detect vs resolve |

## Study method

Add unknown acronyms to flashcards weekly. Re-read this list before simulacros 13-14.
