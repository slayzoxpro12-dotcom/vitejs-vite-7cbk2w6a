import { useState, useEffect } from "react";
 
const ADMIN_EMAIL = "slayzoxpro12@gmail.com";
 
interface Visit {
  ip: string;
  time: string;
  id: number;
  accepted: boolean;
}
 
function formatTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("fr-FR") + " " + d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
}
 
async function getIP(): Promise<string> {
  const apis = [
    async () => { const r = await fetch("https://api.ipify.org?format=json"); const d = await r.json(); return d.ip; },
    async () => { const r = await fetch("https://api64.ipify.org?format=json"); const d = await r.json(); return d.ip; },
    async () => { const r = await fetch("https://api.my-ip.io/ip.json"); const d = await r.json(); return d.ip; },
    async () => { const r = await fetch("https://ipapi.co/json/"); const d = await r.json(); return d.ip; },
  ];
  for (const api of apis) {
    try {
      const ip = await api();
      if (ip && ip !== "Inconnu") return ip;
    } catch { continue; }
  }
  return "Inconnu";
}
 
function saveVisit(ip: string, accepted: boolean) {
  const existing = localStorage.getItem("fah_visits");
  const visits: Visit[] = existing ? JSON.parse(existing) : [];
  visits.unshift({ ip, time: new Date().toISOString(), id: Date.now(), accepted });
  if (visits.length > 500) visits.splice(500);
  localStorage.setItem("fah_visits", JSON.stringify(visits));
}
 
function getVisits(): Visit[] {
  const existing = localStorage.getItem("fah_visits");
  return existing ? JSON.parse(existing) : [];
}
 
type Page = "consent" | "refused" | "accepted" | "login" | "dashboard";
 
export default function App() {
  const [page, setPage] = useState<Page>("consent");
  const [ip, setIp] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [error, setError] = useState<boolean>(false);
  const [visits, setVisits] = useState<Visit[]>([]);
 
  useEffect(() => {
    getIP().then(setIp);
  }, []);
 
  function handleAccept() {
    saveVisit(ip, true);
    setPage("accepted");
  }
 
  function handleRefuse() {
    saveVisit(ip, false);
    setPage("refused");
  }
 
  function tryLogin() {
    if (email.trim() === ADMIN_EMAIL) {
      setVisits(getVisits());
      setPage("dashboard");
      setError(false);
    } else {
      setError(true);
    }
  }
 
  function clearVisits() {
    if (window.confirm("Vider tout l'historique ?")) {
      localStorage.setItem("fah_visits", JSON.stringify([]));
      setVisits([]);
    }
  }
 
  const unique = new Set(visits.map((v) => v.ip)).size;
  const accepted = visits.filter((v) => v.accepted).length;
  const refused = visits.filter((v) => !v.accepted).length;
 
  // ── PAGE CONSENTEMENT ──
  if (page === "consent") {
    return (
      <div style={{ background: "#fff", minHeight: "100vh", fontFamily: "Arial, sans-serif", color: "#111", display: "flex", flexDirection: "column" }}>
        {/* Accès admin haut droite */}
        <div style={{ display: "flex", justifyContent: "flex-end", padding: "1rem 1.5rem" }}>
          <button onClick={() => setPage("login")} style={{ background: "none", border: "none", fontSize: 13, color: "#999", cursor: "pointer", fontFamily: "inherit" }}>
            accès admin: ..........................
          </button>
        </div>
 
        {/* Centre */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "2.5rem", padding: "2rem" }}>
          {/* Logo FAH */}
          <div style={{ border: "3px solid #111", borderRadius: 16, padding: "1.5rem 3rem", display: "inline-block" }}>
            <span style={{ fontSize: 72, fontWeight: 900, letterSpacing: 8, color: "#111", fontFamily: "Arial Black, Arial, sans-serif" }}>FAH</span>
          </div>
 
          {/* Question */}
          <p style={{ fontSize: 16, color: "#333", textAlign: "center" }}>
            autorisé vous les info dont l'adresse ip?
          </p>
 
          {/* Boutons */}
          <div style={{ display: "flex", gap: "4rem" }}>
            <button onClick={handleAccept} style={{ background: "none", border: "none", fontSize: 16, color: "#111", cursor: "pointer", fontFamily: "inherit" }}>
              oui
            </button>
            <button onClick={handleRefuse} style={{ background: "none", border: "none", fontSize: 16, color: "#111", cursor: "pointer", fontFamily: "inherit" }}>
              non
            </button>
          </div>
        </div>
      </div>
    );
  }
 
  // ── PAGE ACCEPTÉ ──
  if (page === "accepted") {
    return (
      <div style={{ background: "#fff", minHeight: "100vh", fontFamily: "Arial, sans-serif", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "1.5rem", padding: "2rem" }}>
        <div style={{ border: "3px solid #111", borderRadius: 16, padding: "1rem 2.5rem" }}>
          <span style={{ fontSize: 48, fontWeight: 900, letterSpacing: 6, fontFamily: "Arial Black, Arial, sans-serif" }}>FAH</span>
        </div>
        <p style={{ fontSize: 15, color: "#555" }}>Merci d'avoir accepté. Bienvenue !</p>
        <p style={{ fontSize: 13, color: "#999" }}>IP enregistrée : <strong style={{ color: "#111" }}>{ip}</strong></p>
      </div>
    );
  }
 
  // ── PAGE REFUSÉ ──
  if (page === "refused") {
    return (
      <div style={{ background: "#fff", minHeight: "100vh", fontFamily: "Arial, sans-serif", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "1.5rem", padding: "2rem" }}>
        <div style={{ border: "3px solid #111", borderRadius: 16, padding: "1rem 2.5rem" }}>
          <span style={{ fontSize: 48, fontWeight: 900, letterSpacing: 6, fontFamily: "Arial Black, Arial, sans-serif" }}>FAH</span>
        </div>
        <p style={{ fontSize: 15, color: "#555" }}>Vous avez refusé. Accès limité.</p>
        <p style={{ fontSize: 13, color: "#999" }}>IP enregistrée : <strong style={{ color: "#111" }}>{ip}</strong></p>
      </div>
    );
  }
 
  // ── PAGE LOGIN ──
  if (page === "login") {
    return (
      <div style={{ background: "#fff", minHeight: "100vh", fontFamily: "Arial, sans-serif", display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem" }}>
        <div style={{ maxWidth: 340, width: "100%", border: "1px solid #ddd", borderRadius: 12, padding: "2rem" }}>
          <p style={{ fontSize: 18, fontWeight: 700, marginBottom: "1.5rem", textAlign: "center" }}>Accès Admin</p>
          <label style={{ fontSize: 12, color: "#888", display: "block", marginBottom: 6 }}>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && tryLogin()}
            placeholder="votre@email.com"
            style={{ width: "100%", padding: "8px 12px", border: "1px solid #ddd", borderRadius: 8, fontSize: 14, fontFamily: "inherit", outline: "none", marginBottom: 12, boxSizing: "border-box" }}
          />
          {error && <p style={{ color: "red", fontSize: 12, marginBottom: 8, textAlign: "center" }}>Accès refusé</p>}
          <button onClick={tryLogin} style={{ width: "100%", padding: 10, background: "#111", color: "#fff", border: "none", borderRadius: 8, fontSize: 14, fontFamily: "inherit", cursor: "pointer" }}>
            Se connecter
          </button>
          <div style={{ textAlign: "center", marginTop: "1rem" }}>
            <button onClick={() => setPage("consent")} style={{ background: "none", border: "none", color: "#999", fontSize: 12, cursor: "pointer", fontFamily: "inherit" }}>
              ← Retour
            </button>
          </div>
        </div>
      </div>
    );
  }
 
  // ── DASHBOARD ──
  return (
    <div style={{ background: "#f5f5f5", minHeight: "100vh", fontFamily: "Arial, sans-serif", padding: "1.5rem 1rem" }}>
      <div style={{ maxWidth: 800, margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.5rem" }}>
          <div>
            <p style={{ fontSize: 22, fontWeight: 700 }}>Dashboard FAH</p>
            <p style={{ fontSize: 12, color: "#888" }}>{ADMIN_EMAIL}</p>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={clearVisits} style={{ padding: "6px 14px", background: "#fff", border: "1px solid #f00", borderRadius: 8, color: "red", fontSize: 12, fontFamily: "inherit", cursor: "pointer" }}>
              🗑 Vider
            </button>
            <button onClick={() => setPage("consent")} style={{ padding: "6px 14px", background: "#fff", border: "1px solid #ddd", borderRadius: 8, fontSize: 12, fontFamily: "inherit", cursor: "pointer" }}>
              ← Déco
            </button>
          </div>
        </div>
 
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10, marginBottom: "1.5rem" }}>
          {[
            { label: "Total visites", value: visits.length },
            { label: "IPs uniques", value: unique },
            { label: "Ont accepté", value: accepted },
            { label: "Ont refusé", value: refused },
          ].map((s) => (
            <div key={s.label} style={{ background: "#fff", border: "1px solid #e5e5e5", borderRadius: 10, padding: "1rem" }}>
              <p style={{ fontSize: 12, color: "#888", marginBottom: 4 }}>{s.label}</p>
              <p style={{ fontSize: 26, fontWeight: 700 }}>{s.value}</p>
            </div>
          ))}
        </div>
 
        <div style={{ background: "#fff", border: "1px solid #e5e5e5", borderRadius: 10, padding: "1.25rem" }}>
          <p style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>Historique</p>
          {visits.length === 0 ? (
            <p style={{ fontSize: 13, color: "#aaa", textAlign: "center", padding: "2rem 0" }}>Aucune visite</p>
          ) : (
            visits.filter((v) => v.accepted).map((v) => (
              <div key={v.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: "1px solid #f0f0f0" }}>
                <span style={{ fontFamily: "monospace", fontSize: 14, flex: 1 }}>{v.ip}</span>
                <span style={{ fontSize: 11, color: "#aaa" }}>{formatTime(v.time)}</span>
                <span style={{ padding: "2px 10px", borderRadius: 20, fontSize: 11, background: v.accepted ? "#e6f9ee" : "#fdecea", color: v.accepted ? "#1a7f3c" : "#c0392b" }}>
                  {v.accepted ? "Accepté" : "Refusé"}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
 