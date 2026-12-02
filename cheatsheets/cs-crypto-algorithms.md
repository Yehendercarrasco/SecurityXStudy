# Cheatsheet -- Criptografia (CAS-005)

Dominios 3.7 y 3.8.

## Simetrico vs asimetrico

| Tipo | Clave | Uso | Ejemplos |
|------|-------|-----|----------|
| Simetrico | Una secreta | Bulk data, velocidad | AES-GCM, ChaCha20 |
| Asimetrico | Par pub/priv | Intercambio, firma | RSA, ECDSA, ECDH |
| Hash | Ninguna (one-way) | Integridad | SHA-256, SHA-3 |

**No** cifrar con hash; **no** usar RSA para datos grandes (usar simetrico + wrap).

## Modos y AEAD

| Modo | Nota examen |
|------|-------------|
| GCM / ChaCha-Poly | AEAD preferido TLS 1.3 |
| CBC + HMAC | Legacy; cuidado padding oracle |
| ECB | No usar (patrones visibles) |

Nonce/IV en GCM: **nunca repetir** con misma clave.

## Password storage

1. Salt unico por usuario.
2. KDF lento (Argon2, PBKDF2, bcrypt).
3. Pepper opcional en HSM/app secret.
4. **Distractor:** MD5/SHA1 solo para passwords -> mal.

## Envelope encryption

```
Plaintext -> DEK cifra datos
DEK -> cifrado con KEK (KMS/HSM)
```

Rotar KEK sin re-cifrar todos los objetos (re-wrap DEKs).

## PFS y TLS

- Ephemeral DH (ECDHE) en handshake -> PFS.
- Compromiso clave servidor pasado no abre sesiones viejas si PFS.

## PQC (conceptual)

- Amenaza: Shor rompe RSA/ECC; Grover acorta simetrico (subir bits).
- NIST: KEM (Kyber) y firmas (Dilithium, SPHINCS+).
- **Hibrido** transitorio: clasico + PQC.

## Firmas y operaciones

| Uso | Mecanismo |
|-----|-----------|
| Code signing | Cert publisher, timestamp |
| Email S/MIME | Cert usuario, cifrado/firma |
| Documento | PDF signed hash |

## HSM vs TPM

| | HSM | TPM |
|---|-----|-----|
| Escala | Data center, pagos | Endpoint |
| Claves | No exportables FIPS | Sellado, attest |
| Caso | CA offline, KEK | Boot medido, BitLocker |

## Escenarios

| Caso | Elegir |
|------|--------|
| Millones objetos S3 cifrados | Envelope + KMS |
| Integridad paquete software | Firma + distribuir pubkey |
| Cumplir forward secrecy | TLS con ECDHE |
| Tokenizar PAN | Token vault; no solo hash |
