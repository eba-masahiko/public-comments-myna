export const locales = {
  ja: {
    title: "パブリックコメント＆投票（試作）",
    submit: "投稿",
    vote: "投票（デモ）"
  },
  en: {
    title: "Public Comments & Voting (prototype)",
    submit: "Submit",
    vote: "Vote (demo)"
  }
};
export function t(lang, key){ return (locales[lang] && locales[lang][key]) || locales['ja'][key] || key; }