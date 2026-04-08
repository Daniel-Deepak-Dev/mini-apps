import { useState, useRef, useEffect } from "react";

const CRYSTAL_BALL_PHASES = [
  "🔮 Gazing into the cosmic void...",
  "✨ Consulting the ancient memes...",
  "🌙 Aligning your chakras with WiFi...",
  "⚡ Downloading your destiny...",
  "🎱 Shaking the magic 8-ball violently...",
  "🌌 Bribing the universe for answers...",
];

const FIELDS = [
  { key: "name", label: "Your Name", placeholder: "e.g. Deepak", type: "text", emoji: "👤", required: true },
  { key: "birthYear", label: "Birth Year", placeholder: "e.g. 1995", type: "number", emoji: "📅", required: true },
  { key: "favThing", label: "Favorite Thing in Life", placeholder: "e.g. Pizza at 2am", type: "text", emoji: "❤️", required: true },
  { key: "hatedThing", label: "Most Hated Thing", placeholder: "e.g. Monday mornings", type: "text", emoji: "🤬", required: true },
  { key: "fear", label: "Biggest Fear", placeholder: "e.g. Lizards", type: "text", emoji: "😱", required: true },
  { key: "height", label: "Height (cm)", placeholder: "e.g. 175", type: "number", emoji: "📏", required: false },
  { key: "weight", label: "Weight (kg)", placeholder: "e.g. 70", type: "number", emoji: "⚖️", required: false },
  { key: "location", label: "Current City", placeholder: "e.g. Chennai", type: "text", emoji: "📍", required: false },
  { key: "job", label: "Job / Occupation", placeholder: "e.g. Software Developer", type: "text", emoji: "💼", required: false },
  { key: "pet", label: "Pet (if any)", placeholder: "e.g. Dog named Bruno", type: "text", emoji: "🐾", required: false },
  { key: "secretTalent", label: "Secret Talent", placeholder: "e.g. Can wiggle ears", type: "text", emoji: "🎭", required: false },
  { key: "relationship", label: "Relationship Status", placeholder: "Select...", type: "select", emoji: "💕", required: false,
    options: ["Single & Ready to Mingle","In a Relationship","Married","It's Complicated","Committed to Pizza"] },
  { key: "sleepTime", label: "Usual Bedtime", placeholder: "e.g. 2am (no judgment)", type: "text", emoji: "😴", required: false },
  { key: "guiltyPleasure", label: "Guilty Pleasure", placeholder: "e.g. Reality TV shows", type: "text", emoji: "🤫", required: false },
];

const FORTUNE_CATEGORIES = [
  "🔮 General Life Fortune",
  "💰 Financial Future",
  "❤️ Love & Romance Prediction",
  "💼 Career Prophecy",
  "🍕 Food & Lifestyle Oracle",
  "🎲 Wildcard Chaos Fortune",
];

export default function MysticMojo() {
  const [form, setForm] = useState<Record<string, string>>({});
  const [fortune, setFortune] = useState("");
  const [loading, setLoading] = useState(false);
  const [phase, setPhase] = useState(0);
  const [category, setCategory] = useState(FORTUNE_CATEGORIES[0]);
  const [showForm, setShowForm] = useState(true);
  const [history, setHistory] = useState<Array<{ text: string; category: string; time: string }>>([]);
  const [stars, setStars] = useState<Array<{ id: number; left: number; top: number; size: number; delay: number; duration: number }>>([]);
  const fortuneRef = useRef<HTMLDivElement>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval>>(null);

  useEffect(() => {
    const s = Array.from({ length: 60 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      top: Math.random() * 100,
      size: Math.random() * 3 + 1,
      delay: Math.random() * 3,
      duration: Math.random() * 2 + 1.5,
    }));
    setStars(s);
  }, []);

  const updateField = (key: string, val: string) => setForm(p => ({ ...p, [key]: val }));

  const canSubmit = FIELDS.filter(f => f.required).every(f => form[f.key]?.toString().trim());

  const getFortune = async () => {
    setLoading(true);
    setFortune("");
    setPhase(0);

    intervalRef.current = setInterval(() => {
      setPhase(p => (p + 1) % CRYSTAL_BALL_PHASES.length);
    }, 2000);

    const profileLines = FIELDS
      .filter(f => form[f.key]?.toString().trim())
      .map(f => `${f.label}: ${form[f.key]}`);

    const age = form.birthYear ? new Date().getFullYear() - parseInt(form.birthYear) : "unknown";
    profileLines.push(`Approximate Age: ${age}`);

    const prompt = `You are "Mystic Mojo" — the world's funniest, most sarcastic, slightly unhinged fortune teller. You roast people lovingly while predicting their future.

Given this person's profile:
${profileLines.join("\n")}

Fortune category requested: ${category}

Generate a HILARIOUS, personalized fortune that:
1. Opens with a dramatic mystical greeting using their name
2. Roasts them gently based on their personal details (fears, hated things, guilty pleasures, etc.)
3. Makes absurd but specific predictions about their future tied to their actual info
4. Includes at least one ridiculous "lucky" item (lucky number, lucky vegetable, lucky day to avoid, etc.)
5. Ends with a dramatic mystical sign-off

Be creative, absurd, witty and culturally aware. Reference their city, job, pets, etc. in funny ways. Keep it under 200 words. Use some emojis but don't overdo it. The humor should be playful roasting — never mean-spirited.`;

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{ role: "user", content: prompt }],
        }),
      });

      const data = await response.json();
      const text = data.content?.map((b: { text?: string }) => b.text || "").join("\n") || "The spirits are confused. Try again!";
      
      clearInterval(intervalRef.current);
      setFortune(text);
      setHistory(prev => [{ text, category, time: new Date().toLocaleTimeString() }, ...prev.slice(0, 9)]);
      setShowForm(false);
      setLoading(false);

      setTimeout(() => fortuneRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 100);
    } catch (err) {
      clearInterval(intervalRef.current);
      setFortune("🔮 The cosmic WiFi dropped! The spirits say: 'Try again, mortal.' (API error)");
      setLoading(false);
    }
  };

  const reset = () => {
    setFortune("");
    setShowForm(true);
  };

  const newFortune = () => {
    setFortune("");
    setShowForm(false);
    getFortune();
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #0a0015 0%, #1a0030 30%, #0d001a 60%, #05000d 100%)",
      color: "#e8d5f5",
      fontFamily: "'Georgia', serif",
      position: "relative",
      overflow: "hidden",
    }}>
      {/* Stars */}
      {stars.map(s => (
        <div key={s.id} style={{
          position: "fixed", left: `${s.left}%`, top: `${s.top}%`,
          width: s.size, height: s.size, borderRadius: "50%",
          background: "#fff", opacity: 0.6,
          animation: `twinkle ${s.duration}s ${s.delay}s infinite alternate`,
          pointerEvents: "none",
        }} />
      ))}

      <style>{`
        @keyframes twinkle { from { opacity: 0.2; transform: scale(0.8); } to { opacity: 1; transform: scale(1.2); } }
        @keyframes float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-12px); } }
        @keyframes glow { 0%,100% { box-shadow: 0 0 20px rgba(168,85,247,0.4); } 50% { box-shadow: 0 0 40px rgba(168,85,247,0.8), 0 0 60px rgba(139,92,246,0.3); } }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes fadeUp { from { opacity:0; transform: translateY(20px); } to { opacity:1; transform: translateY(0); } }
        input, select { transition: border-color 0.3s, box-shadow 0.3s; }
        input:focus, select:focus { border-color: #a855f7 !important; box-shadow: 0 0 12px rgba(168,85,247,0.4) !important; outline: none; }
        .fortune-card { animation: fadeUp 0.6s ease-out; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-thumb { background: #7c3aed; border-radius: 3px; }
        ::-webkit-scrollbar-track { background: transparent; }
      `}</style>

      <div style={{ maxWidth: 600, margin: "0 auto", padding: "20px 16px 40px", position: "relative", zIndex: 1 }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ fontSize: 56, animation: "float 3s ease-in-out infinite", marginBottom: 4 }}>🔮</div>
          <h1 style={{
            fontSize: 32, fontWeight: "bold", margin: 0,
            background: "linear-gradient(90deg, #c084fc, #e879f9, #f0abfc, #c084fc)",
            backgroundSize: "200%",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            animation: "shimmer 3s linear infinite",
          }}>Mystic Mojo</h1>
          <p style={{ color: "#a78bba", margin: "4px 0 0", fontSize: 14, fontStyle: "italic" }}>
            "Accurate 12% of the time, funny 100% of the time"
          </p>
          <style>{`@keyframes shimmer { 0% { background-position: 200% center; } 100% { background-position: -200% center; } }`}</style>
        </div>

        {/* Category Selector */}
        <div style={{ marginBottom: 20 }}>
          <label style={{ fontSize: 13, color: "#c4a6e0", display: "block", marginBottom: 6 }}>🎯 Fortune Category</label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {FORTUNE_CATEGORIES.map(c => (
              <button key={c} onClick={() => setCategory(c)} style={{
                padding: "6px 12px", borderRadius: 20, border: "1px solid",
                borderColor: category === c ? "#a855f7" : "#3b1d5e",
                background: category === c ? "rgba(168,85,247,0.25)" : "rgba(30,10,50,0.5)",
                color: category === c ? "#e0c4f7" : "#8b6aad",
                fontSize: 12, cursor: "pointer", transition: "all 0.2s",
              }}>{c}</button>
            ))}
          </div>
        </div>

        {/* Form */}
        {showForm && (
          <div style={{
            background: "rgba(20,5,40,0.7)", borderRadius: 16,
            border: "1px solid rgba(168,85,247,0.2)", padding: 20, marginBottom: 20,
            backdropFilter: "blur(10px)",
          }}>
            <h2 style={{ fontSize: 18, margin: "0 0 16px", color: "#d4b5f0" }}>
              ✍️ Tell me about yourself, mortal...
            </h2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {FIELDS.map(f => (
                <div key={f.key} style={{ gridColumn: ["favThing","hatedThing","fear","guiltyPleasure"].includes(f.key) ? "1/-1" : undefined }}>
                  <label style={{ fontSize: 12, color: "#a78bba", display: "block", marginBottom: 3 }}>
                    {f.emoji} {f.label} {f.required && <span style={{ color: "#f472b6" }}>*</span>}
                  </label>
                  {f.type === "select" ? (
                    <select
                      value={form[f.key] || ""}
                      onChange={e => updateField(f.key, e.target.value)}
                      style={{
                        width: "100%", padding: "8px 10px", borderRadius: 8,
                        border: "1px solid #3b1d5e", background: "rgba(15,3,30,0.8)",
                        color: "#e0d0f0", fontSize: 14, boxSizing: "border-box",
                      }}
                    >
                      <option value="">{f.placeholder}</option>
                      {f.options?.map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                  ) : (
                    <input
                      type={f.type} placeholder={f.placeholder}
                      value={form[f.key] || ""}
                      onChange={e => updateField(f.key, e.target.value)}
                      style={{
                        width: "100%", padding: "8px 10px", borderRadius: 8,
                        border: "1px solid #3b1d5e", background: "rgba(15,3,30,0.8)",
                        color: "#e0d0f0", fontSize: 14, boxSizing: "border-box",
                      }}
                    />
                  )}
                </div>
              ))}
            </div>

            <button
              onClick={getFortune}
              disabled={!canSubmit || loading}
              style={{
                width: "100%", marginTop: 20, padding: "14px 0", borderRadius: 12,
                border: "none", fontSize: 17, fontWeight: "bold", cursor: canSubmit && !loading ? "pointer" : "not-allowed",
                background: canSubmit ? "linear-gradient(135deg, #7c3aed, #a855f7, #c084fc)" : "#2d1650",
                color: canSubmit ? "#fff" : "#6b5080",
                transition: "all 0.3s", animation: canSubmit ? "glow 2s infinite" : "none",
                letterSpacing: 1,
              }}
            >
              {loading ? "🌀 Channeling the cosmos..." : "🔮 Reveal My Fortune!"}
            </button>
            {!canSubmit && <p style={{ fontSize: 11, color: "#7c5a9e", textAlign: "center", margin: "6px 0 0" }}>Fill in the required fields (*) to unlock your destiny</p>}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div style={{
            textAlign: "center", padding: 40,
            background: "rgba(20,5,40,0.7)", borderRadius: 16,
            border: "1px solid rgba(168,85,247,0.3)",
          }}>
            <div style={{ fontSize: 64, animation: "float 1.5s ease-in-out infinite", marginBottom: 16 }}>🔮</div>
            <div style={{
              width: 40, height: 40, margin: "0 auto 16px",
              border: "3px solid #3b1d5e", borderTop: "3px solid #a855f7",
              borderRadius: "50%", animation: "spin 1s linear infinite",
            }} />
            <p style={{ fontSize: 16, color: "#c084fc", fontStyle: "italic" }}>
              {CRYSTAL_BALL_PHASES[phase]}
            </p>
          </div>
        )}

        {/* Fortune Display */}
        {fortune && !loading && (
          <div ref={fortuneRef} className="fortune-card" style={{
            background: "linear-gradient(135deg, rgba(30,10,55,0.9), rgba(50,15,80,0.7))",
            borderRadius: 16, padding: 24,
            border: "1px solid rgba(168,85,247,0.4)",
            boxShadow: "0 0 30px rgba(168,85,247,0.2), inset 0 0 30px rgba(168,85,247,0.05)",
            marginBottom: 16,
          }}>
            <div style={{ fontSize: 13, color: "#a78bba", marginBottom: 8 }}>{category}</div>
            <div style={{
              fontSize: 15, lineHeight: 1.7, color: "#ead5ff",
              whiteSpace: "pre-wrap",
            }}>
              {fortune}
            </div>

            <div style={{ display: "flex", gap: 8, marginTop: 20, flexWrap: "wrap" }}>
              <button onClick={newFortune} style={{
                flex: 1, padding: "10px 0", borderRadius: 10, border: "1px solid #7c3aed",
                background: "rgba(124,58,237,0.2)", color: "#c084fc",
                fontSize: 14, cursor: "pointer",
              }}>🎲 Another Fortune!</button>
              <button onClick={reset} style={{
                flex: 1, padding: "10px 0", borderRadius: 10, border: "1px solid #3b1d5e",
                background: "rgba(30,10,50,0.5)", color: "#a78bba",
                fontSize: 14, cursor: "pointer",
              }}>✏️ Edit My Info</button>
            </div>
          </div>
        )}

        {/* History */}
        {history.length > 0 && !loading && (
          <div style={{
            background: "rgba(15,3,30,0.6)", borderRadius: 14,
            border: "1px solid rgba(60,20,100,0.4)", padding: 16,
          }}>
            <h3 style={{ fontSize: 14, color: "#a78bba", margin: "0 0 12px" }}>📜 Fortune Scroll ({history.length})</h3>
            {history.map((h, i) => (
              <details key={i} style={{ marginBottom: 8 }}>
                <summary style={{
                  fontSize: 12, color: "#8b6aad", cursor: "pointer", padding: "6px 0",
                  borderBottom: "1px solid rgba(60,20,100,0.3)",
                }}>
                  {h.category} — {h.time}
                </summary>
                <p style={{ fontSize: 13, color: "#c4a6e0", lineHeight: 1.6, margin: "8px 0", whiteSpace: "pre-wrap" }}>
                  {h.text}
                </p>
              </details>
            ))}
          </div>
        )}

        {/* Footer */}
        <p style={{ textAlign: "center", fontSize: 11, color: "#4a2d6e", marginTop: 24, fontStyle: "italic" }}>
          ⚠️ Fortunes are AI-generated comedy, not actual predictions. Mystic Mojo takes no responsibility for existential crises.
        </p>
      </div>
    </div>
  );
}
