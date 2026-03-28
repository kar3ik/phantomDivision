import { useState, useEffect, useRef, useCallback, memo } from "react";

/* ============================================================
   GLOBAL STYLES
   ============================================================ */
const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;600;700;900&family=Share+Tech+Mono&family=Rajdhani:wght@300;400;500;600;700&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --green: #00ff41;
    --green-dim: rgba(0,255,65,0.15);
    --green-glow: 0 0 20px rgba(0,255,65,0.5), 0 0 40px rgba(0,255,65,0.2);
    --red: #ff1a1a;
    --red-dim: rgba(255,26,26,0.15);
    --red-glow: 0 0 20px rgba(255,26,26,0.5), 0 0 40px rgba(255,26,26,0.2);
    --bg: #050505;
    --bg2: #0a0a0a;
    --bg3: #0f0f0f;
    --border: rgba(0,255,65,0.12);
    --border-red: rgba(255,26,26,0.2);
    --text: rgba(255,255,255,0.9);
    --text-dim: rgba(255,255,255,0.45);
    --text-muted: rgba(255,255,255,0.2);
  }

  html { scroll-behavior: smooth; }
  body {
    background: var(--bg);
    color: var(--text);
    font-family: 'Rajdhani', sans-serif;
    overflow-x: hidden;
    cursor: crosshair;
  }

  ::-webkit-scrollbar { width: 3px; }
  ::-webkit-scrollbar-track { background: var(--bg); }
  ::-webkit-scrollbar-thumb { background: var(--green); box-shadow: var(--green-glow); }

  .font-orb { font-family: 'Orbitron', monospace; }
  .font-mono { font-family: 'Share Tech Mono', monospace; }
  .font-raj { font-family: 'Rajdhani', sans-serif; }

  .neon-green { color: var(--green); text-shadow: 0 0 10px rgba(0,255,65,0.8), 0 0 30px rgba(0,255,65,0.4); }
  .neon-red { color: var(--red); text-shadow: 0 0 10px rgba(255,26,26,0.8), 0 0 30px rgba(255,26,26,0.4); }

  .glitch { position: relative; font-family: 'Orbitron', monospace; font-weight: 900; text-transform: uppercase; letter-spacing: 0.06em; }
  .glitch::before, .glitch::after { content: attr(data-text); position: absolute; top: 0; left: 0; width: 100%; height: 100%; }
  .glitch::before { color: var(--red); animation: glitch-a 5s infinite; clip-path: polygon(0 0, 100% 0, 100% 33%, 0 33%); opacity: 0; }
  .glitch::after { color: var(--green); animation: glitch-b 5s infinite; clip-path: polygon(0 66%, 100% 66%, 100% 100%, 0 100%); opacity: 0; }
  @keyframes glitch-a {
    0%,89%,100%{ opacity:0; transform:translate(0); }
    90%{ opacity:0.9; transform:translate(-3px, 1px); }
    92%{ opacity:0; }
    94%{ opacity:0.7; transform:translate(3px,-1px); clip-path:polygon(0 50%, 100% 50%, 100% 70%, 0 70%); }
    96%{ opacity:0; }
  }
  @keyframes glitch-b {
    0%,86%,100%{ opacity:0; transform:translate(0); }
    87%{ opacity:0.8; transform:translate(4px,-2px); }
    89%{ opacity:0; }
    91%{ opacity:0.6; transform:translate(-4px, 2px); clip-path:polygon(0 20%, 100% 20%, 100% 45%, 0 45%); }
    93%{ opacity:0; }
  }

  .scanlines::after { content: ''; position: fixed; inset: 0; background: repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,0,0,0.04) 3px, rgba(0,0,0,0.04) 4px); pointer-events: none; z-index: 9999; }

  .blink { animation: blink 1s step-end infinite; }
  @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }

  @keyframes fadeUp { from { opacity: 0; transform: translateY(28px); } to { opacity: 1; transform: translateY(0); } }
  .fade-up { animation: fadeUp 0.8s ease forwards; }
  .delay-1 { animation-delay: 0.15s; opacity: 0; }
  .delay-2 { animation-delay: 0.30s; opacity: 0; }
  .delay-3 { animation-delay: 0.50s; opacity: 0; }
  .delay-4 { animation-delay: 0.70s; opacity: 0; }
  .delay-5 { animation-delay: 0.90s; opacity: 0; }

  @keyframes float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
  @keyframes pulse-ring { 0% { transform: scale(1); opacity: 0.6; } 100% { transform: scale(1.8); opacity: 0; } }

  .grid-bg {
    background-image: linear-gradient(rgba(0,255,65,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,65,0.025) 1px, transparent 1px);
    background-size: 50px 50px;
  }

  .noise::before { content: ''; position: absolute; inset: 0; background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E"); background-size: 200px 200px; pointer-events: none; z-index: 0; }

  .nav-link { font-family: 'Share Tech Mono', monospace; font-size: 0.78rem; letter-spacing: 0.15em; text-transform: uppercase; color: var(--text-dim); transition: color 0.25s; position: relative; padding-bottom: 2px; text-decoration: none; cursor: pointer; }
  .nav-link::after { content: ''; position: absolute; left: 0; bottom: 0; width: 0; height: 1px; background: var(--green); box-shadow: var(--green-glow); transition: width 0.3s ease; }
  .nav-link:hover { color: var(--green); }
  .nav-link:hover::after { width: 100%; }
  .nav-link.active { color: var(--green); }
  .nav-link.active::after { width: 100%; }

  .btn-primary { font-family: 'Share Tech Mono', monospace; text-transform: uppercase; letter-spacing: 0.15em; font-size: 0.82rem; background: transparent; border: 1px solid var(--green); color: var(--green); padding: 12px 28px; cursor: pointer; position: relative; overflow: hidden; transition: all 0.3s; clip-path: polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%); }
  .btn-primary::before { content: ''; position: absolute; inset: 0; background: var(--green); transform: translateX(-100%); transition: transform 0.3s ease; }
  .btn-primary:hover { color: #000; box-shadow: var(--green-glow); }
  .btn-primary:hover::before { transform: translateX(0); }
  .btn-primary span { position: relative; z-index: 1; }
  .btn-primary:disabled { opacity: 0.5; pointer-events: none; }

  .btn-red { font-family: 'Share Tech Mono', monospace; text-transform: uppercase; letter-spacing: 0.15em; font-size: 0.82rem; background: var(--red); border: 1px solid var(--red); color: #fff; padding: 12px 28px; cursor: pointer; position: relative; overflow: hidden; transition: all 0.3s; clip-path: polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%); box-shadow: var(--red-glow); }
  .btn-red:hover { box-shadow: 0 0 30px rgba(255,26,26,0.8), 0 0 60px rgba(255,26,26,0.4); }
  .btn-red span { position: relative; z-index: 1; }
  .btn-red:disabled { opacity: 0.5; pointer-events: none; }

  .course-card { background: var(--bg2); border: 1px solid var(--border); transition: all 0.35s ease; position: relative; overflow: hidden; cursor: pointer; }
  .course-card::before { content: ''; position: absolute; inset: 0; background: linear-gradient(135deg, rgba(0,255,65,0.03) 0%, transparent 60%); transition: opacity 0.35s; opacity: 0; }
  .course-card:hover { transform: translateY(-6px); border-color: rgba(0,255,65,0.4); box-shadow: 0 0 30px rgba(0,255,65,0.12), 0 20px 50px rgba(0,0,0,0.7); }
  .course-card:hover::before { opacity: 1; }

  .badge { font-family: 'Share Tech Mono', monospace; font-size: 0.6rem; letter-spacing: 0.2em; text-transform: uppercase; padding: 3px 10px; border: 1px solid; }
  .section-label { font-family: 'Share Tech Mono', monospace; font-size: 0.7rem; letter-spacing: 0.3em; text-transform: uppercase; color: var(--red); text-shadow: 0 0 8px rgba(255,26,26,0.6); }
  .testimonial-card { background: var(--bg2); border: 1px solid var(--border); padding: 28px; position: relative; transition: border-color 0.3s; }
  .testimonial-card:hover { border-color: rgba(0,255,65,0.3); }

  .stat-item { text-align: center; position: relative; }
  .stat-item::after { content: ''; position: absolute; right: 0; top: 20%; width: 1px; height: 60%; background: linear-gradient(to bottom, transparent, rgba(0,255,65,0.3), transparent); }
  .stat-item:last-child::after { display: none; }

  .hr-neon { border: none; height: 1px; background: linear-gradient(90deg, transparent, rgba(0,255,65,0.3), rgba(255,26,26,0.3), transparent); }

  .corner-tl::before, .corner-br::after { content: ''; position: absolute; width: 14px; height: 14px; }
  .corner-tl::before { top: -1px; left: -1px; border-top: 2px solid var(--green); border-left: 2px solid var(--green); box-shadow: -2px -2px 8px rgba(0,255,65,0.3); }
  .corner-br::after { bottom: -1px; right: -1px; border-bottom: 2px solid var(--red); border-right: 2px solid var(--red); box-shadow: 2px 2px 8px rgba(255,26,26,0.3); }

  .tag { font-family: 'Share Tech Mono', monospace; font-size: 0.62rem; letter-spacing: 0.1em; padding: 3px 9px; background: rgba(0,255,65,0.06); border: 1px solid rgba(0,255,65,0.2); color: rgba(0,255,65,0.7); text-transform: uppercase; }

  .back-to-top { position: fixed; bottom: 30px; right: 30px; width: 50px; height: 50px; background: rgba(5,5,5,0.8); border: 1px solid var(--green); color: var(--green); display: flex; align-items: center; justify-content: center; cursor: pointer; z-index: 1000; transition: all 0.3s; backdrop-filter: blur(5px); box-shadow: var(--green-glow); }
  .back-to-top:hover { background: var(--green); color: #000; }

  .mobile-menu-overlay { position: fixed; top: 64px; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.7); backdrop-filter: blur(5px); z-index: 498; }

  /* ── Flow Modal ── */
  @keyframes modalIn { from { opacity:0; transform: scale(0.94) translateY(20px); } to { opacity:1; transform: scale(1) translateY(0); } }
  .flow-modal { animation: modalIn 0.35s cubic-bezier(0.16,1,0.3,1) forwards; }

  /* ── Flow node ── */
  .flow-node { transition: all 0.2s ease; cursor: default; }
  .flow-node:hover { transform: translateX(4px); }

  @keyframes arrowPulse { 0%,100%{opacity:0.4} 50%{opacity:1} }

  @media (max-width: 768px) {
    .desktop-nav { display: none !important; }
    .stat-item::after { display: none; }
    .stat-item { border-bottom: 1px solid rgba(0,255,65,0.1); padding-bottom: 20px; }
    .stat-item:last-child { border-bottom: none; }
  }
  @media (min-width: 769px) {
    .mobile-menu { display: none !important; }
  }
`;

/* ============================================================
   PENTEST FLOW DATA
   ============================================================ */
const FLOW_PHASES = [
  { num: "01", label: "Recon", sub: "OSINT · target scoping · passive intel", color: "#888780", fill: "rgba(136,135,128,0.12)", border: "rgba(136,135,128,0.4)" },
  { num: "02", label: "Port Scan (Nmap)", sub: "nmap -sC -sV -p- · UDP scan", color: "#1D9E75", fill: "rgba(29,158,117,0.1)", border: "rgba(29,158,117,0.45)" },
  { num: "03", label: "Service Enumeration", sub: "gobuster · ffuf · smbclient · snmpwalk", color: "#1D9E75", fill: "rgba(29,158,117,0.1)", border: "rgba(29,158,117,0.45)" },
  { num: "04", label: "Find Vulnerability", sub: "SQLi · SSTI · LFI · searchsploit · CVE", color: "#BA7517", fill: "rgba(186,117,23,0.1)", border: "rgba(186,117,23,0.45)" },
  { num: "05", label: "Exploit", sub: "payload delivery · service abuse", color: "#D85A30", fill: "rgba(216,90,48,0.1)", border: "rgba(216,90,48,0.45)" },
  { num: "06", label: "Initial Shell", sub: "www-data · low-priv service user", color: "#D85A30", fill: "rgba(216,90,48,0.1)", border: "rgba(216,90,48,0.45)" },
  { num: "07", label: "Internal Enumeration", sub: "/etc/passwd · processes · network · LinPEAS", color: "#7F77DD", fill: "rgba(127,119,221,0.1)", border: "rgba(127,119,221,0.45)" },
  { num: "08", label: "Find Credentials", sub: ".env · config files · hashes · memory", color: "#7F77DD", fill: "rgba(127,119,221,0.1)", border: "rgba(127,119,221,0.45)" },
  { num: "09", label: "User Access", sub: "ssh user@target → user.txt", color: "#378ADD", fill: "rgba(55,138,221,0.1)", border: "rgba(55,138,221,0.45)" },
  { num: "10", label: "Privilege Escalation", sub: "sudo · SUID · cron · capabilities · kernel", color: "#378ADD", fill: "rgba(55,138,221,0.1)", border: "rgba(55,138,221,0.45)" },
  { num: "11", label: "ROOT", sub: "whoami → root   //   cat /root/root.txt", color: "#ff1a1a", fill: "rgba(255,26,26,0.12)", border: "rgba(255,26,26,0.6)", isRoot: true },
];

/* ============================================================
   PENTEST FLOW MODAL
   ============================================================ */
function PentestFlowModal({ onClose }) {
  const printRef = useRef(null);

  const handlePrint = useCallback(() => {
    const content = printRef.current;
    if (!content) return;
    const win = window.open("", "_blank");
    win.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>PhantomDivision — Pentest Attack Flow</title>
        <meta charset="UTF-8"/>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Share+Tech+Mono&family=Rajdhani:wght@400;500;600;700&display=swap');
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body { background: #050505; color: #fff; font-family: 'Rajdhani', sans-serif; padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .page { max-width: 720px; margin: 0 auto; padding: 40px 32px; }
          .watermark { position: fixed; top: 50%; left: 50%; transform: translate(-50%,-50%) rotate(-30deg); font-family: 'Orbitron', monospace; font-size: 72px; font-weight: 900; color: rgba(0,255,65,0.04); letter-spacing: 0.1em; pointer-events: none; z-index: 0; white-space: nowrap; }
          .header { text-align: center; margin-bottom: 36px; padding-bottom: 24px; border-bottom: 1px solid rgba(0,255,65,0.2); }
          .brand { font-family: 'Orbitron', monospace; font-size: 11px; letter-spacing: 0.4em; color: rgba(0,255,65,0.5); text-transform: uppercase; margin-bottom: 10px; }
          .title { font-family: 'Orbitron', monospace; font-size: 26px; font-weight: 900; color: #fff; letter-spacing: 0.06em; text-transform: uppercase; }
          .title span { color: #ff1a1a; text-shadow: 0 0 12px rgba(255,26,26,0.5); }
          .subtitle { font-family: 'Share Tech Mono', monospace; font-size: 10px; color: rgba(255,255,255,0.35); letter-spacing: 0.25em; margin-top: 8px; }
          .flow { display: flex; flex-direction: column; align-items: center; gap: 0; position: relative; z-index: 1; }
          .node { width: 100%; max-width: 580px; display: flex; align-items: center; gap: 16px; padding: 14px 20px; border: 1px solid; margin: 0; }
          .node-num { font-family: 'Share Tech Mono', monospace; font-size: 10px; letter-spacing: 0.15em; opacity: 0.5; min-width: 28px; }
          .node-content { flex: 1; }
          .node-label { font-family: 'Orbitron', monospace; font-size: 12px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; }
          .node-sub { font-family: 'Share Tech Mono', monospace; font-size: 9px; letter-spacing: 0.1em; opacity: 0.55; margin-top: 3px; }
          .arrow { font-size: 18px; opacity: 0.4; padding: 2px 0; }
          .root-node { border-width: 2px !important; }
          .footer { text-align: center; margin-top: 32px; padding-top: 20px; border-top: 1px solid rgba(0,255,65,0.1); }
          .footer-brand { font-family: 'Orbitron', monospace; font-size: 10px; font-weight: 900; letter-spacing: 0.12em; color: rgba(255,255,255,0.3); }
          .footer-brand span { color: rgba(255,26,26,0.6); }
          .footer-note { font-family: 'Share Tech Mono', monospace; font-size: 8px; color: rgba(255,255,255,0.15); letter-spacing: 0.2em; margin-top: 6px; }
          .legend { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin: 28px auto; max-width: 580px; }
          .legend-item { display: flex; align-items: center; gap: 8px; }
          .legend-dot { width: 8px; height: 8px; border-radius: 0; flex-shrink: 0; }
          .legend-text { font-family: 'Share Tech Mono', monospace; font-size: 8px; letter-spacing: 0.1em; color: rgba(255,255,255,0.4); }
          @media print {
            body { background: #050505 !important; }
            .page { padding: 20px; }
            .watermark { position: fixed; }
          }
        </style>
      </head>
      <body>
        <div class="watermark">PHANTOMDIVISION</div>
        <div class="page">
          <div class="header">
            <div class="brand">◈ PHANTOMDIVISION ACADEMY ◈</div>
            <div class="title">PENTEST <span>ATTACK FLOW</span></div>
            <div class="subtitle">// END-TO-END PENETRATION TESTING METHODOLOGY · ${new Date().getFullYear()}</div>
          </div>
          <div class="flow">
            ${FLOW_PHASES.map((p, i) => `
              <div class="node ${p.isRoot ? 'root-node' : ''}" style="background:${p.fill};border-color:${p.border};">
                <span class="node-num">${p.num}</span>
                <div class="node-content">
                  <div class="node-label" style="color:${p.color}">${p.label}</div>
                  <div class="node-sub">${p.sub}</div>
                </div>
              </div>
              ${i < FLOW_PHASES.length - 1 ? `<div class="arrow" style="color:${p.color}">↓</div>` : ''}
            `).join('')}
          </div>
          <div class="legend">
            <div class="legend-item"><div class="legend-dot" style="background:#888780"></div><span class="legend-text">RECON</span></div>
            <div class="legend-item"><div class="legend-dot" style="background:#1D9E75"></div><span class="legend-text">ENUMERATION</span></div>
            <div class="legend-item"><div class="legend-dot" style="background:#BA7517"></div><span class="legend-text">VULNERABILITY</span></div>
            <div class="legend-item"><div class="legend-dot" style="background:#D85A30"></div><span class="legend-text">EXPLOITATION</span></div>
            <div class="legend-item"><div class="legend-dot" style="background:#7F77DD"></div><span class="legend-text">POST-EXPLOIT</span></div>
            <div class="legend-item"><div class="legend-dot" style="background:#ff1a1a"></div><span class="legend-text">ROOT ACCESS</span></div>
          </div>
          <div class="footer">
            <div class="footer-brand">PHANTOM<span>DIVISION</span> ACADEMY</div>
            <div class="footer-note">© ${new Date().getFullYear()} PHANTOMDIVISION · ALL RIGHTS RESERVED · FOR AUTHORIZED USE ONLY</div>
          </div>
        </div>
        <script>window.onload = () => { window.print(); window.onafterprint = () => window.close(); }</script>
      </body>
      </html>
    `);
    win.document.close();
  }, []);

  useEffect(() => {
    const handleEsc = (e) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", handleEsc);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleEsc);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div
      style={{
        position: "fixed", inset: 0, zIndex: 2000,
        background: "rgba(0,0,0,0.92)",
        backdropFilter: "blur(12px)",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: "20px",
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="flow-modal"
        style={{
          background: "#080808",
          border: "1px solid rgba(0,255,65,0.2)",
          boxShadow: "0 0 80px rgba(0,255,65,0.08), 0 0 160px rgba(255,26,26,0.04)",
          width: "100%", maxWidth: "660px",
          maxHeight: "90vh",
          overflowY: "auto",
          position: "relative",
        }}
      >
        {/* Top accent bar */}
        <div style={{ height: "3px", background: "linear-gradient(90deg, #00ff41, #ff1a1a, #00ff41)", boxShadow: "0 0 12px rgba(0,255,65,0.4)" }} />

        {/* Corner accents */}
        <div style={{ position: "absolute", top: "3px", left: 0, width: "20px", height: "20px", borderLeft: "2px solid #00ff41", borderBottom: "2px solid #00ff41", opacity: 0.7 }} />
        <div style={{ position: "absolute", top: "3px", right: 0, width: "20px", height: "20px", borderRight: "2px solid #ff1a1a", borderBottom: "2px solid #ff1a1a", opacity: 0.7 }} />

        <div ref={printRef} style={{ padding: "32px 32px 28px" }}>
          {/* Header */}
          <div style={{ textAlign: "center", marginBottom: "28px" }}>
            <div className="font-mono" style={{ fontSize: "0.6rem", letterSpacing: "0.4em", color: "rgba(0,255,65,0.4)", marginBottom: "10px" }}>
              ◈ PHANTOMDIVISION ACADEMY ◈
            </div>
            <div className="font-orb" style={{ fontSize: "1.5rem", fontWeight: 900, letterSpacing: "0.06em", color: "#fff", textTransform: "uppercase" }}>
              PENTEST <span style={{ color: "#ff1a1a", textShadow: "0 0 12px rgba(255,26,26,0.5)" }}>ATTACK FLOW</span>
            </div>
            <div className="font-mono" style={{ fontSize: "0.6rem", color: "rgba(255,255,255,0.25)", letterSpacing: "0.2em", marginTop: "6px" }}>
              // END-TO-END PENETRATION TESTING METHODOLOGY
            </div>
            <div style={{ width: "80px", height: "1px", background: "linear-gradient(90deg, transparent, rgba(0,255,65,0.4), transparent)", margin: "14px auto 0" }} />
          </div>

          {/* Flow */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0 }}>
            {FLOW_PHASES.map((phase, i) => (
              <div key={phase.num} style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
                {/* Node */}
                <div
                  className="flow-node"
                  style={{
                    width: "100%",
                    display: "flex", alignItems: "center", gap: "16px",
                    padding: "14px 20px",
                    background: phase.fill,
                    border: `1px solid ${phase.border}`,
                    boxShadow: phase.isRoot ? `0 0 20px rgba(255,26,26,0.15)` : "none",
                  }}
                >
                  {/* Phase number */}
                  <div style={{ minWidth: "32px" }}>
                    <div className="font-mono" style={{ fontSize: "0.58rem", letterSpacing: "0.15em", color: "rgba(255,255,255,0.25)" }}>
                      {phase.num}
                    </div>
                  </div>

                  {/* Content */}
                  <div style={{ flex: 1 }}>
                    <div className="font-orb" style={{
                      fontSize: phase.isRoot ? "1.05rem" : "0.85rem",
                      fontWeight: 700,
                      letterSpacing: "0.06em",
                      color: phase.color,
                      textTransform: "uppercase",
                      textShadow: phase.isRoot ? `0 0 15px rgba(255,26,26,0.5)` : "none",
                    }}>
                      {phase.isRoot && <span style={{ marginRight: "8px" }}>◉</span>}
                      {phase.label}
                    </div>
                    <div className="font-mono" style={{ fontSize: "0.6rem", letterSpacing: "0.1em", color: "rgba(255,255,255,0.35)", marginTop: "3px" }}>
                      {phase.sub}
                    </div>
                  </div>

                  {/* Phase indicator right */}
                  <div style={{
                    width: "6px", height: "6px",
                    background: phase.color,
                    boxShadow: `0 0 6px ${phase.color}`,
                    opacity: 0.7,
                  }} />
                </div>

                {/* Arrow between nodes */}
                {i < FLOW_PHASES.length - 1 && (
                  <div style={{
                    fontSize: "1.2rem",
                    color: phase.color,
                    opacity: 0.5,
                    animation: "arrowPulse 2s ease-in-out infinite",
                    animationDelay: `${i * 0.1}s`,
                    lineHeight: 1,
                    padding: "3px 0",
                  }}>
                    ↓
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Legend */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "8px", marginTop: "24px", padding: "16px", border: "1px solid rgba(255,255,255,0.04)", background: "rgba(0,0,0,0.3)" }}>
            {[
              { color: "#888780", label: "Recon" },
              { color: "#1D9E75", label: "Enumeration" },
              { color: "#BA7517", label: "Vulnerability" },
              { color: "#D85A30", label: "Exploitation" },
              { color: "#7F77DD", label: "Post-Exploit" },
              { color: "#ff1a1a", label: "Root Access" },
            ].map(l => (
              <div key={l.label} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <div style={{ width: "8px", height: "8px", background: l.color, boxShadow: `0 0 4px ${l.color}`, flexShrink: 0 }} />
                <span className="font-mono" style={{ fontSize: "0.58rem", letterSpacing: "0.12em", color: "rgba(255,255,255,0.35)", textTransform: "uppercase" }}>{l.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer / Actions */}
        <div style={{
          padding: "16px 32px 24px",
          borderTop: "1px solid rgba(255,255,255,0.05)",
          display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", flexWrap: "wrap",
        }}>
          {/* Brand stamp */}
          <div>
            <div className="font-orb" style={{ fontSize: "0.75rem", fontWeight: 900, letterSpacing: "0.1em" }}>
              <span style={{ color: "#fff" }}>PHANTOM</span>
              <span className="neon-red" style={{ fontSize: "0.75rem" }}>DIVISION</span>
            </div>
            <div className="font-mono" style={{ fontSize: "0.5rem", color: "rgba(255,255,255,0.2)", letterSpacing: "0.15em", marginTop: "2px" }}>
              © {new Date().getFullYear()} · ALL RIGHTS RESERVED
            </div>
          </div>

          <div style={{ display: "flex", gap: "10px" }}>
            {/* Download / Print */}
            <button
              onClick={handlePrint}
              className="btn-red"
              style={{ padding: "9px 20px", fontSize: "0.72rem" }}
            >
              <span>⊠ Export PDF</span>
            </button>
            {/* Close */}
            <button
              onClick={onClose}
              className="btn-primary"
              style={{ padding: "9px 20px", fontSize: "0.72rem" }}
            >
              <span>✕ Close</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   PENTEST NOTES SECTION  (new section in the site)
   ============================================================ */
function PentestNotesSection() {
  const [flowOpen, setFlowOpen] = useState(false);

  const NOTE_PHASES = [
    {
      phase: "01 · RECON / ENUMERATION",
      color: "#888780",
      items: [
        { label: "Full port scan", cmd: "nmap -sC -sV -p- <target>" },
        { label: "UDP scan", cmd: "nmap -sU <target>" },
      ],
      tags: ["Open ports", "Services", "Versions"],
    },
    {
      phase: "02 · SERVICE ENUMERATION",
      color: "#1D9E75",
      items: [
        { label: "Dir bruteforce", cmd: "gobuster dir -u http://<target> -w wordlist.txt" },
        { label: "Subdomain enum", cmd: "ffuf -u http://FUZZ.example.com -w subdomains.txt" },
        { label: "SMB enum", cmd: "smbclient -L //<target> && enum4linux <target>" },
        { label: "SNMP walk", cmd: "snmpwalk -c public -v1 <target>" },
      ],
      tags: ["/admin", "/uploads", "/api", "subdomains"],
    },
    {
      phase: "03 · VULNERABILITY DISCOVERY",
      color: "#BA7517",
      items: [
        { label: "SQLi quick test", cmd: "?id=1' OR 1=1--" },
        { label: "Search exploits", cmd: "searchsploit apache 2.4" },
      ],
      tags: ["SQLi", "SSTI", "LFI", "IDOR", "XSS", "File Upload"],
    },
    {
      phase: "04 · INITIAL FOOTHOLD",
      color: "#D85A30",
      items: [
        { label: "Confirm shell", cmd: "whoami && id && hostname" },
      ],
      tags: ["www-data", "apache", "nginx", "node"],
    },
    {
      phase: "05 · POST-EXPLOITATION",
      color: "#7F77DD",
      items: [
        { label: "List users", cmd: "cat /etc/passwd" },
        { label: "Hunt credentials", cmd: "find / -name '*.env' 2>/dev/null" },
        { label: "Crack hashes", cmd: "hashcat -m 1800 hash.txt rockyou.txt" },
      ],
      tags: [".env", "config.php", "settings.py", "backup files"],
    },
    {
      phase: "06 · PRIVILEGE ESCALATION",
      color: "#378ADD",
      items: [
        { label: "Check sudo", cmd: "sudo -l" },
        { label: "SUID binaries", cmd: "find / -perm -4000 2>/dev/null" },
        { label: "Cron jobs", cmd: "cat /etc/crontab" },
        { label: "Capabilities", cmd: "getcap -r / 2>/dev/null" },
        { label: "Run LinPEAS", cmd: "curl -L https://github.com/carlospolop/PEASS-ng/releases/latest/download/linpeas.sh | sh" },
      ],
      tags: ["sudo", "SUID", "cron", "capabilities", "kernel"],
    },
    {
      phase: "07 · ROOT",
      color: "#ff1a1a",
      items: [
        { label: "Confirm root", cmd: "whoami  # root" },
        { label: "Capture flag", cmd: "cat /root/root.txt" },
      ],
      tags: ["root.txt"],
    },
  ];

  return (
    <>
      <section id="pentest" style={{ padding: "120px 40px", position: "relative", zIndex: 1, background: "rgba(0,255,65,0.01)" }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto" }}>

          {/* Header */}
          <div style={{ marginBottom: "48px", display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: "24px" }}>
            <div>
              <div className="section-label" style={{ marginBottom: "12px" }}>▶ FIELD REFERENCE</div>
              <h2 className="font-orb" style={{ fontSize: "clamp(2rem, 4vw, 3.2rem)", fontWeight: 900, color: "#fff", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                Pentest <span className="neon-green">Notes</span>
              </h2>
              <div style={{ width: "60px", height: "3px", marginTop: "16px", background: "linear-gradient(90deg, #00ff41, rgba(0,255,65,0.2))", boxShadow: "0 0 10px rgba(0,255,65,0.5)" }} />
              <p className="font-raj" style={{ color: "rgba(255,255,255,0.4)", marginTop: "16px", fontSize: "1rem", maxWidth: "480px", lineHeight: "1.7" }}>
                Quick-reference cheat sheet for penetration testing engagements. All phases, all commands — field-ready.
              </p>
            </div>

            {/* CTA: View Full Flow */}
            <button
              onClick={() => setFlowOpen(true)}
              className="btn-red"
              style={{ padding: "14px 32px", fontSize: "0.82rem", display: "flex", alignItems: "center", gap: "10px", animation: "float 3s ease-in-out infinite" }}
            >
              <span style={{ fontSize: "1rem" }}>◎</span>
              <span>View Pentest Flow</span>
            </button>
          </div>

          {/* Notes grid */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "20px" }}>
            {NOTE_PHASES.map((phase) => (
              <div
                key={phase.phase}
                style={{
                  background: "#0a0a0a",
                  border: `1px solid ${phase.color}22`,
                  position: "relative",
                  overflow: "hidden",
                  transition: "all 0.3s",
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.borderColor = `${phase.color}55`;
                  e.currentTarget.style.boxShadow = `0 0 24px ${phase.color}12, 0 12px 40px rgba(0,0,0,0.6)`;
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = `${phase.color}22`;
                  e.currentTarget.style.boxShadow = "none";
                }}
              >
                {/* Top stripe */}
                <div style={{ height: "2px", background: `linear-gradient(90deg, ${phase.color}, transparent)`, boxShadow: `0 0 8px ${phase.color}80` }} />

                <div style={{ padding: "20px 22px" }}>
                  {/* Phase label */}
                  <div className="font-mono" style={{ fontSize: "0.62rem", letterSpacing: "0.2em", color: phase.color, marginBottom: "16px", textTransform: "uppercase" }}>
                    {phase.phase}
                  </div>

                  {/* Commands */}
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "16px" }}>
                    {phase.items.map((item, j) => (
                      <div key={j} style={{ background: "rgba(0,0,0,0.5)", border: "1px solid rgba(255,255,255,0.04)", padding: "8px 12px" }}>
                        <div className="font-mono" style={{ fontSize: "0.55rem", letterSpacing: "0.15em", color: "rgba(255,255,255,0.3)", marginBottom: "4px", textTransform: "uppercase" }}>
                          ▷ {item.label}
                        </div>
                        <div className="font-mono" style={{ fontSize: "0.72rem", color: "#00ff41", letterSpacing: "0.04em", wordBreak: "break-all" }}>
                          {item.cmd}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Tags */}
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                    {phase.tags.map(t => (
                      <span key={t} className="font-mono" style={{
                        fontSize: "0.55rem", padding: "2px 8px", letterSpacing: "0.1em",
                        border: `1px solid ${phase.color}33`, color: `${phase.color}88`,
                        background: `${phase.color}08`, textTransform: "uppercase"
                      }}>{t}</span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Bottom CTA row */}
          <div style={{ marginTop: "40px", display: "flex", justifyContent: "center", gap: "16px", flexWrap: "wrap" }}>
            <button
              onClick={() => setFlowOpen(true)}
              className="btn-primary"
              style={{ padding: "13px 36px", fontSize: "0.82rem" }}
            >
              <span>◉ Interactive Attack Flow</span>
            </button>
          </div>

        </div>
      </section>

      {flowOpen && <PentestFlowModal onClose={() => setFlowOpen(false)} />}
    </>
  );
}

/* ============================================================
   MATRIX RAIN
   ============================================================ */
const MatrixRain = memo(function MatrixRain() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let raf;
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener("resize", resize);
    const chars = "01アイウエオ∑∂πΩ░▓▒■◆◇▲▶∞≠≈√∫ΨΦΘ";
    const fs = 12;
    let cols = Math.floor(canvas.width / fs);
    let drops = Array(cols).fill(1);
    const draw = () => {
      ctx.fillStyle = "rgba(0,0,0,0.05)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      cols = Math.floor(canvas.width / fs);
      if (drops.length < cols) drops = [...drops, ...Array(cols - drops.length).fill(1)];
      for (let i = 0; i < cols; i++) {
        const c = chars[Math.floor(Math.random() * chars.length)];
        const isHead = drops[i] * fs < canvas.height * 0.25;
        ctx.font = `${fs}px monospace`;
        if (isHead) { ctx.fillStyle = "#ff1a1a"; ctx.shadowColor = "#ff0000"; ctx.shadowBlur = 10; }
        else { const a = Math.random() > 0.9 ? 0.9 : 0.25 + Math.random() * 0.25; ctx.fillStyle = `rgba(0,255,65,${a})`; ctx.shadowColor = "#00ff41"; ctx.shadowBlur = 3; }
        ctx.fillText(c, i * fs, drops[i] * fs);
        ctx.shadowBlur = 0;
        if (drops[i] * fs > canvas.height && Math.random() > 0.975) drops[i] = 0;
        drops[i]++;
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={canvasRef} style={{ position: "fixed", top: 0, left: 0, zIndex: 0, opacity: 0.13, pointerEvents: "none" }} />;
});

/* ============================================================
   BACK TO TOP
   ============================================================ */
const BackToTop = memo(function BackToTop() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const toggle = () => setVisible(window.scrollY > 400);
    window.addEventListener("scroll", toggle);
    return () => window.removeEventListener("scroll", toggle);
  }, []);
  if (!visible) return null;
  return (
    <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="back-to-top" aria-label="Back to top">↑</button>
  );
});

/* ============================================================
   NAV
   ============================================================ */
function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  useEffect(() => {
    const sections = document.querySelectorAll("section[id]");
    const observer = new IntersectionObserver(
      (entries) => { entries.forEach((e) => { if (e.isIntersecting) setActiveSection(e.target.id); }); },
      { threshold: 0.5, rootMargin: "-100px 0px -100px 0px" }
    );
    sections.forEach((s) => observer.observe(s));
    return () => sections.forEach((s) => observer.unobserve(s));
  }, []);

  const links = ["Courses", "Curriculum", "Pentest", "Instructors", "Contact"];
  const handleLinkClick = useCallback((e, l) => {
    e.preventDefault();
    document.getElementById(l.toLowerCase())?.scrollIntoView({ behavior: "smooth", block: "start" });
    setMenuOpen(false);
  }, []);

  return (
    <>
      <style>{GLOBAL_CSS}</style>
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 500, padding: "0 40px", height: "64px", display: "flex", alignItems: "center", justifyContent: "space-between", background: scrolled ? "rgba(5,5,5,0.96)" : "transparent", backdropFilter: scrolled ? "blur(16px)" : "none", borderBottom: scrolled ? "1px solid rgba(0,255,65,0.1)" : "none", transition: "all 0.4s ease" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{ width: "28px", height: "28px", border: "2px solid #00ff41", boxShadow: "0 0 10px rgba(0,255,65,0.6), inset 0 0 10px rgba(0,255,65,0.1)", display: "flex", alignItems: "center", justifyContent: "center", transform: "rotate(45deg)" }}>
            <div style={{ width: "8px", height: "8px", background: "#ff1a1a", boxShadow: "0 0 8px rgba(255,26,26,0.8)" }} />
          </div>
          <span className="font-orb" style={{ fontWeight: 900, fontSize: "0.95rem", letterSpacing: "0.08em" }}>
            <span style={{ color: "#fff" }}>PHANTOM</span><span className="neon-red">DIVISION</span>
          </span>
        </div>
        <div className="desktop-nav" style={{ display: "flex", alignItems: "center", gap: "36px" }}>
          {links.map(l => (
            <a key={l} href={`#${l.toLowerCase()}`} onClick={(e) => handleLinkClick(e, l)} className={`nav-link ${activeSection === l.toLowerCase() ? "active" : ""}`}>{l}</a>
          ))}
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#16ff01", boxShadow: "0 0 10px #ff1a1a" }} />
            <span className="font-mono" style={{ fontSize: "0.65rem", color: "rgba(255,255,255,0.5)" }}>LIVE</span>
          </div>
        </div>
        <button className="mobile-menu" onClick={(e) => { e.stopPropagation(); setMenuOpen(!menuOpen); }} style={{ background: "none", border: "none", cursor: "pointer", display: "flex", flexDirection: "column", gap: "5px" }} aria-label="Menu">
          {[0, 1, 2].map(i => <span key={i} style={{ display: "block", width: "22px", height: "2px", background: i === 1 ? "#ff1a1a" : "#00ff41", boxShadow: `0 0 6px ${i === 1 ? "#ff1a1a" : "#00ff41"}` }} />)}
        </button>
      </nav>
      {menuOpen && (
        <>
          <div className="mobile-menu-overlay" onClick={() => setMenuOpen(false)} />
          <div style={{ position: "fixed", top: "64px", left: 0, right: 0, zIndex: 499, background: "rgba(5,5,5,0.98)", borderBottom: "1px solid rgba(0,255,65,0.15)", padding: "20px 40px", display: "flex", flexDirection: "column", gap: "20px" }}>
            {links.map(l => <a key={l} href={`#${l.toLowerCase()}`} className={`nav-link ${activeSection === l.toLowerCase() ? "active" : ""}`} onClick={(e) => handleLinkClick(e, l)}>{l}</a>)}
          </div>
        </>
      )}
    </>
  );
}

/* ============================================================
   HERO
   ============================================================ */
const Hero = memo(function Hero() {
  const [typed, setTyped] = useState("");
  const full = "// MASTER THE ART OF OFFENSIVE SECURITY";
  useEffect(() => {
    let i = 0;
    const t = setInterval(() => { setTyped(full.slice(0, i)); i++; if (i > full.length) clearInterval(t); }, 40);
    return () => clearInterval(t);
  }, []);
  return (
    <section style={{ minHeight: "100vh", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", textAlign: "center", padding: "100px 24px 60px", position: "relative", zIndex: 1 }}>
      <div style={{ position: "absolute", top: "30%", left: "50%", transform: "translate(-50%,-50%)", width: "900px", height: "600px", borderRadius: "50%", background: "radial-gradient(ellipse, rgba(0,255,65,0.04) 0%, rgba(255,26,26,0.02) 50%, transparent 70%)", pointerEvents: "none", filter: "blur(40px)" }} />
      <div className="fade-up delay-1" style={{ display: "inline-flex", alignItems: "center", gap: "10px", border: "1px solid rgba(255,26,26,0.35)", background: "rgba(255,26,26,0.06)", padding: "6px 18px", marginBottom: "32px" }}>
        <span style={{ width: "7px", height: "7px", borderRadius: "50%", background: "#ff1a1a", boxShadow: "0 0 8px #ff1a1a", animation: "pulse-ring 1.5s infinite" }} />
        <span className="font-mono" style={{ fontSize: "0.68rem", letterSpacing: "0.2em", color: "#ff6666" }}>▶ ENROLLMENT OPEN · NEXT COHORT STARTS SOON ◀</span>
      </div>
      <div className="fade-up delay-2 font-mono" style={{ fontSize: "clamp(0.7rem, 1.5vw, 0.85rem)", color: "rgba(0,255,65,0.6)", letterSpacing: "0.12em", marginBottom: "24px", minHeight: "22px" }}>
        {typed}<span className="blink">█</span>
      </div>
      <div className="fade-up delay-3">
        <h1 className="glitch" data-text="PHANTOM" style={{ fontSize: "clamp(3.5rem, 11vw, 9rem)", color: "#fff", lineHeight: 1, display: "block" }}>PHANTOM</h1>
        <h1 className="glitch" data-text="DIVISION" style={{ fontSize: "clamp(3.5rem, 11vw, 9rem)", color: "#fff", lineHeight: 1, display: "block" }}><span className="neon-green">DIVISION</span></h1>
      </div>
      <p className="fade-up delay-4 font-raj" style={{ fontSize: "clamp(1rem, 2vw, 1.25rem)", color: "rgba(255,255,255,0.45)", maxWidth: "560px", marginTop: "28px", lineHeight: "1.8", letterSpacing: "0.04em", fontWeight: 400 }}>
        Elite cybersecurity training built for professionals who operate in the grey. No fluff. No gatekeeping. Just raw, battle-tested knowledge.
      </p>
      <div className="fade-up delay-5" style={{ display: "flex", gap: "16px", marginTop: "48px", flexWrap: "wrap", justifyContent: "center" }}>
        <button className="btn-red" aria-label="View All Courses"><span>▶ View All Courses</span></button>
        <button className="btn-primary" aria-label="Free Preview"><span>◈ Get Started</span></button>
      </div>
      <div style={{ marginTop: "80px", display: "flex", flexDirection: "column", alignItems: "center", gap: "10px" }}>
        <div style={{ width: "1px", height: "60px", background: "linear-gradient(to bottom, rgba(0,255,65,0.6), transparent)", boxShadow: "0 0 6px rgba(0,255,65,0.5)" }} />
        <span className="font-mono" style={{ fontSize: "0.6rem", letterSpacing: "0.25em", color: "rgba(0,255,65,0.4)" }}>SCROLL</span>
      </div>
    </section>
  );
});

/* ============================================================
   STATS BAR
   ============================================================ */
const StatsBar = memo(function StatsBar() {
  const stats = [
    { val: "$10.5T", label: "Annual Cybercrime Cost by 2025" },
    { val: "60%", label: "Increase in Malware Since 2020" },
    { val: "68%", label: "Business Leaders Feel Cyber Risks Are Increasing" },
    { val: "0", label: "Organizations Are Immune" },
  ];
  return (
    <section style={{ position: "relative", zIndex: 1 }}>
      <hr className="hr-neon" />
      <div style={{ background: "rgba(0,255,65,0.025)", borderBottom: "1px solid rgba(0,255,65,0.08)", padding: "32px 40px", display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "20px" }}>
        {stats.map((s) => (
          <div key={s.label} className="stat-item">
            <div className="font-orb neon-green" style={{ fontSize: "clamp(1.6rem, 3vw, 2.2rem)", fontWeight: 900, letterSpacing: "0.05em" }}>{s.val}</div>
            <div className="font-mono" style={{ fontSize: "0.65rem", color: "rgba(255,255,255,0.35)", letterSpacing: "0.15em", marginTop: "6px", textTransform: "uppercase" }}>{s.label}</div>
          </div>
        ))}
      </div>
      <hr className="hr-neon" />
    </section>
  );
});

/* ============================================================
   COURSES DATA
   ============================================================ */
const COURSES = [
  { id: "PD-001", icon: "◉", category: "Offensive Security", title: "Red Team Operator", subtitle: "Advanced Penetration Testing", desc: "Complete offensive security methodology from initial recon to full domain compromise. Hands-on labs against real enterprise environments.", level: "ADVANCED", levelColor: "#ff1a1a", duration: "64 hrs", modules: 18, originalPrice: "$799", tags: ["Active Directory", "Pivoting", "C2 Frameworks"], featured: true, badge: "BESTSELLER" },
  { id: "PD-002", icon: "▲", category: "Web Security", title: "Bug Bounty Elite", subtitle: "Web Application Exploitation", desc: "From OWASP Top 10 to advanced logic flaws. Learn to hunt critical vulnerabilities across modern web stacks and earn six-figure bounties.", level: "INTERMEDIATE", levelColor: "#ffaa00", duration: "48 hrs", modules: 14, originalPrice: "$549", tags: ["SSRF", "OAuth Bypass", "GraphQL"], badge: "HOT" },
  { id: "PD-003", icon: "⚔", category: "Malware Development", title: "Phantom Payloads", subtitle: "Custom Implant Engineering", desc: "Design undetectable malware, evade EDR solutions, and craft staged payloads for stealthy post-exploitation. For serious red teamers only.", level: "EXPERT", levelColor: "#ff1a1a", duration: "72 hrs", modules: 22, originalPrice: "$999", tags: ["Shellcode", "AV Evasion", "C/C++"], badge: "RESTRICTED" },
  { id: "PD-004", icon: "▲ ", category: "Malware Development", title: "Execution Alchemy", subtitle: "Windows Execution Techniques", desc: "Master Early Bird APC injection, direct x64 syscalls, TLS callbacks, timer queues, code caves, and exception-based execution. Build undetectable implants.", level: "INTERMEDIATE", levelColor: "#ff1a1a", duration: "3 hrs", modules: 8, originalPrice: "$999", tags: ["APC", "Syscalls", "TLS Callbacks", "Exception Handling"], url: "https://www.udemy.com/course/windows-malware-development-for-red-teamers/", badge: "RESTRICTED" },
  { id: "PD-005", icon: "◈", category: "Systems Programming", title: "C Mastery", subtitle: "Systems Programming & Memory Mastery", desc: "Deep dive into C programming: pointers, memory management, and system-level development. Build a solid foundation for embedded, OS, and performance-critical applications.", level: "BEGINNER", levelColor: "#00ff41", duration: "32 hrs", modules: 10, originalPrice: "$299", tags: ["Pointers", "Memory Management", "Data Structures"], badge: "NEW" },
  { id: "PD-006", icon: "⊞", category: "Operating Systems", title: "Windows Internals", subtitle: "Deep Dive into Windows Architecture", desc: "Explore core components of Windows OS: processes, threads, memory management, the registry, and the kernel. Understand how Windows works under the hood.", level: "BEGINNER", levelColor: "#ff1a1a", duration: "3 hrs", modules: 10, originalPrice: "$699", tags: ["Processes", "Threads", "Kernel"], url: "https://www.udemy.com/course/windows-internals/", badge: "NEW" },
  { id: "PD-007", icon: "≋", category: "Cryptography", title: "Cipher Wars", subtitle: "Applied Cryptography & Attacks", desc: "Break ciphers, exploit weak implementations, and understand post-quantum cryptography. Mathematics meets offensive security.", level: "ADVANCED", levelColor: "#ff1a1a", duration: "40 hrs", modules: 12, originalPrice: "$449", tags: ["RSA", "AES", "Side Channel"], badge: "HOT" },
  { id: "PD-008", icon: "⌘", category: "Network Security", title: "Ethical Hacking with Nmap", subtitle: "From Scanning to Initial Access", desc: "Master Nmap for network discovery, port scanning, service enumeration, and vulnerability detection. Turn scan results into actionable intel and gain initial access.", level: "BEGINNER", levelColor: "#00ff41", duration: "1 hrs", modules: 3, originalPrice: "$299", tags: ["Nmap", "Scanning", "Enumeration", "Initial Access"], url: "https://www.udemy.com/course/ethical-hacking-with-nmap-from-scanning-to-initial-access/", badge: "NEW" },
];

const LEVEL_ICONS = { BEGINNER: "▷", INTERMEDIATE: "▶", ADVANCED: "▸▸", EXPERT: "◆" };

function CoursesSection() {
  const [filter, setFilter] = useState("ALL");
  const filters = ["ALL", "BEGINNER", "INTERMEDIATE", "ADVANCED", "EXPERT"];
  const filtered = filter === "ALL" ? COURSES : COURSES.filter(c => c.level === filter);
  return (
    <section id="courses" style={{ padding: "120px 40px", position: "relative", zIndex: 1 }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <div style={{ marginBottom: "56px" }}>
          <div className="section-label" style={{ marginBottom: "12px" }}>▶ CLASSIFIED CURRICULUM</div>
          <h2 className="font-orb" style={{ fontSize: "clamp(2rem, 4vw, 3.2rem)", fontWeight: 900, letterSpacing: "0.06em", color: "#fff", textTransform: "uppercase" }}>
            Elite <span className="neon-green">Courses</span>
          </h2>
          <div style={{ width: "60px", height: "3px", marginTop: "16px", background: "linear-gradient(90deg, #00ff41, #ff1a1a)", boxShadow: "0 0 10px rgba(0,255,65,0.5)" }} />
          <p className="font-raj" style={{ color: "rgba(255,255,255,0.4)", marginTop: "20px", fontSize: "1.05rem", maxWidth: "520px", lineHeight: "1.7" }}>
            Every course is built by operators with real-world breach experience. No theory, no padding — only skills that matter in the field.
          </p>
        </div>
        <div style={{ display: "flex", gap: "8px", marginBottom: "48px", flexWrap: "wrap" }}>
          {filters.map(f => (
            <button key={f} onClick={() => setFilter(f)} className="font-mono" style={{ background: filter === f ? "rgba(0,255,65,0.12)" : "transparent", border: `1px solid ${filter === f ? "rgba(0,255,65,0.5)" : "rgba(255,255,255,0.1)"}`, color: filter === f ? "#00ff41" : "rgba(255,255,255,0.4)", padding: "7px 18px", fontSize: "0.68rem", letterSpacing: "0.15em", textTransform: "uppercase", cursor: "pointer", transition: "all 0.25s", boxShadow: filter === f ? "0 0 12px rgba(0,255,65,0.2)" : "none" }}>{f}</button>
          ))}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: "24px" }}>
          {filtered.map(course => <CourseCard key={course.id} course={course} />)}
        </div>
      </div>
    </section>
  );
}

const CourseCard = memo(function CourseCard({ course }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div className={`course-card corner-tl corner-br`} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} style={course.featured ? { border: "1px solid rgba(255,26,26,0.25)", background: "rgba(255,26,26,0.03)", boxShadow: hovered ? "0 0 40px rgba(255,26,26,0.15), 0 20px 50px rgba(0,0,0,0.7)" : "0 0 20px rgba(255,26,26,0.06)" } : {}}>
      <div style={{ height: "3px", background: course.featured ? "linear-gradient(90deg, #ff1a1a, #ff6600)" : "linear-gradient(90deg, #00ff41, rgba(0,255,65,0.2))", boxShadow: course.featured ? "0 0 8px rgba(255,26,26,0.6)" : "0 0 8px rgba(0,255,65,0.4)" }} />
      <div style={{ padding: "28px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{ width: "44px", height: "44px", border: `1px solid ${course.featured ? "rgba(255,26,26,0.4)" : "rgba(0,255,65,0.3)"}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.3rem", color: course.featured ? "#ff6666" : "#00ff41", background: course.featured ? "rgba(255,26,26,0.06)" : "rgba(0,255,65,0.05)", boxShadow: course.featured ? "0 0 15px rgba(255,26,26,0.2)" : "0 0 15px rgba(0,255,65,0.15)" }}>{course.icon}</div>
            <div>
              <div className="font-mono" style={{ fontSize: "0.58rem", color: "rgba(255,255,255,0.3)", letterSpacing: "0.15em" }}>{course.id}</div>
              <div className="font-mono" style={{ fontSize: "0.65rem", color: "rgba(255,255,255,0.5)", letterSpacing: "0.1em" }}>{course.category}</div>
            </div>
          </div>
          {course.badge && <span className="badge" style={{ color: course.badge === "RESTRICTED" ? "#ff1a1a" : course.badge === "BESTSELLER" ? "#ffaa00" : "#00ff41", borderColor: course.badge === "RESTRICTED" ? "rgba(255,26,26,0.4)" : course.badge === "BESTSELLER" ? "rgba(255,170,0,0.4)" : "rgba(0,255,65,0.4)", background: course.badge === "RESTRICTED" ? "rgba(255,26,26,0.06)" : course.badge === "BESTSELLER" ? "rgba(255,170,0,0.06)" : "rgba(0,255,65,0.06)" }}>{course.badge}</span>}
        </div>
        <h3 className="font-orb" style={{ fontSize: "1.15rem", fontWeight: 700, color: "#fff", letterSpacing: "0.06em", marginBottom: "4px", textTransform: "uppercase" }}>{course.title}</h3>
        <div className="font-raj" style={{ fontSize: "0.85rem", color: "rgba(255,255,255,0.4)", marginBottom: "16px", fontWeight: 500, letterSpacing: "0.05em" }}>{course.subtitle}</div>
        <p className="font-raj" style={{ fontSize: "0.9rem", color: "rgba(255,255,255,0.5)", lineHeight: "1.7", marginBottom: "20px" }}>{course.desc}</p>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "20px" }}>{course.tags.map(t => <span key={t} className="tag">{t}</span>)}</div>
        <div style={{ display: "flex", gap: "20px", marginBottom: "24px", flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}><span style={{ color: course.levelColor, fontSize: "0.7rem" }}>{LEVEL_ICONS[course.level]}</span><span className="font-mono" style={{ fontSize: "0.65rem", color: course.levelColor, letterSpacing: "0.1em" }}>{course.level}</span></div>
          <div className="font-mono" style={{ fontSize: "0.65rem", color: "rgba(255,255,255,0.3)", letterSpacing: "0.1em" }}>◷ {course.duration}</div>
          <div className="font-mono" style={{ fontSize: "0.65rem", color: "rgba(255,255,255,0.3)", letterSpacing: "0.1em" }}>▦ {course.modules} modules</div>
        </div>
        <div style={{ height: "1px", background: "rgba(255,255,255,0.06)", marginBottom: "24px" }} />
        {course.url ? (
          <a href={course.url} target="_blank" rel="noopener noreferrer" className={course.featured ? "btn-red" : "btn-primary"} style={{ padding: "10px 22px", textDecoration: "none", display: "inline-block" }}>
            <span>{course.featured ? "▶ Enroll Now" : "Access Course"}</span>
          </a>
        ) : (
          <button className={course.featured ? "btn-red" : "btn-primary"} style={{ padding: "10px 22px" }} disabled><span>Coming Soon</span></button>
        )}
      </div>
    </div>
  );
});

/* ============================================================
   CURRICULUM
   ============================================================ */
const CURRICULUM_ITEMS = [
  { phase: "PHASE 01", title: "Reconnaissance & OSINT", items: ["Passive recon techniques", "Dark web intelligence gathering", "Target profiling & attack surface mapping", "Social engineering vectors"] },
  { phase: "PHASE 02", title: "Vulnerability Research", items: ["Manual code review methodologies", "Automated scanning & false positive reduction", "Zero-day identification process", "CVE weaponization"] },
  { phase: "PHASE 03", title: "Exploitation & Post-Exploitation", items: ["Initial access techniques", "Privilege escalation (Windows & Linux)", "Lateral movement & pivoting", "Data exfiltration without detection"] },
  { phase: "PHASE 04", title: "Evasion & Persistence", items: ["AV/EDR bypass methods", "Living off the land (LOLBins)", "Rootkit installation techniques", "Covering tracks & log manipulation"] },
];

function CurriculumSection() {
  const [open, setOpen] = useState(0);
  return (
    <section id="curriculum" style={{ padding: "120px 40px", position: "relative", zIndex: 1, background: "rgba(0,255,65,0.01)" }}>
      <div style={{ maxWidth: "900px", margin: "0 auto" }}>
        <div style={{ marginBottom: "56px" }}>
          <div className="section-label" style={{ marginBottom: "12px" }}>▶ WHAT YOU'LL MASTER</div>
          <h2 className="font-orb" style={{ fontSize: "clamp(2rem, 4vw, 3.2rem)", fontWeight: 900, color: "#fff", textTransform: "uppercase", letterSpacing: "0.06em" }}>
            The <span className="neon-red">Curriculum</span>
          </h2>
          <div style={{ width: "60px", height: "3px", marginTop: "16px", background: "linear-gradient(90deg, #ff1a1a, rgba(255,26,26,0.2))", boxShadow: "0 0 10px rgba(255,26,26,0.5)" }} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {CURRICULUM_ITEMS.map((item, i) => (
            <div key={i} style={{ border: `1px solid ${open === i ? "rgba(0,255,65,0.3)" : "rgba(255,255,255,0.06)"}`, background: open === i ? "rgba(0,255,65,0.03)" : "rgba(0,0,0,0.4)", transition: "all 0.3s ease", overflow: "hidden" }}>
              <button onClick={() => setOpen(open === i ? -1 : i)} style={{ width: "100%", background: "none", border: "none", cursor: "pointer", padding: "20px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
                  <span className="font-mono" style={{ fontSize: "0.65rem", color: open === i ? "#00ff41" : "rgba(0,255,65,0.4)", letterSpacing: "0.15em", minWidth: "72px" }}>{item.phase}</span>
                  <span className="font-orb" style={{ fontSize: "0.95rem", fontWeight: 700, color: open === i ? "#fff" : "rgba(255,255,255,0.7)", letterSpacing: "0.05em", textAlign: "left" }}>{item.title}</span>
                </div>
                <span style={{ color: open === i ? "#00ff41" : "rgba(255,255,255,0.3)", fontSize: "1.2rem", transform: open === i ? "rotate(45deg)" : "none", transition: "transform 0.3s" }}>+</span>
              </button>
              {open === i && (
                <div style={{ padding: "0 24px 24px 116px" }}>
                  {item.items.map((li, j) => (
                    <div key={j} className="font-raj" style={{ display: "flex", alignItems: "center", gap: "12px", color: "rgba(255,255,255,0.5)", fontSize: "0.95rem", padding: "8px 0", borderBottom: j < item.items.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none" }}>
                      <span style={{ color: "#00ff41", fontSize: "0.7rem" }}>▷</span>{li}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   INSTRUCTORS
   ============================================================ */
const INSTRUCTORS = [
  { handle: "0xNullOperator", real: "Anonymous", role: "Evasion & Stealth Specialist", bio: "No digital footprint. No verifiable past. Only results. Teaches techniques that leave no trace – because they were never meant to be found. Specializes in operations that don't exist on any record.", specialties: ["AV Evasion", "Rootkits", "OPSEC"], color: "#ff1a1a" },
];

function InstructorsSection() {
  return (
    <section id="instructors" style={{ padding: "120px 40px", position: "relative", zIndex: 1 }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <div style={{ marginBottom: "56px" }}>
          <div className="section-label" style={{ marginBottom: "12px" }}>▶ LEARN FROM THE BEST</div>
          <h2 className="font-orb" style={{ fontSize: "clamp(2rem, 4vw, 3.2rem)", fontWeight: 900, color: "#fff", textTransform: "uppercase", letterSpacing: "0.06em" }}>
            The <span className="neon-green">Operator</span>
          </h2>
          <div style={{ width: "60px", height: "3px", marginTop: "16px", background: "linear-gradient(90deg, #00ff41, rgba(0,255,65,0.2))", boxShadow: "0 0 10px rgba(0,255,65,0.5)" }} />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "24px" }}>
          {INSTRUCTORS.map((inst) => (
            <div key={inst.handle} style={{ background: "#0a0a0a", border: "1px solid rgba(0,255,65,0.1)", padding: "32px", transition: "all 0.3s", position: "relative", overflow: "hidden" }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = `${inst.color}44`; e.currentTarget.style.boxShadow = `0 0 30px ${inst.color}15, 0 20px 50px rgba(0,0,0,0.6)`; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(0,255,65,0.1)"; e.currentTarget.style.boxShadow = "none"; }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "20px" }}>
                <div style={{ width: "56px", height: "56px", border: `2px solid ${inst.color}55`, boxShadow: `0 0 15px ${inst.color}33`, display: "flex", alignItems: "center", justifyContent: "center", background: `${inst.color}08`, fontFamily: "'Orbitron'", fontWeight: 900, fontSize: "1.2rem", color: inst.color, clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)" }}>{inst.handle[0]}</div>
                <div>
                  <div className="font-orb" style={{ fontWeight: 700, fontSize: "1rem", color: "#fff", letterSpacing: "0.06em" }}>{inst.handle}</div>
                  <div className="font-mono" style={{ fontSize: "0.6rem", color: "rgba(255,255,255,0.3)", letterSpacing: "0.1em", marginTop: "3px" }}>{inst.real}</div>
                </div>
              </div>
              <div className="font-mono" style={{ fontSize: "0.65rem", color: inst.color, letterSpacing: "0.1em", marginBottom: "14px" }}>{inst.role}</div>
              <p className="font-raj" style={{ fontSize: "0.9rem", color: "rgba(255,255,255,0.45)", lineHeight: "1.7", marginBottom: "20px" }}>{inst.bio}</p>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                {inst.specialties.map(s => <span key={s} className="font-mono" style={{ fontSize: "0.58rem", padding: "3px 10px", letterSpacing: "0.1em", border: `1px solid ${inst.color}33`, color: `${inst.color}99`, background: `${inst.color}08` }}>{s}</span>)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   CTA BANNER
   ============================================================ */
function CTABanner() {
  return (
    <section style={{ padding: "80px 40px", position: "relative", zIndex: 1 }}>
      <div style={{ maxWidth: "1000px", margin: "0 auto", background: "rgba(0,0,0,0.8)", border: "1px solid rgba(255,26,26,0.25)", padding: "clamp(40px, 6vw, 72px)", textAlign: "center", position: "relative", overflow: "hidden", boxShadow: "0 0 60px rgba(255,26,26,0.06), 0 0 120px rgba(0,0,0,0.8)" }}>
        <div style={{ position: "absolute", top: 0, left: 0, width: "30px", height: "30px", borderTop: "2px solid #ff1a1a", borderLeft: "2px solid #ff1a1a" }} />
        <div style={{ position: "absolute", bottom: 0, right: 0, width: "30px", height: "30px", borderBottom: "2px solid #00ff41", borderRight: "2px solid #00ff41" }} />
        <div className="section-label" style={{ marginBottom: "16px" }}>▶ LIMITED COHORT</div>
        <h2 className="font-orb" style={{ fontSize: "clamp(1.8rem, 4vw, 3rem)", fontWeight: 900, color: "#fff", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: "16px" }}>
          Ready to <span className="neon-red">Breach</span> the Industry?
        </h2>
        <p className="font-raj" style={{ fontSize: "1.05rem", color: "rgba(255,255,255,0.4)", maxWidth: "520px", margin: "0 auto 40px", lineHeight: "1.8" }}>
          Our current cohort is filling fast – secure your seat before enrollment closes.
        </p>
        <button className="btn-red" style={{ padding: "14px 40px", fontSize: "0.9rem" }}><span>▶ Enroll Now</span></button>
      </div>
    </section>
  );
}

/* ============================================================
   CONTACT
   ============================================================ */
function ContactSection() {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ handle: "", email: "", msg: "" });

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await fetch("https://formspree.io/f/xreajkgl", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ handle: form.handle, email: form.email, message: form.msg, _subject: `New message from ${form.handle || "Anonymous"}`, _replyto: form.email }),
      });
      if (response.ok) { setSent(true); setForm({ handle: "", email: "", msg: "" }); }
      else { const data = await response.json(); throw new Error(data?.error || "Form submission failed"); }
    } catch (err) { setError(err.message || "Failed to send. Please try again."); }
    finally { setLoading(false); }
  }, [form]);

  if (sent) {
    return (
      <section id="contact" style={{ padding: "120px 40px", position: "relative", zIndex: 1, background: "rgba(0,255,65,0.01)" }}>
        <div style={{ maxWidth: "640px", margin: "0 auto", textAlign: "center", padding: "60px 40px", border: "1px solid rgba(0,255,65,0.3)", background: "rgba(0,255,65,0.03)" }}>
          <div className="neon-green" style={{ fontSize: "3rem", marginBottom: "16px" }}>◉</div>
          <div className="font-orb" style={{ fontWeight: 700, fontSize: "1.3rem", color: "#00ff41", letterSpacing: "0.1em" }}>TRANSMISSION RECEIVED</div>
          <div className="font-mono" style={{ fontSize: "0.75rem", color: "rgba(255,255,255,0.3)", marginTop: "12px", letterSpacing: "0.1em" }}>We'll respond via encrypted channel within 24–48 hours.</div>
          <button className="btn-primary" onClick={() => setSent(false)} style={{ marginTop: "30px" }}><span>Send another message</span></button>
        </div>
      </section>
    );
  }

  return (
    <section id="contact" style={{ padding: "120px 40px", position: "relative", zIndex: 1, background: "rgba(0,255,65,0.01)" }}>
      <div style={{ maxWidth: "640px", margin: "0 auto" }}>
        <div style={{ marginBottom: "48px", textAlign: "center" }}>
          <div className="section-label" style={{ marginBottom: "12px" }}>▶ SECURE LINE</div>
          <h2 className="font-orb" style={{ fontSize: "clamp(2rem, 4vw, 3rem)", fontWeight: 900, color: "#fff", textTransform: "uppercase", letterSpacing: "0.06em" }}>
            Get in <span className="neon-green">Contact</span>
          </h2>
        </div>
        <form onSubmit={handleSubmit} style={{ background: "#0a0a0a", border: "1px solid rgba(0,255,65,0.12)", padding: "40px" }}>
          {[{ key: "handle", label: "YOUR HANDLE", type: "text", placeholder: "Anonymous alias or name..." }, { key: "email", label: "CONTACT EMAIL", type: "email", placeholder: "your@protonmail.com" }].map(f => (
            <div key={f.key} style={{ marginBottom: "22px" }}>
              <label htmlFor={f.key} className="font-mono" style={{ fontSize: "0.65rem", color: "rgba(0,255,65,0.6)", letterSpacing: "0.2em", display: "block", marginBottom: "8px" }}>▷ {f.label}</label>
              <input id={f.key} type={f.type} value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })} placeholder={f.placeholder} required className="font-mono" style={{ width: "100%", background: "rgba(0,255,65,0.03)", border: "1px solid rgba(0,255,65,0.18)", color: "#fff", padding: "13px 16px", fontSize: "0.85rem", outline: "none", boxSizing: "border-box" }} onFocus={e => e.target.style.borderColor = "rgba(0,255,65,0.5)"} onBlur={e => e.target.style.borderColor = "rgba(0,255,65,0.18)"} />
            </div>
          ))}
          <div style={{ marginBottom: "28px" }}>
            <label htmlFor="msg" className="font-mono" style={{ fontSize: "0.65rem", color: "rgba(0,255,65,0.6)", letterSpacing: "0.2em", display: "block", marginBottom: "8px" }}>▷ MESSAGE</label>
            <textarea id="msg" value={form.msg} onChange={e => setForm({ ...form, msg: e.target.value })} placeholder="Inquire about courses, custom training, or team access..." rows={5} required className="font-mono" style={{ width: "100%", background: "rgba(0,255,65,0.03)", border: "1px solid rgba(0,255,65,0.18)", color: "#fff", padding: "13px 16px", fontSize: "0.85rem", outline: "none", resize: "vertical", boxSizing: "border-box" }} onFocus={e => e.target.style.borderColor = "rgba(0,255,65,0.5)"} onBlur={e => e.target.style.borderColor = "rgba(0,255,65,0.18)"} />
          </div>
          {error && <div style={{ color: "#ff1a1a", marginBottom: "20px", fontSize: "0.85rem", textAlign: "center" }}>{error}</div>}
          <button type="submit" className="btn-primary" disabled={loading} style={{ width: "100%", padding: "14px", fontSize: "0.85rem", clipPath: "none" }}>
            <span>{loading ? "SENDING..." : "▶ SEND ENCRYPTED MESSAGE"}</span>
          </button>
        </form>
      </div>
    </section>
  );
}

/* ============================================================
   FOOTER
   ============================================================ */
function Footer() {
  return (
    <footer style={{ position: "relative", zIndex: 1, borderTop: "1px solid rgba(0,255,65,0.08)", padding: "48px 40px 32px" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "40px", marginBottom: "48px" }}>
          <div>
            <div className="font-orb" style={{ fontWeight: 900, fontSize: "1.1rem", letterSpacing: "0.08em", marginBottom: "12px" }}>
              <span style={{ color: "#fff" }}>PHANTOM</span><span className="neon-red">DIVISION</span>
            </div>
            <p className="font-raj" style={{ fontSize: "0.88rem", color: "rgba(255,255,255,0.3)", lineHeight: "1.7" }}>Elite cybersecurity education for the next generation of digital operators.</p>
          </div>
          {[
            { title: "ACADEMY", links: ["All Courses", "Learning Paths", "Certifications", "Live Labs"] },
            { title: "COMMUNITY", links: [{ name: "Discord Server", url: "https://discord.gg/#" }, { name: "Telegram", url: "https://t.me/#" }, { name: "CTF Challenges", url: "https://ctf.#.com" }, { name: "Leaderboard", url: "https://phantomdivision.com/#" }] },
            { title: "COMPANY", links: ["About", "Instructors", "Press", { name: "Contact", url: "mailto:phantomdivison@tutamail.com" }] },
          ].map(col => (
            <div key={col.title}>
              <div className="font-mono" style={{ fontSize: "0.65rem", color: "rgba(0,255,65,0.6)", letterSpacing: "0.2em", marginBottom: "16px" }}>{col.title}</div>
              {col.links.map(link => {
                if (typeof link === "string") return <div key={link} className="font-raj" style={{ fontSize: "0.9rem", color: "rgba(255,255,255,0.35)", marginBottom: "10px", cursor: "pointer", transition: "color 0.2s" }} onMouseEnter={e => e.target.style.color = "#00ff41"} onMouseLeave={e => e.target.style.color = "rgba(255,255,255,0.35)"}>{link}</div>;
                const isMailto = link.url.startsWith("mailto:");
                return <a key={link.name} href={link.url} target={isMailto ? undefined : "_blank"} rel={isMailto ? undefined : "noopener noreferrer"} className="font-raj" style={{ fontSize: "0.9rem", color: "rgba(255,255,255,0.35)", marginBottom: "10px", cursor: "pointer", transition: "color 0.2s", textDecoration: "none", display: "block" }} onMouseEnter={e => e.target.style.color = "#00ff41"} onMouseLeave={e => e.target.style.color = "rgba(255,255,255,0.35)"}>{link.name}</a>;
              })}
            </div>
          ))}
        </div>
        <hr className="hr-neon" style={{ marginBottom: "24px" }} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
          <div className="font-mono" style={{ fontSize: "0.6rem", color: "rgba(255,255,255,0.2)", letterSpacing: "0.12em" }}>© 2025 PHANTOMDIVISION ACADEMY · ALL KNOWLEDGE IS POWER · USE RESPONSIBLY</div>
          <div style={{ display: "flex", gap: "20px" }}>
            {["Privacy", "Terms", "PGP Key"].map(l => <span key={l} className="font-mono" style={{ fontSize: "0.6rem", color: "rgba(0,255,65,0.35)", letterSpacing: "0.12em", cursor: "pointer", transition: "color 0.2s" }} onMouseEnter={e => e.target.style.color = "#00ff41"} onMouseLeave={e => e.target.style.color = "rgba(0,255,65,0.35)"}>{l}</span>)}
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ============================================================
   APP ROOT
   ============================================================ */
export default function App() {
  return (
    <div className="scanlines grid-bg" style={{ background: "#050505", minHeight: "100vh", overflowX: "hidden", position: "relative" }}>
      <MatrixRain />
      <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", background: "radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,0.75) 100%)" }} />
      <div style={{ position: "fixed", top: "10%", left: "-10%", width: "500px", height: "500px", borderRadius: "50%", background: "radial-gradient(circle, rgba(0,255,65,0.04) 0%, transparent 70%)", pointerEvents: "none", filter: "blur(60px)", zIndex: 0 }} />
      <div style={{ position: "fixed", bottom: "10%", right: "-10%", width: "500px", height: "500px", borderRadius: "50%", background: "radial-gradient(circle, rgba(255,26,26,0.04) 0%, transparent 70%)", pointerEvents: "none", filter: "blur(60px)", zIndex: 0 }} />

      <Nav />
      <Hero />
      <StatsBar />
      <CoursesSection />
      <hr className="hr-neon" style={{ position: "relative", zIndex: 1 }} />
      <CurriculumSection />
      <hr className="hr-neon" style={{ position: "relative", zIndex: 1 }} />
      <PentestNotesSection />
      <hr className="hr-neon" style={{ position: "relative", zIndex: 1 }} />
      <InstructorsSection />
      <CTABanner />
      <ContactSection />
      <Footer />
      <BackToTop />
    </div>
  );
}