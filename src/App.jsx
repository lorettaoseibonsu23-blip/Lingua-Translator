import { useState, useCallback } from "react";

const LANGUAGES = [
  { code: "en", name: "English", flag: "🇬🇧" },
  { code: "ak", name: "Twi", flag: "🇬🇭" },
  { code: "ee", name: "Ewe", flag: "🇬🇭" },
  { code: "ha", name: "Hausa", flag: "🇬🇭" },
  { code: "es", name: "Spanish", flag: "🇪🇸" },
  { code: "fr", name: "French", flag: "🇫🇷" },
  { code: "de", name: "German", flag: "🇩🇪" },
  { code: "it", name: "Italian", flag: "🇮🇹" },
  { code: "pt", name: "Portuguese", flag: "🇵🇹" },
  { code: "zh", name: "Chinese", flag: "🇨🇳" },
  { code: "ja", name: "Japanese", flag: "🇯🇵" },
  { code: "ko", name: "Korean", flag: "🇰🇷" },
  { code: "ar", name: "Arabic", flag: "🇸🇦" },
  { code: "hi", name: "Hindi", flag: "🇮🇳" },
  { code: "ru", name: "Russian", flag: "🇷🇺" },
];

export default function TranslatorApp() {
  const [sourceLang, setSourceLang] = useState("en");
  const [targetLang, setTargetLang] = useState("es");
  const [inputText, setInputText] = useState("");
  const [outputText, setOutputText] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [charCount, setCharCount] = useState(0);
  const [history, setHistory] = useState([]);

  const MAX_CHARS = 500;

  const handleInputChange = (e) => {
    const val = e.target.value;
    if (val.length <= MAX_CHARS) {
      setInputText(val);
      setCharCount(val.length);
    }
  };

  const swapLanguages = () => {
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    setInputText(outputText);
    setOutputText(inputText);
    setCharCount(outputText.length);
  };

  const speakText = (text, lang) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    window.speechSynthesis.speak(utterance);
  };

  const translate = useCallback(async () => {
    if (!inputText.trim()) return;
    setLoading(true);
    setOutputText("");

    const srcName = LANGUAGES.find((l) => l.code === sourceLang)?.name;
    const tgtName = LANGUAGES.find((l) => l.code === targetLang)?.name;

    const url = "https://api.mymemory.translated.net/get?q=" + encodeURIComponent(inputText) + "&langpair=" + sourceLang + "|" + targetLang;

    try {
      const response = await fetch(url);
      const data = await response.json();
      const result = data.responseData?.translatedText || "";
      setOutputText(result);
      setHistory((prev) => [{ input: inputText, output: result, from: srcName, to: tgtName }, ...prev.slice(0, 4)]);
    } catch (err) {
      setOutputText("Translation failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [inputText, sourceLang, targetLang]);

  const copyOutput = () => {
    if (!outputText) return;
    navigator.clipboard.writeText(outputText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const clearAll = () => {
    setInputText("");
    setOutputText("");
    setCharCount(0);
  };

  const charColor = charCount > 450 ? "#ff4444" : charCount > 400 ? "#e8903a" : "rgba(240,237,230,0.25)";

  return (
    <div style={styles.root}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=DM+Sans:wght@300;400;500;600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0d0d0d; }
        .lang-select { appearance: none; background: #1a1a1a; border: 1px solid rgba(255,255,255,0.12); border-radius: 10px; color: #f0ede6; font-size: 14px; padding: 10px 14px; cursor: pointer; }
        .lang-select option { background: #1a1a1a; color: #f0ede6; }
        .lang-select:focus { outline: none; border-color: #f0c060; }
        .text-area { width: 100%; background: transparent; border: none; color: #f0ede6; font-size: 16px; line-height: 1.7; resize: none; flex: 1; min-height: 140px; }
        .text-area::placeholder { color: rgba(240,237,230,0.25); }
        .text-area:focus { outline: none; }
        .translate-btn { background: linear-gradient(135deg, #f0c060, #e8903a); border: none; border-radius: 12px; color: #1a1200; cursor: pointer; font-size: 15px; font-weight: 600; padding: 14px 36px; }
        .translate-btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .icon-btn { background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; color: rgba(240,237,230,0.5); cursor: pointer; font-size: 12px; padding: 6px 12px; margin-left: 6px; }
        .icon-btn:hover { color: #f0ede6; }
        .swap-btn { background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.12); border-radius: 50%; color: #f0c060; cursor: pointer; font-size: 18px; height: 44px; width: 44px; display: flex; align-items: center; justify-content: center; }
        .panel { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 18px; padding: 20px; display: flex; flex-direction: column; gap: 12px; flex: 1; }
        .history-item { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); border-radius: 10px; padding: 10px 14px; margin-bottom: 8px; }
      `}</style>

      <div style={styles.container}>
        <div style={styles.header}>
          <div style={styles.logo}>
            <span style={styles.logoIcon}>🌐</span>
            <span style={styles.logoText}>Lingua</span>
          </div>
          <p style={styles.tagline}>Powered by MyMemory API</p>
        </div>

        <div style={styles.langBar}>
          <select className="lang-select" value={sourceLang} onChange={(e) => setSourceLang(e.target.value)}>
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>{l.flag} {l.name}</option>
            ))}
          </select>
          <button className="swap-btn" onClick={swapLanguages}>swap</button>
          <select className="lang-select" value={targetLang} onChange={(e) => setTargetLang(e.target.value)}>
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>{l.flag} {l.name}</option>
            ))}
          </select>
        </div>

        <div style={styles.panels}>
          <div className="panel">
            <div style={styles.panelLabel}>Source text</div>
            <textarea className="text-area" placeholder="Type something to translate..." value={inputText} onChange={handleInputChange} />
            <div style={styles.panelFooter}>
              <span style={{ fontSize: "12px", color: charColor }}>{charCount}/{MAX_CHARS}</span>
              <div>
                <button className="icon-btn" onClick={() => speakText(inputText, sourceLang)} disabled={!inputText}>🔊</button>
                <button className="icon-btn" onClick={clearAll}>Clear</button>
              </div>
            </div>
          </div>

          <div className="panel" style={{ borderColor: "rgba(240,192,96,0.1)" }}>
            <div style={styles.panelLabel}>Translation</div>
            <div style={{ color: "#f0ede6", fontSize: "16px", lineHeight: "1.7", minHeight: "140px", flex: 1 }}>
              {loading ? "Translating..." : outputText || <span style={{ color: "rgba(240,237,230,0.2)" }}>Translation will appear here</span>}
            </div>
            <div style={styles.panelFooter}>
              <span />
              <div>
                <button className="icon-btn" onClick={() => speakText(outputText, targetLang)} disabled={!outputText}>🔊</button>
                <button className="icon-btn" onClick={copyOutput} disabled={!outputText}>{copied ? "Copied!" : "Copy"}</button>
              </div>
            </div>
          </div>
        </div>

        <div style={styles.actions}>
          <button className="translate-btn" onClick={translate} disabled={!inputText.trim() || loading}>
            {loading ? "Translating..." : "Translate"}
          </button>
        </div>

        {history.length > 0 && (
          <div>
            <div style={{ color: "rgba(240,237,230,0.35)", fontSize: "11px", fontWeight: "600", textTransform: "uppercase", marginBottom: "10px" }}>Recent Translations</div>
            {history.map((item, i) => (
              <div key={i} className="history-item">
                <div style={{ color: "rgba(240,237,230,0.4)", fontSize: "11px", marginBottom: "4px" }}>{item.from} → {item.to}</div>
                <div style={{ color: "#f0ede6", fontSize: "13px" }}>{item.input} → {item.output}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  root: { minHeight: "100vh", background: "linear-gradient(145deg, #0d0d0d 0%, #141008 50%, #0d0d0d 100%)", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px 16px" },
  container: { width: "100%", maxWidth: "760px", display: "flex", flexDirection: "column", gap: "20px" },
  header: { textAlign: "center" },
  logo: { display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", marginBottom: "6px" },
  logoIcon: { fontSize: "28px" },
  logoText: { fontFamily: "serif", fontSize: "32px", color: "#f0ede6" },
  tagline: { color: "rgba(240,237,230,0.3)", fontSize: "13px", textTransform: "uppercase" },
  langBar: { display: "flex", alignItems: "center", justifyContent: "center", gap: "12px" },
  panels: { display: "flex", gap: "16px", flexWrap: "wrap" },
  panelLabel: { color: "rgba(240,237,230,0.35)", fontSize: "11px", fontWeight: "600", textTransform: "uppercase" },
  panelFooter: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  actions: { display: "flex", justifyContent: "center" },
};