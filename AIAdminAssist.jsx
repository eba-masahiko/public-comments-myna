import React from 'react';
export default function AIAdminAssist(){
  return (
    <aside className="p-3 card" aria-label="管理者向けAI支援">
      <h4 className="font-bold">管理者AI支援</h4>
      <p className="text-sm mt-1">テンプレートを選んで差戻し文や承認理由を作成できます。</p>
      <div className="mt-2 flex gap-2">
        <button className="px-2 py-1 border rounded">差戻し理由の例</button>
        <button className="px-2 py-1 border rounded">承認コメント例</button>
      </div>
    </aside>
  );
}