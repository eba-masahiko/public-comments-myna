export function isLikelySpam(text){
  if(!text) return true;
  if(text.length < 5) return true;
  const suspicious = ['http://','https://','www.','spam','buy now'];
  const lowered = text.toLowerCase();
  for(const s of suspicious) if(lowered.includes(s)) return true;
  return false;
}