import React, { useState } from 'react';
import { useUserPreferences } from '../context/UserPreferencesContext';
import { generateKeypair, encryptWithPublicKey } from '../utils/cryptoDemo';

export default function ElectionVote(){
  const { prefs } = useUserPreferences();
  const [choice, setChoice] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const [pubkey, setPubkey] = useState(null);
  const [busy, setBusy] = useState(false);
  const demoOptions = ['候補A','候補B','白票'];

  async function submitVote(){
    if(!choice) return alert('候補を選んでください');
    setBusy(true);
    try {
      const { publicKeyB64 } = await generateKeypair();
      setPubkey(publicKeyB64.slice(0,60) + '...');
      const ciphertext = await encryptWithPublicKey(publicKeyB64, JSON.stringify({choice, ts: Date.now()}));
      const res = await fetch((process.env.REACT_APP_API_BASE || '') + '/elections/demo/vote', {
        method:'POST',
        headers:{'Content-Type':'application/json','Authorization':'Bearer demo-token'},
        body: JSON.stringify({ ciphertext, publicKey: publicKeyB64 })
      });
      const j = await res.json();
      setReceipt(j);
    } catch (e) {
      console.error(e);
      alert('暗号処理に失敗しました（デモエラー）');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className={prefs.verticalMode ? 'vertical p-4' : 'p-4'}>
      <h2 className="text-lg font-semibold">投票（デモ）</h2>
      <div className="mt-3">
        {demoOptions.map(opt=>(
          <div key={opt} className="mb-2">
            <label>
              <input type="radio" name="choice" value={opt} onChange={()=>setChoice(opt)} /> {opt}
            </label>
          </div>
        ))}
      </div>
      <div className="mt-2">
        <button disabled={busy} onClick={submitVote} className="px-3 py-1 border rounded">{busy ? '処理中...' : '投票（暗号化→送信）'}</button>
      </div>
      {pubkey && <div className="mt-3 card"><strong>公開鍵（先頭）:</strong> {pubkey}</div>}
      {receipt && <pre className="mt-4 bg-gray-100 p-2">{JSON.stringify(receipt,null,2)}</pre>}
    </section>
  );
}