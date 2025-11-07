import React, { useEffect } from 'react';
export default function KeyboardHints(){
  useEffect(()=>{
    function handler(e){
      if(e.key === 'g') {
        alert('ショートカット: g -> コメント一覧へ (デモ)');
      }
    }
    window.addEventListener('keydown', handler);
    return ()=> window.removeEventListener('keydown', handler);
  },[]);
  return (
    <div className="p-2 card">
      <strong>キーボードショートカット</strong>
      <ul className="mt-2 text-sm list-disc ml-5">
        <li>g: コメント一覧へ（デモ）</li>
        <li>r: レポートを読む（デモ）</li>
      </ul>
    </div>
  );
}