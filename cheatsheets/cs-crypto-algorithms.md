# Cheatsheet -- Criptografía (CAS-005) {#cheatsheet-criptografia-cas-005}

Dominios 3.7 y 3.8. Sirve para elegir el algoritmo o la técnica según el escenario.

## Simétrico vs asimétrico {#simetrico-vs-asimetrico}

Primero decide la familia: la tabla las separa por clave y uso.

| Tipo | Clave | Uso | Ejemplos |
|------|-------|-----|----------|
| Simétrico | Una secreta | Bulk data, velocidad | AES-GCM, ChaCha20 |
| Asimétrico | Par pub/priv | Intercambio, firma | RSA, ECDSA, ECDH |
| Hash | Ninguna (one-way) | Integridad | SHA-256, SHA-3 |

**No** se cifra con un hash, y **no** se usa RSA para datos grandes: se cifran con simétrico y se envuelve la clave (wrap).

## Modos y AEAD

La tabla dice qué modo aceptar y cuál rechazar.

| Modo | Nota examen |
|------|-------------|
| GCM / ChaCha-Poly | AEAD preferido en TLS 1.3 |
| CBC + HMAC | Legacy; cuidado con el padding oracle |
| ECB | No usar (deja patrones visibles) |

En GCM, el nonce/IV **nunca se repite** con la misma clave.

## Password storage

Se guarda una contraseña en cuatro pasos.

1. Usa un salt único por usuario.
2. Aplica un KDF lento (Argon2, PBKDF2, bcrypt).
3. Añade, si quieres, un pepper guardado en un HSM o como secreto de la app.
4. **Distractor:** MD5 o SHA1 solos para passwords es una mala respuesta.

## Envelope encryption

Los datos se cifran con una clave de datos (DEK), y esa clave se cifra con otra de nivel superior (KEK).

```
Plaintext -> DEK cifra datos
DEK -> cifrado con KEK (KMS/HSM)
```

Así puedes rotar la KEK sin re-cifrar todos los objetos, porque basta con re-envolver las DEK (re-wrap).

## PFS y TLS

La forward secrecy impide que una clave robada hoy abra el tráfico de ayer.

- Un Ephemeral DH (ECDHE) en el handshake da PFS.
- Con PFS, el compromiso de la clave del servidor no abre las sesiones pasadas.

## PQC (conceptual)

- La amenaza es que Shor rompe RSA/ECC y que Grover acorta la seguridad simétrica (hay que subir bits).
- NIST ha elegido KEM (Kyber) y firmas (Dilithium, SPHINCS+).
- El enfoque **híbrido** es transitorio: combina clásico y PQC.

## Firmas y operaciones

| Uso | Mecanismo |
|-----|-----------|
| Code signing | Cert del publisher y timestamp |
| Email S/MIME | Cert del usuario para cifrar y firmar |
| Documento | PDF con hash firmado |

## HSM vs TPM

Si la pregunta habla de data center o pagos, piensa en HSM; si habla de un equipo y su arranque, en TPM.

| | HSM | TPM |
|---|-----|-----|
| Escala | Data center, pagos | Endpoint |
| Claves | No exportables, FIPS | Selladas, con attestation |
| Caso | CA offline, KEK | Boot medido, BitLocker |

## Escenarios

| Caso | Elegir |
|------|--------|
| Millones de objetos S3 cifrados | Envelope + KMS |
| Integridad de un paquete de software | Firma + distribuir la pubkey |
| Cumplir forward secrecy | TLS con ECDHE |
| Tokenizar PAN | Token vault; no basta un hash |
