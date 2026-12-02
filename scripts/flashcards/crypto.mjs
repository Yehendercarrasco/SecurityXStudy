// Mazo migrado del kit original. Formato: { front, back, sub?, def?, ex?, tag? }
export const meta = {"id":"crypto","title":"Criptografía","subtitle":"Algoritmos, operaciones y hardware"};
export default [
 {
  "front": "AES-256",
  "back": "Cifrado simetrico estandar; bloques 128 bits; clave 256 bits."
 },
 {
  "front": "RSA (legacy)",
  "back": "Asimetrico para intercambio/firma; vulnerable a PQC a largo plazo."
 },
 {
  "front": "ECDSA",
  "back": "Firma sobre curvas elipticas; menor clave que RSA para seguridad similar."
 },
 {
  "front": "SHA-256",
  "back": "Hash unidireccional; integridad; base de HMAC y certificados."
 },
 {
  "front": "PQC -- lattice",
  "back": "Familia (ej. Kyber, Dilithium) candidata NIST para KEM y firmas."
 },
 {
  "front": "PQC -- hash-based",
  "back": "Firmas basadas en hash (SPHINCS+); conservador para firmas."
 },
 {
  "front": "AEAD (GCM)",
  "back": "Cifrado + autenticacion en un paso; nonce unico por mensaje obligatorio."
 },
 {
  "front": "CBC pitfalls",
  "back": "Padding oracle, IV predecible; preferir AEAD en diseños nuevos."
 },
 {
  "front": "Envelope encryption",
  "back": "DEK cifra datos; KEK/KMS envuelve DEK; rotacion granular."
 },
 {
  "front": "Hashing vs encryption",
  "back": "Hash es unidireccional; cifrado es reversible con clave."
 },
 {
  "front": "Salting passwords",
  "back": "Valor unico por usuario antes de hash; mitiga rainbow tables."
 },
 {
  "front": "Pepper",
  "back": "Secreto global adicional al salt; guardado fuera de la BD."
 },
 {
  "front": "Perfect forward secrecy",
  "back": "Claves de sesion efimeras; compromiso pasado no decifra trafico futuro."
 },
 {
  "front": "Diffie-Hellman / ECDH",
  "back": "Intercambio de claves sobre canal publico; base de TLS con PFS."
 },
 {
  "front": "Tokenization",
  "back": "Sustituto no reversible de dato sensible; vault aparte del token."
 },
 {
  "front": "Masking",
  "back": "Ocultar parcialmente dato para display; reversible con permiso."
 },
 {
  "front": "Code signing",
  "back": "Firma digital de software; integridad y autenticidad del publisher."
 },
 {
  "front": "TLS 1.3",
  "back": "Menos round-trips; cifrados modernos; deprecia protocolos debiles."
 },
 {
  "front": "CRL vs OCSP",
  "back": "Revocacion: lista offline vs consulta online de estado de certificado."
 },
 {
  "front": "HSM role",
  "back": "Generacion y uso de claves en hardware; FIPS; claves no exportables."
 },
 {
  "front": "TPM role",
  "back": "Chip en endpoint: almacen medido, sellado de claves, attest."
 },
 {
  "front": "KMS (cloud)",
  "back": "Servicio gestiona KEKs; envelope encryption integrado."
 },
 {
  "front": "Homomorphic (concept)",
  "back": "Operaciones sobre texto cifrado; privacidad en analitica."
 },
 {
  "front": "Key escrow",
  "back": "Tercero guarda copia de clave; riesgo de abuso vs recuperacion."
 },
 {
  "front": "Digital signature",
  "back": "Integridad + autenticidad + no repudio con clave privada."
 },
 {
  "front": "PBKDF2 / Argon2",
  "back": "Deriva clave desde password con trabajo/costo configurable."
 },
 {
  "front": "Blockchain (exam)",
  "back": "Cadena con hashes enlazados; no sustituto de PKI empresarial."
 },
 {
  "front": "TDE",
  "back": "Transparent Database Encryption: cifrado en reposo a nivel BD."
 },
 {
  "front": "FDE",
  "back": "Full Disk Encryption: volumen completo protegido (BitLocker, LUKS)."
 }
];
