import React, { createContext, useState, useContext, useEffect } from 'react';
const defaultPrefs = { theme: 'light', verticalMode: false, speechEnabled: false, aiAssistEnabled: true, fontSize: '16', lang: 'ja' };
const UserPreferencesContext = createContext();
export function UserPreferencesProvider({children}){
  const [prefs, setPrefs] = useState(()=>{
    try{ const raw = localStorage.getItem('user_prefs'); return raw ? JSON.parse(raw) : defaultPrefs; }catch(e){ return defaultPrefs; }
  });
  useEffect(()=> localStorage.setItem('user_prefs', JSON.stringify(prefs)), [prefs]);
  return <UserPreferencesContext.Provider value={{prefs, setPrefs}}>{children}</UserPreferencesContext.Provider>;
}
export const useUserPreferences = ()=> useContext(UserPreferencesContext);