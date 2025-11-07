import React, { useState } from 'react';
import { useUserPreferences } from '../context/UserPreferencesContext';

/*
VoteWithRevote component:
- generates an RSASSA keypair (spki/publicKey base64)
- signs plaintext choice and sends signature + publicKey + plaintext to server
- supports revoting: subsequent submits will logically revoke old vote on server
- displays receipt and allows fetching audit log
*/
export default function VoteWithRevote(){
  const { prefs } = useUserPreferences();
  const [choice, setChoice] = useState('');
  const [pubkey, setPubkey] = useState(null);
  const [privateKey, setPrivateKey] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const [audit, setAudit] = useState(null);

  const demoOptions = ['候補A','候補B','白票'];

  async function genKeys(){
    const kp = await window.crypto.subtle.generateKey(
      { name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1,0,1]), hash: 'SHA-256' },
      true,
      ['sign','verify']
    );
    const spki = await window.crypto.subtle.exportKey('spki', kp.publicKey);
    const pkB64 = btoa(String.fromCharCode(...new Uint8Array(spki)));
    setPubkey(pkB64);
    setPrivateKey(kp.privateKey); // keep in memory for signing (demo)
    alert('鍵ペア生成完了（デモ）。公開鍵は監査用に送信されます。');
  }

  async function signAndSubmit(){
    if(!privateKey) return alert('鍵ペアを生成してください');
    if(!choice) return alert('候補を選択してください');
    const enc = new TextEncoder().encode(choice);
    const sig = await window.crypto.subtle.sign({ name: 'RSASSA-PKCS1-v1_5' }, privateKey, enc);
    const sigB64 = btoa(String.fromCharCode(...new Uint8Array(sig)));
    const res = await fetch((process.env.REACT_APP_API_BASE || '') + '/elections/demo/vote', {
      method: 'POST',
      headers: {'Content-Type':'application/json', 'Authorization':'Bearer demo-token'},
      body: JSON.stringify({ plaintext: choice, signature: sigB64, publicKey: pubkey })
    });
    const j = await res.json();
    setReceipt(j);
  }

  async function fetchAudit(){
    const res = await fetch((process.env.REACT_APP_API_BASE || '') + '/elections/demo/audit', { headers: {'Authorization':'Bearer demo-token'} });
    const j = await res.json();
    setAudit(j);
  }

  return (
    <section className={prefs.verticalMode ? 'vertical p-4' : 'p-4'}>
      <h2 className="text-lg font-semibold">投票（再投票対応・デモ）</h2>
      <div className="mt-3">
        {demoOptions.map(opt=> (
          <div key={opt}><label><input type="radio" name="choice" value={opt} onChange={()=>setChoice(opt)} /> {opt}</label></div>
        ))}
      </div>
      <div className="mt-3 flex gap-2">
        <button onClick={genKeys} className="px-2 py-1 border rounded">鍵ペア生成</button>
        <button onClick={signAndSubmit} className="px-2 py-1 border rounded">投票送信（再投票可）</button>
        <button onClick={fetchAudit} className="px-2 py-1 border rounded">監査ログ取得</button>
      </div>
      {pubkey && <div className="mt-3 card"><strong>公開鍵 (先頭):</strong> {pubkey.slice(0,60)}...</div>}
      {receipt && <pre className="mt-3 bg-gray-100 p-2">{JSON.stringify(receipt,null,2)}</pre>}
      {audit && <pre className="mt-3 bg-gray-100 p-2 max-h-64 overflow-auto">{JSON.stringify(audit,null,2)}</pre>}
    </section>
  );
}