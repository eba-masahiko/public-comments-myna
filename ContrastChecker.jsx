import React, { useEffect, useState } from 'react';
function luminance(r,g,b){
  const a = [r,g,b].map(v=>{
    v = v/255;
    return v <= 0.03928 ? v/12.92 : Math.pow((v+0.055)/1.055, 2.4);
  });
  return 0.2126*a[0] + 0.7152*a[1] + 0.0722*a[2];
}
function hexToRgb(hex){
  const h = hex.replace('#','');
  return [parseInt(h.substring(0,2),16), parseInt(h.substring(2,4),16), parseInt(h.substring(4,6),16)];
}
export default function ContrastChecker(){
  const [ratio,setRatio] = useState(null);
  useEffect(()=>{
    const bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim() || '#ffffff';
    const fg = getComputedStyle(document.documentElement).getPropertyValue('--fg').trim() || '#111111';
    const bgRgb = hexToRgb(bg);
    const fgRgb = hexToRgb(fg);
    const L1 = luminance(fgRgb[0],fgRgb[1],fgRgb[2]);
    const L2 = luminance(bgRgb[0],bgRgb[1],bgRgb[2]);
    const r = (Math.max(L1,L2) + 0.05) / (Math.min(L1,L2)+0.05);
    setRatio(r.toFixed(2));
  },[]);
  return <div className="p-2 card"><strong>コントラスト比:</strong> {ratio || '計算中'} (WCAG >=4.5推奨)</div>;
}