import React, { useState } from 'react';

/*
HeliosIntegration: a helper page that instructs operators how to produce Helios ciphertexts
and allows uploading a JSON file produced by a Helios client for server ingestion.
This is a convenience UI for administrators in the prototype.
*/
export default function HeliosIntegration(){
  const [file, setFile] = useState(null);
  const [msg, setMsg] = useState(null);

  async function upload(){
    if(!file) return alert('ファイルを選択してください');
    const form = new FormData();
    form.append('file', file);
    const res = await fetch((process.env.REACT_APP_API_BASE || '') + '/admin/e2e/upload', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer demo-token' },
      body: form
    });
    const j = await res.json();
    setMsg(JSON.stringify(j));
  }

  return (
    <section className="p-4 card">
      <h2 className="text-lg font-semibold">Helios連携（管理者向け）</h2>
      <ol className="mt-2 list-decimal ml-6">
        <li>Heliosクライアントで選挙を作成し、クライアント側で投票暗号文（ciphertexts.json）を作る。</li>
        <li>このページから、そのJSONファイルをアップロードしてサーバに取り込めます（デモ）。</li>
      </ol>
      <div className="mt-3">
        <input type="file" onChange={e=>setFile(e.target.files[0])} accept=".json"/>
        <button onClick={upload} className="ml-2 px-2 py-1 border rounded">アップロード</button>
      </div>
      {msg && <pre className="mt-3 bg-gray-100 p-2">{msg}</pre>}
    </section>
  );
}