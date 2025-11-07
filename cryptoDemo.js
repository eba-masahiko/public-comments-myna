export async function generateKeypair() {
  const keyPair = await window.crypto.subtle.generateKey(
    { name: 'RSA-OAEP', modulusLength: 2048, publicExponent: new Uint8Array([1,0,1]), hash: 'SHA-256' },
    true,
    ['encrypt','decrypt']
  );
  const spki = await window.crypto.subtle.exportKey('spki', keyPair.publicKey);
  const pkB64 = btoa(String.fromCharCode(...new Uint8Array(spki)));
  return { keyPair, publicKeyB64: pkB64 };
}
export async function encryptWithPublicKey(publicKeyB64, message) {
  const raw = Uint8Array.from(atob(publicKeyB64), c=>c.charCodeAt(0));
  const pub = await window.crypto.subtle.importKey('spki', raw.buffer, { name:'RSA-OAEP', hash:'SHA-256' }, true, ['encrypt']);
  const enc = await window.crypto.subtle.encrypt({ name:'RSA-OAEP' }, pub, new TextEncoder().encode(message));
  return btoa(String.fromCharCode(...new Uint8Array(enc)));
}