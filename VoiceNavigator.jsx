import React from 'react';
export default function VoiceNavigator(){
  const speak = (text) => {
    if(!('speechSynthesis' in window)) return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ja-JP';
    window.speechSynthesis.speak(u);
  };
  return (
    <div className="p-2 card">
      <h4 className="font-bold">音声ナビゲーション</h4>
      <p className="text-sm">選択した項目やボタンを読み上げます。</p>
      <div className="mt-2">
        <button onClick={()=>speak('ダッシュボード。未処理コメントは12件です。')} className="px-2 py-1 border rounded">ダッシュボード要約を読み上げ</button>
      </div>
    </div>
  );
}