import React, { useState } from 'react';
import { useUserPreferences } from '../context/UserPreferencesContext';
import AssistantChat from '../components/AssistantChat';
import ContrastChecker from '../components/ContrastChecker';
import { isLikelySpam } from '../utils/spamDetector';
import SpeechButton from '../components/SpeechButton';

export default function CommentForm(){
  const { prefs } = useUserPreferences();
  const [text, setText] = useState('');
  const [response, setResponse] = useState(null);
  const [warning, setWarning] = useState(null);

  async function submit(){
    if(isLikelySpam(text)) { setWarning('入力内容にスパムの可能性があります'); return; }
    setWarning(null);
    const res = await fetch((process.env.REACT_APP_API_BASE || '') + '/consultations/test/comments', {
      method:'POST',
      headers:{'Content-Type':'application/json','Authorization':'Bearer demo-token'},
      body: JSON.stringify({ body: text })
    });
    const j = await res.json();
    setResponse(j);
  }

  return (
    <section className={prefs.verticalMode ? 'vertical p-4' : 'p-4'}>
      <h2 className="text-lg font-semibold">意見提出（デモ）</h2>
      <div className="mt-3">
        <textarea aria-label="comment" value={text} onChange={e=>setText(e.target.value)} className="w-full p-2 border" rows={6}/>
      </div>
      <div className="mt-2 flex items-center gap-2">
        <button onClick={submit} className="px-3 py-1 border rounded">投稿</button>
        <SpeechButton text={text} />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-4">
        <AssistantChat fieldContext={{placeholder:'意見の書き方の例'}} />
        <ContrastChecker />
      </div>
      {warning && <div className="mt-2 p-2 border rounded text-red-700">{warning}</div>}
      {response && <pre className="mt-4 bg-gray-100 p-2">{JSON.stringify(response,null,2)}</pre>}
    </section>
  );
}