# Helios Integration Guide (Prototype)

This guide shows how to integrate an external Helios deployment with this scaffold repository.
The repository includes adapter scripts and backend endpoints to accept Helios-produced ciphertexts
and to publish a bulletin board for auditors.

## Recommended flow (high-level)
1. Install Helios server/client (see scripts/setup_helios.sh). Configure trustees and keys according to Helios docs.
2. Use helios to create an election and client-side JS to produce ciphertexts and proofs.
3. Use the adapter `scripts/helios_adapter.py import-ciphertexts` to import ciphertexts into the Helios server, or upload them to this backend via `/elections/:slug/e2e_submit`.
4. Publish the bulletin board using Helios; the backend can expose the exported JSON via `/elections/:slug/e2e_publish` for auditors.

## Notes
- This repo's Helios adapter is a convenience wrapper; follow upstream Helios docs for secure trustee/key handling.
- The backend endpoints provided here accept Helios ciphertexts and proofs and will store them in the ballots table with `revoked=false`.
- Ensure bulletin board JSON is published and archived (immutable storage/append-only) for third-party verification.