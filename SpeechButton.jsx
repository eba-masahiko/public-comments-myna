import React from 'react';
export default function SpeechButton({text}){
  const speak = ()=> {
    if(!('speechSynthesis' in window)) return alert('ブラウザが対応していません');
    const u = new SpeechSynthesisUtterance(text || '読み上げるテキストがありません');
    u.lang = 'ja-JP';
    window.speechSynthesis.speak(u);
  };
  return <button onClick={speak} className="px-2 py-1 border rounded">🔊 読む</button>;
}