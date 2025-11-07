# Security Review & Audit Checklist (Full)

This file enumerates detailed security controls, tests, and Helios integration notes.

(Condensed here; full checklist included in repo)
- Key management: use KMS/HSM
- JWT validation: verify signatures and expirations
- Rate limits and payload validation
- Input sanitization and XSS/CSRF protections
- Voting: integrate Helios or audited E2E libs; provide reproducible test harness
- Provide penetration test, PIA, RLA docs

Helios/E2E notes:
- Replace WebCrypto demo with Helios client library for proof generation
- Publish audit bundle: ciphertexts, proofs, public keys, and instructions to reproduce tally

## Revoting (Changeable Ballots) Notes

- Behavior: the system accepts multiple submissions from the same authenticated persona; server will logically revoke prior non-revoked ballots and treat the latest as authoritative for counting.
- Auditability: all historical ballots (including revoked ones) are published via the audit endpoint so independent verifiers can check sequence and correctness.
- Verification steps for auditors:
  1. For each ballot in audit data, use the provided public_key (spki base64) to verify the signature over the plaintext.
  2. Confirm that for each persona, at most one ballot remains non-revoked at tally time.
  3. Recompute receipts by hashing signature + timestamp to match stored receipts.

- Caveats: This demo stores plaintext for readability; production E2E must store encrypted ciphertexts and zero-knowledge proofs instead of plaintext.


## Helios Integration Notes (added)

- The repository now contains adapter scripts to assist with Helios-based workflows. Operators must ensure trust in trustees, secure key generation and threshold decryption procedures.
- Test harness should reproduce Helios tally from published bulletin board and trustee keys.
- Do not consider this a complete automatic integration; it is a scaffold to accelerate secure Helios deployment.
