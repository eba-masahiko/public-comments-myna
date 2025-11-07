import React from 'react';
import { useTheme } from './ThemeProvider';
export default function ThemeToggle(){
  const { theme, setTheme, themes, fontSize, setFontSize } = useTheme();
  return (
    <div className="flex items-center gap-3">
      <label className="text-sm">テーマ</label>
      <select aria-label="テーマ選択" value={theme} onChange={e=>setTheme(e.target.value)} className="border p-1 rounded">
        {Object.keys(themes).map(t=> <option key={t} value={t}>{t}</option>)}
      </select>
      <label className="text-sm">文字サイズ</label>
      <select aria-label="文字サイズ" value={fontSize} onChange={e=>setFontSize(e.target.value)} className="border p-1 rounded">
        <option value="14">小</option>
        <option value="16">標準</option>
        <option value="18">大</option>
        <option value="20">特大</option>
      </select>
    </div>
  );
}