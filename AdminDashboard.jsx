import React from 'react';
import { useUserPreferences } from '../context/UserPreferencesContext';
import VoiceNavigator from './VoiceNavigator';
import AIAdminAssist from './AIAdminAssist';
import KeyboardHints from './KeyboardHints';

export default function AdminDashboard(){
  const { prefs } = useUserPreferences();
  return (
    <section className="p-4 border rounded">
      <h3 className="text-md font-bold">管理ダッシュボード（雛形）</h3>
      <p className="mt-2 text-sm">職員向けのアクセシビリティ設定は市民側と共通です。</p>
      <div className="mt-3 grid grid-cols-2 gap-4">
        <div>
          <p>現在のテーマ: {prefs.theme}</p>
          <p>縦書き: {prefs.verticalMode ? 'ON' : 'OFF'}</p>
        </div>
        <div>
          <VoiceNavigator />
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-4">
        <AIAdminAssist />
        <KeyboardHints />
      </div>
    </section>
  );
}