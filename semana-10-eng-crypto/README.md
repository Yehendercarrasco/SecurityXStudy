# Semana 10 — Criptografía avanzada y casos de uso (Advanced cryptography and use cases)

> [!KEY] Esta semana
> Esta semana cierras el dominio 3 con la criptografía de nivel arquitecto. Primero entenderás por qué hay que migrar RSA y ECC a algoritmos post-cuánticos y cómo se planifica esa migración. Luego verás qué aportan key stretching, key splitting, el cifrado homomórfico, SMPC, forward secrecy, AEAD y envelope encryption. Por último, aprenderás a elegir la técnica correcta para cada caso de uso: datos en reposo, en tránsito y en uso, email, PCI, borrado, passkeys y firma de código. Es el objetivo con más vocabulario técnico en inglés de todo el examen. Calcula unas 9 h.

> [!TIP] Repaso exprés
> ¿Te falta base para esta semana? La tienes resumida en la [Semana 00 · Nivelación](../semana-00-nivelacion/README.md): [Cripto y PKI desde cero](../semana-01-fundamentos/teoria-cripto-pki.md) · [Security+ · criptografía](../semana-00-nivelacion/teoria-security-plus.md#sp-cripto).

## Objetivos CAS-005

- **3.7** *Explain the importance of advanced cryptographic concepts.* — Explica la importancia de conceptos criptográficos avanzados.
- **3.8** *Given a scenario, apply the appropriate cryptographic use case and/or technique.* — Dado un escenario, aplica el caso de uso o la técnica criptográfica apropiada.

## Plan de estudio

| Sesión | Qué hacer | Duración |
|---|---|---|
| 1 | Repaso exprés de [fundamentos de cripto y PKI](../semana-01-fundamentos/teoria-cripto-pki.md) + teoría §0–§1 (PQC) con los diagramas de amenaza cuántica e intercambio híbrido | 100 min |
| 2 | Teoría §2–§6: key stretching, key splitting (Shamir), homomórfico, SMPC y forward secrecy | 75 min |
| 3 | Teoría §7–§11: AEAD y nonce reuse, envelope encryption con KMS, hardware acceleration, performance vs. security y mTLS. Si puedes, ejecuta los ejemplos de Node 24 | 100 min |
| 4 | Teoría §12–§18: estados del dato, secure email, no repudio, blockchain, privacidad, legal/regulatorio y lightweight cryptography | 75 min |
| 5 | Teoría §19–§24: sanitización y crypto erase, passwordless, provenance y code signing, gestión de claves, técnicas y tabla de decisiones | 75 min |
| 6 | [Lab 07 — Crypto architecture review](../labs/lab-07-crypto-analysis/index.html) (12 pasos) | 50 min |
| 7 | Práctica de los objetivos 3.7 y 3.8 + repaso del glosario y del error log | 60 min |

## Materiales

- Teoría: [teoria.md](teoria.md) (9 diagramas, ejemplos reales con Node, OpenSSL y AWS CLI)
- Lab: [Lab 07 — Crypto architecture review](../labs/lab-07-crypto-analysis/index.html) · [qué se practica](../labs/lab-07-crypto-analysis/README.md)
- Preguntas: [Práctica 3.7](../evaluaciones/practica.html?obj=3.7) · [Práctica 3.8](../evaluaciones/practica.html?obj=3.8)
- Base: [Fundamentos de criptografía y PKI desde cero](../semana-01-fundamentos/teoria-cripto-pki.md)
- Repaso: [cheatsheet de algoritmos](../cheatsheets/cs-crypto-algorithms.md) y [flashcards de criptografía](../flashcards/flashcards-crypto.html)

## Autoevaluación

> [!QUIZ] ¿Por qué AES-256 sobrevive a un ordenador cuántico y RSA-4096 no?
> El algoritmo de Shor resuelve en tiempo polinómico la factorización y el logaritmo discreto, así que rompe RSA, DH y ECC de cualquier tamaño práctico. El de Grover solo acelera la búsqueda de forma cuadrática, de modo que AES-256 conserva unos 128 bits efectivos.

> [!QUIZ] En una migración PQC, ¿qué se migra primero y por qué?
> Se migra primero el intercambio de claves (TLS, VPN, SSH) de los canales que llevan datos de vida larga, en modo híbrido con ML-KEM. La razón es que el riesgo *harvest now, decrypt later* existe ya hoy: lo que alguien graba ahora se podrá descifrar mañana. Antes de empezar hace falta el inventario (CBOM).

> [!QUIZ] ¿Qué se pierde si se repite un nonce con la misma clave en AES-GCM?
> Se pierde la confidencialidad, porque el keystream se repite (C₁ ⊕ C₂ = P₁ ⊕ P₂), y también la integridad, porque se puede recuperar la subclave de GHASH y forjar tags. El remedio es usar un nonce único, rotar la clave y re-cifrar.

> [!QUIZ] ¿Rotar la KEK en el KMS obliga a re-cifrar todos los datos?
> No. La rotación crea material nuevo para envolver las DEKs futuras y conserva el viejo para poder descifrar. Si quieres que las DEKs antiguas queden bajo la KEK nueva, las re-envuelves (*re-wrap*) sin tocar los datos. Rotar una DEK, en cambio, sí implica re-cifrar lo que protege.

> [!QUIZ] Un e-commerce quiere sacar sistemas del alcance PCI DSS y seguir cobrando cada mes. ¿Tokenización, cifrado o masking?
> **Tokenización**. Los sistemas guardan tokens sin relación matemática con el PAN, y el vault del procesador los detokeniza para cobrar. El cifrado mantiene el PAN (y los sistemas) en alcance, y el masking solo cambia lo que se muestra.

> [!QUIZ] ¿Por qué una passkey resiste el phishing y un código TOTP no?
> Porque la firma FIDO2 cubre el origin y el RP ID que aporta el navegador, así que en un dominio falso no existe credencial y no viaja nada reutilizable. Un TOTP, en cambio, se teclea en el sitio falso y un proxy AitM lo reenvía al sitio real en segundos.

## Checklist

- [ ] Has leído la teoría y entiendes los 9 diagramas
- [ ] Has revisado los ejemplos reales (ML-KEM, AES-GCM con AAD, nonce reuse, `openssl s_client`)
- [ ] Has completado el Lab 07 con ≥ 85 %
- [ ] Has hecho la práctica de 3.7 y 3.8 con ≥ 80 %
- [ ] Has anotado en tu error log 10 términos nuevos del glosario
