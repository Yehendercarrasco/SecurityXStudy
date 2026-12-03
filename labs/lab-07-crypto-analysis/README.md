# Lab 07 — Crypto architecture review

> [!KEY] Qué practicas
> Antes de una auditoría, el CISO te pide una revisión completa de la arquitectura criptográfica. En la práctica, la mayoría de los fallos no vienen de un algoritmo roto, sino de un buen algoritmo mal usado: un nonce repetido, una clave que vive demasiado tiempo o una copia de seguridad sin proteger. El examen pregunta justo por eso. Al terminar sabrás elegir algoritmos según las restricciones, detectar un nonce repetido en datos cifrados reales, priorizar la migración post-cuántica, diseñar envelope encryption con KMS y resolver casos de tokenización, borrado de discos alquilados, firma de código y phishing AitM. Escenario y preguntas en inglés, como en el examen; explicaciones en español.

- **Objetivos CAS-005:** 3.7 (*Explain the importance of advanced cryptographic concepts*) y 3.8 (*Given a scenario, apply the appropriate cryptographic use case and/or technique*).
- **Duración:** unos 50 minutos.
- **Formato:** 12 pasos tipo PBQ con artefactos, como la hoja de requisitos, registros cifrados, código, salidas de `openssl s_client`, un CBOM, la nota del QSA, el acta de una ceremonia de claves, un pipeline de CI, logs de inicio de sesión y un ticket de cambio.
- **Tipos de tarea:** single, multi, order (×2), input numérico y match.

## Pasos

La tabla enumera los 12 pasos con el concepto que cada uno examina, para que sepas de antemano qué terreno cubre el lab.

| # | Paso | Tarea | Concepto |
|---|---|---|---|
| 1 | Choose algorithms for three new workloads | single | AES-GCM, Ascon-AEAD128, Argon2id |
| 2 | Inspect the claims-service ciphertexts | single | Nonce reuse en AES-GCM |
| 3 | Remediate the nonce reuse | multi | Nonce único, rotación de clave |
| 4 | Review TLS on the partner API | single | Forward secrecy |
| 5 | Prioritize the post-quantum migration | order | CBOM, HNDL, intercambio híbrido |
| 6 | Design envelope encryption for the invoice archive | order | DEK/KEK, encryption context |
| 7 | Reduce PCI DSS scope for subscription billing | single | Tokenización y masking |
| 8 | Check the root CA key backup | input | Shamir M-of-N |
| 9 | Harden code signing in the release pipeline | multi | HSM, timestamping, provenance |
| 10 | Stop the adversary-in-the-middle phishing campaign | single | FIDO2 / passkeys |
| 11 | Decommission the leased storage array | single | Cryptographic erase (Purge) |
| 12 | Map techniques to the remaining findings | match | mTLS, seudonimización, AAD, firma |

## Conceptos previos

Estos apartados de la semana 10 son la base teórica de los pasos; el último enlace es la base desde cero.

- [AEAD y la regla del nonce](../../semana-10-eng-crypto/teoria.md#aead) y [forward secrecy](../../semana-10-eng-crypto/teoria.md#forward-secrecy)
- [Post-quantum cryptography](../../semana-10-eng-crypto/teoria.md#pqc) y [crypto agility](../../semana-10-eng-crypto/teoria.md#crypto-agility)
- [Envelope encryption](../../semana-10-eng-crypto/teoria.md#envelope) y [key splitting](../../semana-10-eng-crypto/teoria.md#key-splitting)
- [Tokenization](../../semana-10-eng-crypto/teoria.md#tokenizacion), [data sanitization](../../semana-10-eng-crypto/teoria.md#sanitizacion), [software provenance](../../semana-10-eng-crypto/teoria.md#provenance) y [passwordless](../../semana-10-eng-crypto/teoria.md#passwordless)
- Base: [Fundamentos de criptografía y PKI desde cero](../../semana-01-fundamentos/teoria-cripto-pki.md)

## Cómo hacerlo

- [ ] Lee el escenario y cada artefacto antes de responder, porque la pista suele estar en una línea concreta: el `iv`, la ausencia de `Server Temp Key` o la cláusula del alquiler.
- [ ] Apunta en tu error log cada pregunta que falles, junto con el término en inglés que la resolvía.
- [ ] Tu objetivo es el 85 % o más. Si no llegas, repasa las secciones enlazadas y repite el lab al día siguiente.

[Abrir el lab](index.html)
