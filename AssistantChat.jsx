import React from 'react';
import { useUserPreferences } from '../context/UserPreferencesContext';
export default function AssistantChat({fieldContext}) {
  const { prefs } = useUserPreferences();
  if(!prefs.aiAssistEnabled) return null;
  return (
    <aside className="border p-3 rounded" aria-label="入力支援チャット">
      <strong>入力支援AI</strong>
      <p className="mt-2 text-sm">例: {fieldContext?.placeholder}</p>
      <button className="mt-2 px-2 py-1 border rounded">例文を挿入（デモ）</button>
    </aside>
  );
}