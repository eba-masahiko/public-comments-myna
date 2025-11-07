import React, { createContext, useContext, useEffect, useState } from 'react';
const ThemeContext = createContext();
const themes = {
  light: { '--bg': '#ffffff', '--fg': '#111111', '--accent': '#0055ff', name: 'light' },
  dark: { '--bg': '#1a1a1a', '--fg': '#f2f2f2', '--accent': '#3399ff', name: 'dark' },
  sepia: { '--bg': '#f4ecd8', '--fg': '#3a2e1f', '--accent': '#b45f06', name: 'sepia' },
  contrast: { '--bg': '#000000', '--fg': '#ffffff', '--accent': '#ffff00', name: 'contrast' }
};
export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => { try{ const s = localStorage.getItem('theme') || null; if(s) return s; if(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark'; return 'light'; }catch(e){ return 'light'; }});
  const [fontSize, setFontSize] = useState(() => localStorage.getItem('fontSize') || '16');
  useEffect(() => { const t = themes[theme] || themes.light; Object.entries(t).forEach(([k,v]) => document.documentElement.style.setProperty(k, v)); document.documentElement.setAttribute('data-theme', t.name || theme); localStorage.setItem('theme', theme); }, [theme]);
  useEffect(() => { document.documentElement.style.setProperty('--base-font-size', `${fontSize}px`); document.documentElement.style.fontSize = `${fontSize}px`; localStorage.setItem('fontSize', fontSize); }, [fontSize]);
  return <ThemeContext.Provider value={{theme, setTheme, themes, fontSize, setFontSize}}>{children}</ThemeContext.Provider>;
}
export const useTheme = ()=> useContext(ThemeContext);