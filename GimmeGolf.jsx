import { useState } from "react";

// ── WHS HANDICAP ENGINE ──────────────────────────────────────
function calcScoreDiff(gross, rating, slope) {
  return parseFloat(((113 / slope) * (gross - rating)).toFixed(1));
}
function calcCourseHcp(idx, slope, rating, par) {
  return Math.round(idx * (slope / 113) + (rating - par));
}
function calcHcpIndex(diffs) {
  if (!diffs || diffs.length === 0) return null;
  const s = [...diffs].sort((a, b) => a - b), n = diffs.length;
  const take = n < 6 ? 1 : n < 9 ? 2 : n < 12 ? 3 : n < 15 ? 4 : n < 17 ? 5 : n < 19 ? 6 : n === 19 ? 7 : 8;
  const avg = s.slice(0, take).reduce((a, b) => a + b, 0) / take;
  return parseFloat((avg * 0.96).toFixed(1));
}

// ── CITY PARK GOLF COURSE — Denver, CO (real scorecard data) ─
const COURSE = {
  name: "City Park Golf Course", city: "Denver, CO",
  par: 70, rating: 69.8, slope: 127, totalYds: 6703,
  holes: [
    {h:1, par:4, si:4,  yds:430},
    {h:2, par:3, si:8,  yds:245},
    {h:3, par:4, si:14, yds:376},
    {h:4, par:4, si:6,  yds:448},
    {h:5, par:3, si:12, yds:212},
    {h:6, par:4, si:16, yds:331},
    {h:7, par:4, si:10, yds:370},
    {h:8, par:3, si:18, yds:207},
    {h:9, par:5, si:2,  yds:558},
    {h:10,par:4, si:13, yds:380},
    {h:11,par:4, si:5,  yds:467},
    {h:12,par:3, si:17, yds:157},
    {h:13,par:5, si:3,  yds:472},
    {h:14,par:4, si:7,  yds:389},
    {h:15,par:4, si:9,  yds:434},
    {h:16,par:5, si:1,  yds:601},
    {h:17,par:3, si:15, yds:214},
    {h:18,par:4, si:11, yds:412},
  ],
};

// ── PLAYER DATA ───────────────────────────────────────────────
function rn(b, s) { return parseFloat((b + (Math.random() * s * 2 - s)).toFixed(1)); }
const RAW = [
  { id:"p1", name:"Jake Miller",   initials:"JM", color:"#2C5F3E",
    diffs:[rn(11.5,2),rn(11.2,2),rn(11.8,2),rn(10.9,2),rn(11.4,2),rn(11.1,2),rn(10.8,2),rn(11.3,2),rn(11,2),rn(11.6,2),rn(11.2,2),rn(10.9,2),rn(11.4,2),rn(11.1,2)],
    rounds:[83,85,81,88,84,86,82,87,83,85,81,89,84,86] },
  { id:"p2", name:"Chris Dawes",   initials:"CD", color:"#C9A84C",
    diffs:[rn(17.8,2),rn(18.1,2),rn(17.5,2),rn(18.3,2),rn(17.9,2),rn(18.4,2),rn(17.6,2),rn(18.2,2),rn(17.8,2),rn(18,2),rn(17.7,2),rn(18.5,2)],
    rounds:[94,96,92,97,95,93,98,94,96,91,95,93] },
  { id:"p3", name:"Tom Reyes",     initials:"TR", color:"#2471A3",
    diffs:[rn(7.1,1.5),rn(6.9,1.5),rn(7.3,1.5),rn(6.8,1.5),rn(7,1.5),rn(6.7,1.5),rn(7.2,1.5),rn(6.9,1.5),rn(7.1,1.5),rn(6.8,1.5),rn(7,1.5),rn(6.6,1.5),rn(6.9,1.5),rn(6.7,1.5),rn(7.1,1.5),rn(6.8,1.5),rn(7,1.5),rn(6.7,1.5)],
    rounds:[78,80,76,81,77,79,75,82,78,76,80,77,79,75,81,78,76,79] },
  { id:"p4", name:"Marcus Webb",   initials:"MW", color:"#7D3C98",
    diffs:[rn(21.5,2.5),rn(22,2.5),rn(21.2,2.5),rn(22.3,2.5),rn(21.7,2.5),rn(22.1,2.5),rn(21.4,2.5),rn(22,2.5)],
    rounds:[99,103,97,101,98,104,100,102] },
  { id:"p5", name:"Ryan Castillo", initials:"RC", color:"#C0392B",
    diffs:[rn(15.2,2),rn(15.5,2),rn(14.9,2),rn(15.8,2),rn(15.1,2),rn(15.6,2),rn(14.8,2),rn(15.4,2),rn(15,2),rn(15.7,2),rn(15.2,2),rn(15.5,2),rn(14.9,2),rn(15.3,2),rn(15,2),rn(15.6,2)],
    rounds:[88,91,87,93,89,86,92,88,90,87,93,89,91,87,90,88] },
  { id:"p6", name:"Sam Okafor",    initials:"SO", color:"#1A5276",
    diffs:[rn(9.9,1.8),rn(9.6,1.8),rn(10.1,1.8),rn(9.7,1.8),rn(9.9,1.8),rn(9.5,1.8),rn(10,1.8),rn(9.7,1.8),rn(9.8,1.8),rn(9.4,1.8),rn(9.9,1.8),rn(9.6,1.8),rn(10.1,1.8),rn(9.7,1.8),rn(9.9,1.8),rn(9.5,1.8),rn(9.8,1.8),rn(9.5,1.8),rn(10,1.8),rn(9.6,1.8)],
    rounds:[82,84,80,86,83,81,85,82,84,80,87,83,81,85,82,84,80,83,85,82] },
];

function buildPlayers(raw) {
  return raw.map(p => {
    const hcpIndex = calcHcpIndex(p.diffs);
    const courseHcp = hcpIndex !== null ? calcCourseHcp(hcpIndex, COURSE.slope, COURSE.rating, COURSE.par) : null;
    const best = Math.min(...p.rounds);
    const avg = Math.round(p.rounds.reduce((a, b) => a + b, 0) / p.rounds.length);
    const trend = parseFloat((p.diffs[p.diffs.length - 1] - p.diffs[Math.max(0, p.diffs.length - 4)]).toFixed(1));
    return { ...p, hcpIndex, courseHcp, best, avg, trend, netAvg: courseHcp !== null ? avg - courseHcp : null, roundCount: p.rounds.length };
  });
}

function genLiveScores(player) {
  const played = { p1:14, p2:11, p3:16, p4:10, p5:13, p6:15 }[player.id] || 12;
  const sc = {};
  COURSE.holes.forEach((h, i) => {
    sc[h.h] = i < played ? Math.max(1, h.par + Math.round(Math.random() * 2.4 - 0.3)) : null;
  });
  return sc;
}

// ── CSS ───────────────────────────────────────────────────────
const css = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,400;0,500;0,600;0,700;0,900;1,700&family=DM+Mono:wght@400;500&family=Pacifico&family=Bebas+Neue&family=Playfair+Display:ital,wght@0,900;1,700&display=swap');
*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent;}
body{background:#EDE8DF;font-family:'DM Sans',sans-serif;color:#1A3D2B;min-height:100vh;max-width:430px;margin:0 auto;overflow-x:hidden;}
.app{display:flex;flex-direction:column;min-height:100vh;}
.hdr{background:#1A3D2B;padding:13px 18px 11px;position:sticky;top:0;z-index:100;box-shadow:0 2px 12px rgba(0,0,0,.28);}
.hdr-row{display:flex;align-items:center;justify-content:space-between;}
.logo{display:flex;align-items:center;line-height:1;}
.logo-gimme{font-family:'DM Sans',sans-serif;font-size:26px;font-weight:900;color:#C9A84C;letter-spacing:-1.5px;text-transform:uppercase;}
.logo-golf{font-family:'DM Sans',sans-serif;font-size:15px;font-weight:500;color:rgba(255,255,255,.5);letter-spacing:3px;text-transform:uppercase;align-self:flex-end;padding-bottom:3px;margin-left:6px;}
.logo-picker-dot{width:7px;height:7px;border-radius:50%;cursor:pointer;flex-shrink:0;transition:transform .15s;}
.logo-picker-dot.active{transform:scale(1.4);}
.lpill{background:rgba(201,168,76,.18);border:1px solid rgba(201,168,76,.3);border-radius:20px;padding:3px 11px;font-size:10px;font-weight:700;color:#C9A84C;letter-spacing:.4px;}
.bnav{background:#1A3D2B;display:flex;position:fixed;bottom:0;left:50%;transform:translateX(-50%);width:100%;max-width:430px;z-index:100;border-top:1.5px solid #2C5F3E;}
.nb{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px 0 15px;background:none;border:none;color:#7A9080;font-family:'DM Sans',sans-serif;font-size:9px;font-weight:700;letter-spacing:.3px;cursor:pointer;text-transform:uppercase;}
.nb.on{color:#C9A84C;}
.nb svg{width:20px;height:20px;}
.content{flex:1;padding:13px 13px 86px;overflow-y:auto;}
.card{background:#fff;border-radius:14px;padding:15px;margin-bottom:11px;box-shadow:0 1px 8px rgba(0,0,0,.07);}
.cdark{background:#1A3D2B;border-radius:14px;padding:16px;margin-bottom:11px;}
.slbl{font-size:10px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#7A9080;margin:16px 0 8px;}
.btn{display:block;width:100%;padding:14px;border-radius:12px;border:none;font-family:'DM Sans',sans-serif;font-size:15px;font-weight:700;cursor:pointer;text-align:center;}
.bgold{background:#C9A84C;color:#1A3D2B;}.bgold:active{background:#F0D878;}
.boutline{background:none;border:1.5px solid #3D7A52;color:#2C5F3E;}
.bcream{background:#F5F0E8;color:#1A3D2B;border:none;}
.bsm{padding:8px 14px;font-size:13px;border-radius:9px;width:auto;}
.pills{display:flex;gap:8px;margin-bottom:11px;}
.pill{flex:1;background:#F5F0E8;border-radius:10px;padding:10px 6px;text-align:center;}
.pval{font-family:'DM Mono',monospace;font-size:20px;font-weight:500;display:block;color:#1A3D2B;}
.plbl{font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:.6px;color:#7A9080;}
.ava{display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;color:#fff;flex-shrink:0;border-radius:50%;}
.sb{display:inline-flex;align-items:center;justify-content:center;font-family:'DM Mono',monospace;font-weight:500;border-radius:6px;}
.eagle{background:#1A3D2B;color:#E8C96A;}.birdie{background:#C9A84C;color:#1A3D2B;}
.par{background:#EDE8DF;color:#1A3D2B;border:1.5px solid #C5BEB3;}.bogey{background:#FDEBD0;color:#784212;}
.dbl{background:#FADBD8;color:#922B21;}.worse{background:#C0392B;color:#fff;}
.stepper{display:flex;align-items:center;gap:8px;}
.stbtn{width:36px;height:36px;border-radius:50%;border:none;background:#F5F0E8;color:#1A3D2B;font-size:22px;display:flex;align-items:center;justify-content:center;cursor:pointer;line-height:1;}
.stbtn:active{background:#ddd;}
.hrow{display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid #F5F0E8;}
.hrow:last-child{border-bottom:none;}
.hinfo{flex:1;}
.hnum{font-family:'DM Mono',monospace;font-size:12px;color:#7A9080;display:block;}
.hpary{font-size:11px;color:#7A9080;}
.inp{width:100%;background:#F5F0E8;border:1.5px solid transparent;border-radius:10px;padding:12px 14px;font-family:'DM Sans',sans-serif;font-size:15px;color:#1A3D2B;outline:none;-webkit-appearance:none;}
.inp:focus{border-color:#C9A84C;}
.ilbl{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.6px;color:#7A9080;margin-bottom:5px;display:block;}
.ig{margin-bottom:12px;}
.tag{display:inline-block;border-radius:6px;padding:2px 8px;font-size:10px;font-weight:700;}
.tg{background:#D5F0DC;color:#1A6B2F;}.ty{background:#FEF3CD;color:#7D5E0B;}
.tr{background:#FADBD8;color:#922B21;}.tb{background:#D6EAF8;color:#1A5276;}
@keyframes pulse{0%,100%{opacity:1;}50%{opacity:.3;}}
.ldot{width:7px;height:7px;border-radius:50%;background:#27AE60;display:inline-block;animation:pulse 1.4s infinite;}
.wbadge{background:#1A3D2B;color:#C9A84C;border-radius:7px;padding:3px 9px;font-size:10px;font-weight:700;letter-spacing:.5px;text-transform:uppercase;font-family:'DM Mono',monospace;}
.chip-row{display:flex;gap:6px;margin-bottom:12px;}
.chip{padding:7px 14px;border-radius:20px;border:none;font-family:'DM Sans',sans-serif;font-size:12px;font-weight:700;cursor:pointer;}
.con{background:#1A3D2B;color:#C9A84C;}.coff{background:#F5F0E8;color:#7A9080;}
.pbar{height:6px;background:#F5F0E8;border-radius:4px;overflow:hidden;margin-top:4px;}
.pbfill{height:100%;border-radius:4px;}
.tdn{color:#1A6B2F;font-weight:700;}.tup{color:#C0392B;font-weight:700;}
.minibar{display:flex;gap:3px;align-items:flex-end;height:44px;}
.mbar{flex:1;border-radius:3px 3px 0 0;min-height:4px;}
.invcode{font-family:'DM Mono',monospace;font-size:30px;font-weight:500;color:#C9A84C;letter-spacing:4px;text-align:center;margin:10px 0;}
::-webkit-scrollbar{width:0;}
.ptitle{font-size:22px;font-weight:700;color:#1A3D2B;margin-bottom:13px;}
.live-board{background:#1A3D2B;border-radius:16px;overflow:hidden;margin-bottom:12px;}
.live-board-hdr{padding:10px 16px 8px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(255,255,255,.08);}
.live-row-inner{display:flex;align-items:center;gap:12px;padding:13px 16px;border-bottom:1px solid rgba(255,255,255,.07);cursor:pointer;}
.live-row:last-child .live-row-inner{border-bottom:none;}
.live-rank{font-family:'DM Mono',monospace;font-size:13px;color:rgba(255,255,255,.3);width:22px;text-align:center;flex-shrink:0;}
.lr1{color:#C9A84C;font-weight:700;}.lr2{color:rgba(201,168,76,.7);font-weight:700;}.lr3{color:rgba(201,168,76,.5);font-weight:700;}
.live-name{color:#fff;font-weight:600;font-size:14px;}
.live-detail{color:rgba(255,255,255,.4);font-size:11px;margin-top:1px;}
.live-score{margin-left:auto;text-align:right;flex-shrink:0;}
.live-vp{font-family:'DM Mono',monospace;font-size:24px;font-weight:500;line-height:1;}
.live-sub{font-size:10px;color:rgba(255,255,255,.4);margin-top:2px;}
.su{color:#4CAF50;}.so{color:#FF6B6B;}.se{color:#fff;}
.live-prog{height:3px;background:rgba(255,255,255,.1);margin:0 16px;}
.live-prog-fill{height:100%;background:linear-gradient(90deg,#C9A84C,#F0D878);border-radius:2px;}
.live-expanded{background:rgba(0,0,0,.2);padding:12px 16px;}
.hdot{width:7px;height:7px;border-radius:50%;display:inline-block;}
.hd-eagle{background:#1A3D2B;}.hd-birdie{background:#C9A84C;}.hd-par{background:#EDE8DF;border:1px solid #C5BEB3;}
.hd-bogey{background:#FDEBD0;}.hd-double{background:#FADBD8;}.hd-worse{background:#C0392B;}
.hd-pending{background:rgba(255,255,255,.15);}
`;

// ── HELPERS ───────────────────────────────────────────────────
function scClass(score, par) {
  if (score === null) return "par";
  const d = score - par;
  if (d <= -2) return "eagle"; if (d === -1) return "birdie"; if (d === 0) return "par";
  if (d === 1) return "bogey"; if (d === 2) return "dbl"; return "worse";
}
function dotClass(score, par) {
  if (score === null) return "hdot hd-pending";
  const d = score - par;
  if (d <= -2) return "hdot hd-eagle"; if (d === -1) return "hdot hd-birdie"; if (d === 0) return "hdot hd-par";
  if (d === 1) return "hdot hd-bogey"; if (d === 2) return "hdot hd-double"; return "hdot hd-worse";
}
function fmtD(d) { if (d === 0) return "E"; return d > 0 ? `+${d}` : `${d}`; }

// ── HOME ──────────────────────────────────────────────────────
function HomeScreen({ players, goScore, goLive, goLeagues, themeIdx, setThemeIdx }) {
  const leader = [...players].filter(p => p.netAvg).sort((a, b) => a.netAvg - b.netAvg)[0];
  return (
    <div>
      <div className="cdark">
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10}}>
          <span className="wbadge">Week 7</span>
          <div style={{display:"flex",alignItems:"center",gap:6}}><span className="ldot"/><span style={{color:"#C9A84C",fontSize:11,fontWeight:700}}>LIVE NOW</span></div>
        </div>
        <div style={{color:"#fff",fontSize:18,fontWeight:700,marginBottom:1}}>{COURSE.name}</div>
        <div style={{color:"#7A9080",fontSize:11,marginBottom:3}}>{COURSE.city} · Par {COURSE.par} · {COURSE.totalYds.toLocaleString()} yds</div>
        <div style={{color:"#7A9080",fontSize:11,marginBottom:14}}>Rating {COURSE.rating} · Slope {COURSE.slope} · {players.length} players</div>
        <div style={{display:"flex",gap:8}}>
          <button className="btn bgold" style={{flex:2,fontSize:14}} onClick={goScore}>⛳ My Scorecard</button>
          <button className="btn" style={{flex:1,background:"rgba(255,255,255,.1)",color:"#fff",fontSize:13}} onClick={goLive}>👁 Live</button>
        </div>
      </div>

      {leader && (
        <div className="card" style={{display:"flex",alignItems:"center",gap:12,padding:"13px 15px"}}>
          <div className="ava" style={{background:leader.color,width:44,height:44,fontSize:15}}>{leader.initials}</div>
          <div style={{flex:1}}>
            <div style={{fontSize:10,color:"#7A9080",textTransform:"uppercase",letterSpacing:".6px",fontWeight:700,marginBottom:2}}>Season Net Leader</div>
            <div style={{fontWeight:700,fontSize:15}}>{leader.name}</div>
            <div style={{fontSize:11,color:"#7A9080"}}>HCP {leader.hcpIndex} · {leader.roundCount} rounds</div>
          </div>
          <div style={{textAlign:"right"}}>
            <div style={{fontFamily:"'DM Mono',monospace",fontSize:22,fontWeight:500,color:"#C9A84C"}}>{leader.netAvg}</div>
            <div style={{fontSize:10,color:"#7A9080",textTransform:"uppercase"}}>avg net</div>
          </div>
        </div>
      )}

      <div className="pills">
        {[{v:"7",l:"Rounds"},{v:players.length,l:"Players"},{v:"19",l:"Wks Left"},{v:COURSE.par,l:"Par"}].map(s => (
          <div key={s.l} className="pill"><span className="pval">{s.v}</span><span className="plbl">{s.l}</span></div>
        ))}
      </div>

      <p className="slbl">How Net Scoring Works</p>
      <div className="card" style={{background:"#F5F0E8"}}>
        <div style={{fontFamily:"'DM Mono',monospace",fontSize:11,color:"#7A9080",lineHeight:1.8}}>
          Course HCP = Index × (Slope÷113) + (Rating−Par){"\n"}
          Net Score  = Gross − Course Handicap{"\n"}
          Leaderboard ranks by Net Score
        </div>
        <div style={{fontSize:12,color:"#1A3D2B",marginTop:10,lineHeight:1.6}}>
          Your gross strokes are always recorded as-is. Handicap strokes are subtracted at the end so every player competes on equal footing.
        </div>
      </div>

      <div className="card" style={{display:"flex",alignItems:"center",gap:12,cursor:"pointer",background:"#F5F0E8"}} onClick={goLeagues}>
        <div style={{fontSize:20}}>🏆</div>
        <div style={{flex:1}}>
          <div style={{fontWeight:700,fontSize:14,color:"#2C5F3E"}}>Wednesday Night League</div>
          <div style={{fontSize:12,color:"#7A9080"}}>City Park GC · Season 2025</div>
        </div>
        <span style={{color:"#7A9080",fontSize:20}}>›</span>
      </div>
      <p className="slbl">App Theme</p>
      <ThemeSwatch themes={THEMES} current={themeIdx} onChange={setThemeIdx}/>
    </div>
  );
}

// ── LIVE SCORING ──────────────────────────────────────────────
function LiveScreen({ players }) {
  const [mode, setMode] = useState("net");
  const [expanded, setExpanded] = useState(null);
  const [liveScores] = useState(() => Object.fromEntries(players.map(p => [p.id, genLiveScores(p)])));

  function getStats(p) {
    const sc = liveScores[p.id];
    let gross = 0, played = 0, vsPar = 0;
    COURSE.holes.forEach(h => {
      if (sc[h.h] !== null) { gross += sc[h.h]; vsPar += sc[h.h] - h.par; played++; }
    });
    const hcpUsed = Math.round((p.courseHcp || 0) * (played / 18));
    const net = gross - hcpUsed;
    const parSoFar = COURSE.holes.slice(0, played).reduce((a, h) => a + h.par, 0);
    return { gross, net, played, vsPar, netVsPar: net - parSoFar };
  }

  const ranked = [...players].map(p => ({ p, s: getStats(p) }))
    .sort((a, b) => mode === "net" ? a.s.netVsPar - b.s.netVsPar : a.s.vsPar - b.s.vsPar);

  const rankCls = i => i === 0 ? "live-rank lr1" : i === 1 ? "live-rank lr2" : i === 2 ? "live-rank lr3" : "live-rank";
  const vpCls = vp => vp < 0 ? "live-vp su" : vp > 0 ? "live-vp so" : "live-vp se";

  return (
    <div>
      <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:12}}>
        <span className="ldot"/>
        <span style={{fontSize:12,fontWeight:700,color:"#2C5F3E"}}>LIVE · Wk 7 · City Park GC</span>
        <div style={{marginLeft:"auto",display:"flex",gap:6}}>
          <button className={`chip ${mode==="net"?"con":"coff"}`} style={{padding:"5px 10px",fontSize:11}} onClick={() => setMode("net")}>Net</button>
          <button className={`chip ${mode==="gross"?"con":"coff"}`} style={{padding:"5px 10px",fontSize:11}} onClick={() => setMode("gross")}>Gross</button>
        </div>
      </div>

      <div className="live-board">
        <div className="live-board-hdr">
          <span style={{color:"rgba(255,255,255,.4)",fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:".8px"}}>Player</span>
          <span style={{color:"rgba(255,255,255,.4)",fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:".8px"}}>Score</span>
        </div>
        {ranked.map(({ p, s }, i) => {
          const vp = mode === "net" ? s.netVsPar : s.vsPar;
          const scoreShow = mode === "net" ? s.net : s.gross;
          const done = s.played === 18;
          const isExp = expanded === p.id;
          const scores = liveScores[p.id];
          return (
            <div key={p.id} className="live-row">
              <div className="live-row-inner" onClick={() => setExpanded(isExp ? null : p.id)}>
                <span className={rankCls(i)}>{i + 1}</span>
                <div className="ava" style={{background:p.color,width:36,height:36}}>{p.initials}</div>
                <div style={{flex:1}}>
                  <div className="live-name">{p.name}</div>
                  <div className="live-detail">
                    {done ? <span className="tag tg" style={{fontSize:9}}>F</span> : `Thru ${s.played}`}
                    {" · HCP "}{p.courseHcp}
                  </div>
                  <div style={{display:"flex",gap:2,marginTop:5,flexWrap:"wrap"}}>
                    {COURSE.holes.map(h => (
                      <span key={h.h} className={dotClass(scores[h.h], h.par)}/>
                    ))}
                  </div>
                </div>
                <div className="live-score">
                  <div className={vpCls(vp)}>{fmtD(vp)}</div>
                  <div className="live-sub">{scoreShow} {mode}</div>
                </div>
              </div>
              <div className="live-prog">
                <div className="live-prog-fill" style={{width:`${(s.played/18)*100}%`}}/>
              </div>
              {isExp && (
                <div className="live-expanded">
                  <div style={{fontSize:10,color:"rgba(255,255,255,.4)",fontWeight:700,textTransform:"uppercase",letterSpacing:".6px",marginBottom:8}}>Hole by Hole</div>
                  <div style={{display:"grid",gridTemplateColumns:"repeat(9,1fr)",gap:3}}>
                    {COURSE.holes.map(h => {
                      const sv = scores[h.h];
                      return (
                        <div key={h.h} style={{textAlign:"center"}}>
                          <div style={{fontSize:8,color:"rgba(255,255,255,.3)",marginBottom:2}}>{h.h}</div>
                          {sv !== null
                            ? <span className={`sb ${scClass(sv, h.par)}`} style={{width:22,height:22,fontSize:11}}>{sv}</span>
                            : <span style={{width:22,height:22,display:"inline-flex",alignItems:"center",justifyContent:"center",background:"rgba(255,255,255,.07)",borderRadius:5,fontSize:9,color:"rgba(255,255,255,.2)"}}>—</span>
                          }
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="card">
        <div style={{fontSize:11,fontWeight:700,marginBottom:8}}>Dot Key</div>
        <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
          {[["hd-eagle","Eagle"],["hd-birdie","Birdie"],["hd-par","Par"],["hd-bogey","Bogey"],["hd-double","Double"],["hd-pending","Pending"]].map(([cls, lbl]) => (
            <div key={lbl} style={{display:"flex",alignItems:"center",gap:5}}>
              <span className={`hdot ${cls}`} style={{width:10,height:10}}/>
              <span style={{fontSize:11,color:"#7A9080"}}>{lbl}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── SCORECARD ─────────────────────────────────────────────────
function ScorecardScreen({ player }) {
  const ch = player.courseHcp || 0;
  const [scores, setScores] = useState(() => Object.fromEntries(COURSE.holes.map(h => [h.h, h.par])));
  const [done, setDone] = useState(false);
  const adj = (hole, d) => setScores(s => ({ ...s, [hole]: Math.max(1, s[hole] + d) }));
  const gross = Object.values(scores).reduce((a, b) => a + b, 0);
  const vsPar = gross - COURSE.par;
  const net = gross - ch;
  const netVsPar = net - COURSE.par;
  const front = COURSE.holes.slice(0, 9).reduce((a, h) => a + scores[h.h], 0);
  const back = COURSE.holes.slice(9).reduce((a, h) => a + scores[h.h], 0);
  const diff = calcScoreDiff(gross, COURSE.rating, COURSE.slope);
  const strokeHoles = new Set(COURSE.holes.filter(h => h.si <= ch).map(h => h.h));
  const newIdx = calcHcpIndex([...player.diffs, diff]);

  if (done) {
    return (
      <div>
        <div className="cdark" style={{textAlign:"center",padding:"26px 18px",marginBottom:13}}>
          <div style={{fontSize:36,marginBottom:8}}>🏌️</div>
          <div style={{color:"#C9A84C",fontSize:19,fontWeight:700,marginBottom:4}}>Round Submitted!</div>
          <div style={{color:"#7A9080",fontSize:12,marginBottom:18}}>City Park GC · Week 7</div>
          <div style={{display:"flex",gap:16,justifyContent:"center",alignItems:"flex-end"}}>
            <div>
              <div style={{fontFamily:"'DM Mono',monospace",fontSize:40,color:"#fff",lineHeight:1}}>{gross}</div>
              <div style={{fontSize:10,color:"#7A9080",textTransform:"uppercase",letterSpacing:".5px",marginTop:2}}>Gross ({fmtD(vsPar)})</div>
            </div>
            <div style={{width:1,height:44,background:"#2C5F3E"}}/>
            <div>
              <div style={{fontFamily:"'DM Mono',monospace",fontSize:40,color:"#C9A84C",lineHeight:1}}>{net}</div>
              <div style={{fontSize:10,color:"#7A9080",textTransform:"uppercase",letterSpacing:".5px",marginTop:2}}>Net ({fmtD(netVsPar)})</div>
            </div>
          </div>
        </div>
        <div className="card">
          <div style={{fontWeight:700,fontSize:14,marginBottom:10}}>Handicap Update</div>
          {[["Score Differential", diff],["Previous Index", player.hcpIndex]].map(([l, v]) => (
            <div key={l} style={{display:"flex",justifyContent:"space-between",padding:"5px 0",borderBottom:"1px solid #F5F0E8"}}>
              <span style={{fontSize:13,color:"#7A9080"}}>{l}</span>
              <span style={{fontFamily:"'DM Mono',monospace",fontSize:14}}>{v}</span>
            </div>
          ))}
          <div style={{display:"flex",justifyContent:"space-between",padding:"8px 0"}}>
            <span style={{fontSize:13,fontWeight:700}}>New Index</span>
            <span style={{fontFamily:"'DM Mono',monospace",fontSize:16,fontWeight:700,color:"#C9A84C"}}>{newIdx}</span>
          </div>
          <div style={{background:"#F5F0E8",borderRadius:10,padding:"10px 12px",marginTop:6}}>
            <div style={{fontFamily:"'DM Mono',monospace",fontSize:11,color:"#7A9080",lineHeight:1.75}}>
              Diff = (113÷{COURSE.slope}) × ({gross}−{COURSE.rating}) = {diff}{"\n"}
              New Index = avg best {Math.min(8, player.diffs.length + 1)} of {player.diffs.length + 1} × 0.96
            </div>
          </div>
        </div>
        <p className="slbl">Full Scorecard</p>
        <div className="card" style={{padding:0,overflow:"hidden"}}>
          <table style={{width:"100%",borderCollapse:"collapse",fontFamily:"'DM Mono',monospace",fontSize:11}}>
            <thead>
              <tr style={{background:"#1A3D2B"}}>
                {["Hole","Par","Yds","SI","Score","+/−"].map(h => (
                  <th key={h} style={{color:"#C9A84C",padding:"6px 3px",textAlign:"center",fontSize:9,fontWeight:700}}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COURSE.holes.map(h => {
                const sv = scores[h.h], d = sv - h.par;
                return (
                  <tr key={h.h} style={{background:h.h%2===0?"#FAFAFA":"#fff"}}>
                    <td style={{padding:"4px 3px",textAlign:"center",color:"#7A9080",fontSize:9}}>{h.h}</td>
                    <td style={{padding:"4px 3px",textAlign:"center"}}>{h.par}</td>
                    <td style={{padding:"4px 3px",textAlign:"center",color:"#7A9080",fontSize:9}}>{h.yds}</td>
                    <td style={{padding:"4px 3px",textAlign:"center",color:"#7A9080",fontSize:9}}>{h.si}{strokeHoles.has(h.h) ? "·" : ""}</td>
                    <td style={{padding:"4px 3px",textAlign:"center"}}>
                      <span className={`sb ${scClass(sv, h.par)}`} style={{width:24,height:24,fontSize:11}}>{sv}</span>
                    </td>
                    <td style={{padding:"4px 3px",textAlign:"center",color:d<0?"#1A6B2F":d>0?"#C0392B":"#7A9080",fontWeight:d!==0?700:400}}>{fmtD(d)}</td>
                  </tr>
                );
              })}
              <tr style={{background:"#F5F0E8"}}>
                <td colSpan={4} style={{padding:"6px 3px",textAlign:"center",fontSize:10,fontWeight:700}}>GROSS</td>
                <td style={{padding:"6px 3px",textAlign:"center",fontSize:14,fontWeight:700}}>{gross}</td>
                <td style={{padding:"6px 3px",textAlign:"center",fontSize:13,fontWeight:700,color:vsPar<0?"#1A6B2F":vsPar>0?"#C0392B":"#1A3D2B"}}>{fmtD(vsPar)}</td>
              </tr>
              <tr style={{background:"#FEF3CD"}}>
                <td colSpan={4} style={{padding:"6px 3px",textAlign:"center",fontSize:10,fontWeight:700,color:"#7D5E0B"}}>NET (−{ch})</td>
                <td style={{padding:"6px 3px",textAlign:"center",fontSize:14,fontWeight:700,color:"#C9A84C"}}>{net}</td>
                <td style={{padding:"6px 3px",textAlign:"center",fontSize:13,fontWeight:700,color:netVsPar<0?"#1A6B2F":netVsPar>0?"#C0392B":"#1A3D2B"}}>{fmtD(netVsPar)}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div style={{marginTop:10}}><button className="btn boutline" onClick={() => setDone(false)}>Edit Scores</button></div>
      </div>
    );
  }

  return (
    <div>
      <div className="card" style={{padding:"11px 13px",marginBottom:4}}>
        <div style={{display:"flex",gap:4,justifyContent:"space-between"}}>
          {[
            {l:"Gross",v:gross},
            {l:"vs Par",v:fmtD(vsPar),c:vsPar<0?"#1A6B2F":vsPar>0?"#C0392B":"#1A3D2B"},
            {l:`Net (−${ch})`,v:net,c:"#C9A84C"},
            {l:"Front",v:front},
            {l:"Back",v:back},
          ].map(s => (
            <div key={s.l} style={{textAlign:"center",flex:1}}>
              <div style={{fontFamily:"'DM Mono',monospace",fontSize:15,fontWeight:500,color:s.c||"#1A3D2B"}}>{s.v}</div>
              <div style={{fontSize:8,color:"#7A9080",textTransform:"uppercase",letterSpacing:".3px",fontWeight:700}}>{s.l}</div>
            </div>
          ))}
        </div>
      </div>
      <div style={{fontSize:11,color:"#7A9080",textAlign:"center",marginBottom:11}}>
        City Park GC · Course HCP {ch} · · = stroke hole
      </div>
      {["Front 9", "Back 9"].map((label, half) => (
        <div key={label}>
          <p className="slbl">{label}</p>
          <div className="card">
            {COURSE.holes.slice(half * 9, (half + 1) * 9).map(h => (
              <div key={h.h} className="hrow">
                <div className="hinfo">
                  <span className="hnum">Hole {h.h}{strokeHoles.has(h.h) ? " ·" : ""}</span>
                  <span className="hpary">Par {h.par} · {h.yds} yds · SI {h.si}</span>
                </div>
                <div className="stepper">
                  <button className="stbtn" onClick={() => adj(h.h, -1)}>−</button>
                  <span className={`sb ${scClass(scores[h.h], h.par)}`} style={{width:36,height:36,fontSize:15}}>{scores[h.h]}</span>
                  <button className="stbtn" onClick={() => adj(h.h, +1)}>+</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
      <button className="btn bgold" style={{marginTop:6}} onClick={() => setDone(true)}>
        Submit · {gross} gross / {net} net ({fmtD(netVsPar)})
      </button>
    </div>
  );
}

// ── SEASON ────────────────────────────────────────────────────
function SeasonScreen({ players }) {
  const [mode, setMode] = useState("net");
  const ranked = [...players].sort((a, b) => mode === "net" ? (a.netAvg || 99) - (b.netAvg || 99) : a.avg - b.avg);
  return (
    <div>
      <div className="chip-row">
        <button className={`chip ${mode==="net"?"con":"coff"}`} onClick={() => setMode("net")}>Net</button>
        <button className={`chip ${mode==="gross"?"con":"coff"}`} onClick={() => setMode("gross")}>Gross</button>
      </div>
      <div className="card" style={{padding:"0 15px"}}>
        {ranked.map((p, i) => {
          const val = mode === "net" ? p.netAvg : p.avg;
          const vp = Math.round((mode === "net" ? (p.netAvg || COURSE.par) : p.avg) - COURSE.par);
          return (
            <div key={p.id} style={{display:"flex",alignItems:"center",gap:10,padding:"11px 0",borderBottom:"1px solid #F5F0E8"}}>
              <span style={{fontFamily:"'DM Mono',monospace",fontSize:12,color:i<3?"#C9A84C":"#7A9080",fontWeight:i<3?700:400,width:18,textAlign:"center"}}>{i+1}</span>
              <div className="ava" style={{background:p.color,width:35,height:35}}>{p.initials}</div>
              <div style={{flex:1}}>
                <div style={{fontWeight:600,fontSize:14}}>{p.name}</div>
                <div style={{fontSize:11,color:"#7A9080"}}>HCP {p.hcpIndex} · {p.roundCount} rounds · best {p.best}</div>
              </div>
              <div style={{textAlign:"right"}}>
                <div style={{fontFamily:"'DM Mono',monospace",fontSize:18,fontWeight:500,color:vp<0?"#1A6B2F":vp>0?"#C0392B":"#1A3D2B"}}>{fmtD(vp)}</div>
                <div style={{fontSize:10,color:"#7A9080"}}>{val} avg</div>
              </div>
            </div>
          );
        })}
      </div>
      <p className="slbl">Handicap Trends</p>
      <div className="card">
        {players.map(p => (
          <div key={p.id} style={{display:"flex",alignItems:"center",gap:10,padding:"8px 0",borderBottom:"1px solid #F5F0E8"}}>
            <div className="ava" style={{background:p.color,width:30,height:30,fontSize:11}}>{p.initials}</div>
            <div style={{flex:1}}>
              <div style={{fontWeight:600,fontSize:13}}>{p.name}</div>
              <div className="pbar"><div className="pbfill" style={{width:`${Math.min(100,(p.hcpIndex/40)*100)}%`,background:p.color}}/></div>
            </div>
            <div style={{textAlign:"right"}}>
              <div style={{fontFamily:"'DM Mono',monospace",fontSize:15,fontWeight:500}}>{p.hcpIndex}</div>
              <div style={{fontSize:10,fontWeight:700}} className={p.trend < 0 ? "tdn" : "tup"}>{p.trend < 0 ? "▼" : "▲"} {Math.abs(p.trend)}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── LEAGUES ───────────────────────────────────────────────────
function LeaguesScreen() {
  const [view, setView] = useState("list");
  const back = () => setView("list");

  if (view === "create") return (
    <div>
      <button onClick={back} style={{background:"none",border:"none",color:"#7A9080",fontSize:14,cursor:"pointer",marginBottom:13}}>← Back</button>
      <div className="ptitle">Create a League</div>
      <div className="card">
        <div className="ig"><label className="ilbl">League Name</label><input className="inp" defaultValue="Buddy Bowl 2025"/></div>
        <div className="ig"><label className="ilbl">Format</label>
          <select className="inp">
            <option>Season League (one course, full year)</option>
            <option>Tournament (one round)</option>
            <option>Multi-course Season</option>
          </select>
        </div>
        <div className="ig"><label className="ilbl">Home Course</label><input className="inp" defaultValue="City Park Golf Course, Denver CO"/></div>
        <div className="ig"><label className="ilbl">Scoring</label>
          <select className="inp">
            <option>Net Stroke Play (WHS Handicap)</option>
            <option>Gross Stroke Play</option>
            <option>Stableford</option>
          </select>
        </div>
        <div style={{display:"flex",gap:8,marginBottom:13}}>
          <div style={{flex:1}}><label className="ilbl">Start</label><input className="inp" type="date" defaultValue="2025-04-01"/></div>
          <div style={{flex:1}}><label className="ilbl">End</label><input className="inp" type="date" defaultValue="2025-10-31"/></div>
        </div>
        <button className="btn bgold" onClick={() => setView("invite")}>Create &amp; Get Invite →</button>
      </div>
    </div>
  );

  if (view === "invite") return (
    <div>
      <button onClick={back} style={{background:"none",border:"none",color:"#7A9080",fontSize:14,cursor:"pointer",marginBottom:13}}>← Back</button>
      <div className="ptitle">League Created 🎉</div>
      <div className="cdark">
        <div style={{color:"#7A9080",fontSize:10,textTransform:"uppercase",letterSpacing:".8px",marginBottom:2}}>Invite Code</div>
        <div className="invcode">GG-4F2K</div>
        <div style={{color:"#7A9080",fontSize:12,textAlign:"center",marginBottom:14}}>Share with your friends</div>
        <div style={{background:"rgba(255,255,255,.1)",borderRadius:10,padding:"11px 13px",marginBottom:12}}>
          <div style={{fontSize:10,color:"#7A9080",marginBottom:3}}>Invite Link</div>
          <div style={{fontFamily:"'DM Mono',monospace",fontSize:12,color:"#C9A84C",wordBreak:"break-all"}}>gimmegolf.app/join/GG-4F2K</div>
        </div>
        <button className="btn bgold" style={{fontSize:14}}>📤 Share Link</button>
      </div>
    </div>
  );

  if (view === "join") return (
    <div>
      <button onClick={back} style={{background:"none",border:"none",color:"#7A9080",fontSize:14,cursor:"pointer",marginBottom:13}}>← Back</button>
      <div className="ptitle">Join a League</div>
      <div className="card">
        <div className="ig"><label className="ilbl">Invite Code</label>
          <input className="inp" placeholder="e.g. GG-4F2K" style={{textTransform:"uppercase",letterSpacing:"3px",fontSize:22,textAlign:"center",fontFamily:"'DM Mono',monospace"}}/>
        </div>
        <button className="btn bgold">Join League →</button>
      </div>
    </div>
  );

  return (
    <div>
      <div style={{display:"flex",gap:8,marginBottom:12}}>
        <button className="btn bgold bsm" style={{flex:1}} onClick={() => setView("create")}>＋ Create</button>
        <button className="btn boutline bsm" style={{flex:1}} onClick={() => setView("join")}>Join League</button>
      </div>
      <div className="card">
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10}}>
          <div>
            <div style={{fontWeight:700,fontSize:15}}>Wednesday Night League</div>
            <div style={{fontSize:12,color:"#7A9080",marginTop:1}}>City Park GC · Season 2025</div>
          </div>
          <span className="tag tg">Active</span>
        </div>
        <div className="pills" style={{marginBottom:10}}>
          {[{v:"16",l:"Players"},{v:"7",l:"Rounds"},{v:"19",l:"Wks Left"}].map(s => (
            <div key={s.l} className="pill"><span className="pval" style={{fontSize:17}}>{s.v}</span><span className="plbl">{s.l}</span></div>
          ))}
        </div>
        <div style={{fontSize:12,color:"#7A9080",marginBottom:10}}>Net Stroke Play · WHS Handicap · Every Wednesday</div>
        <div style={{display:"flex",gap:8}}>
          <button className="btn boutline bsm" style={{flex:1}}>Leaderboard</button>
          <button className="btn bcream bsm" style={{flex:1,fontFamily:"'DM Mono',monospace",letterSpacing:"1px",fontSize:12}}>WED-2025</button>
        </div>
      </div>
      <div className="card">
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:6}}>
          <div>
            <div style={{fontWeight:700,fontSize:15}}>Guys Weekend Classic</div>
            <div style={{fontSize:12,color:"#7A9080",marginTop:1}}>Lakeside Links · Tournament</div>
          </div>
          <span className="tag ty">Upcoming</span>
        </div>
        <div style={{fontSize:12,color:"#7A9080"}}>Aug 16–17 · 8 players · 36 holes</div>
      </div>
      <p className="slbl">How Leagues Work</p>
      <div className="card" style={{background:"#F5F0E8"}}>
        {[
          ["🏆","Season leagues run all year on one course with rolling WHS handicaps"],
          ["⛳","Tournament mode: live scoring, net & gross leaderboards"],
          ["🔗","Share an invite code or link — friends join in one tap"],
          ["📊","Handicap updates automatically after every submitted round"],
        ].map(([icon, txt], i) => (
          <div key={i} style={{display:"flex",gap:11,alignItems:"flex-start",padding:"8px 0",borderBottom:i<3?"1px solid #ddd":"none"}}>
            <span style={{fontSize:17,flexShrink:0}}>{icon}</span>
            <span style={{fontSize:13,color:"#1A3D2B",lineHeight:1.5}}>{txt}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── PLAYERS ───────────────────────────────────────────────────
function PlayersScreen({ players }) {
  const [sel, setSel] = useState(null);

  if (sel) {
    const p = sel;
    const diffs = p.diffs;
    const minD = Math.min(...diffs), maxD = Math.max(...diffs), range = (maxD - minD) || 1;
    return (
      <div>
        <button onClick={() => setSel(null)} style={{background:"none",border:"none",color:"#7A9080",fontSize:14,cursor:"pointer",marginBottom:12}}>← Players</button>
        <div className="cdark" style={{padding:"20px 16px",marginBottom:13}}>
          <div style={{display:"flex",alignItems:"center",gap:13,marginBottom:16}}>
            <div className="ava" style={{background:p.color,width:52,height:52,fontSize:19}}>{p.initials}</div>
            <div>
              <div style={{color:"#fff",fontSize:19,fontWeight:700}}>{p.name}</div>
              <div style={{color:"#7A9080",fontSize:12,marginTop:2}}>{p.roundCount} rounds this season</div>
            </div>
          </div>
          <div style={{display:"flex",gap:7}}>
            {[{l:"HCP Index",v:p.hcpIndex},{l:"Course HCP",v:p.courseHcp},{l:"Best Round",v:p.best},{l:"Avg Gross",v:p.avg}].map(s => (
              <div key={s.l} style={{flex:1,background:"rgba(255,255,255,.1)",borderRadius:9,padding:"9px 5px",textAlign:"center"}}>
                <div style={{fontFamily:"'DM Mono',monospace",fontSize:16,color:"#fff",fontWeight:500}}>{s.v}</div>
                <div style={{fontSize:8,color:"#7A9080",textTransform:"uppercase",letterSpacing:".3px",fontWeight:700,marginTop:2}}>{s.l}</div>
              </div>
            ))}
          </div>
        </div>
        <p className="slbl">Handicap Index Trend</p>
        <div className="card">
          <div className="minibar">
            {diffs.map((d, i) => (
              <div key={i} className="mbar" style={{height:`${8+((maxD-d)/range)*36}px`,background:i===diffs.length-1?"#C9A84C":"#2C5F3E",opacity:0.35+(i/diffs.length)*0.65}}/>
            ))}
          </div>
          <div style={{display:"flex",justifyContent:"space-between",marginTop:5,fontSize:10,color:"#7A9080"}}>
            <span>Oldest</span>
            <span>Current: <strong style={{color:"#1A3D2B"}}>{p.hcpIndex}</strong>{" "}
              <span className={p.trend < 0 ? "tdn" : "tup"}>{p.trend < 0 ? "▼" : "▲"} {Math.abs(p.trend)}</span>
            </span>
          </div>
        </div>
        <p className="slbl">Recent Rounds</p>
        <div className="card">
          {p.rounds.slice(-5).reverse().map((g, i) => {
            const net = g - p.courseHcp, vp = net - COURSE.par;
            return (
              <div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 0",borderBottom:i<4?"1px solid #F5F0E8":"none"}}>
                <span style={{fontSize:13,color:"#7A9080"}}>Round {p.roundCount - i}</span>
                <div style={{display:"flex",gap:12,alignItems:"center"}}>
                  <span style={{fontSize:13}}>{g} <span style={{color:"#7A9080",fontSize:10}}>gross</span></span>
                  <span style={{fontFamily:"'DM Mono',monospace",fontSize:14,fontWeight:600,color:"#C9A84C"}}>{net} <span style={{color:"#7A9080",fontSize:10}}>net</span></span>
                  <span style={{fontSize:12,fontWeight:700,color:vp<0?"#1A6B2F":vp>0?"#C0392B":"#7A9080"}}>{fmtD(vp)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:11}}>
        <span style={{fontSize:13,color:"#7A9080"}}>{players.length} players</span>
        <button className="btn boutline bsm">+ Add</button>
      </div>
      <div className="card" style={{padding:"0 15px"}}>
        {players.map((p, i) => (
          <div key={p.id} style={{display:"flex",alignItems:"center",gap:10,padding:"11px 0",borderBottom:"1px solid #F5F0E8",cursor:"pointer"}} onClick={() => setSel(p)}>
            <span style={{fontFamily:"'DM Mono',monospace",fontSize:12,color:i<3?"#C9A84C":"#7A9080",fontWeight:i<3?700:400,width:18,textAlign:"center"}}>{i+1}</span>
            <div className="ava" style={{background:p.color,width:35,height:35}}>{p.initials}</div>
            <div style={{flex:1}}>
              <div style={{fontWeight:600,fontSize:14}}>{p.name}</div>
              <div style={{fontSize:11,color:"#7A9080"}}>
                Index {p.hcpIndex} · HCP {p.courseHcp}{" "}
                <span className={p.trend < 0 ? "tdn" : "tup"}>{p.trend < 0 ? "▼" : "▲"}{Math.abs(p.trend)}</span>
              </div>
            </div>
            <div style={{display:"flex",alignItems:"center",gap:7}}>
              <div style={{textAlign:"right"}}>
                <div style={{fontFamily:"'DM Mono',monospace",fontSize:16}}>{p.avg}</div>
                <div style={{fontSize:8,color:"#7A9080",textTransform:"uppercase",fontWeight:700}}>avg</div>
              </div>
              <span style={{color:"#7A9080",fontSize:18}}>›</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}


// ── LOGO OPTIONS ─────────────────────────────────────────────
const LOGOS = [
  (onPress) => (
    <div onClick={onPress} style={{cursor:'pointer',lineHeight:1}}>
      <div style={{fontFamily:"'Bebas Neue',sans-serif",letterSpacing:'2px',lineHeight:.88,display:'flex',alignItems:'baseline',gap:5}}>
        <span style={{fontSize:36,color:'#C9A84C',textShadow:'0 0 30px rgba(201,168,76,.3)'}}>GIMME</span>
        <span style={{fontSize:36,color:'#fff',opacity:.88}}>GOLF</span>
      </div>
      <div style={{display:'flex',alignItems:'center',gap:6,marginTop:5}}>
        <div style={{height:'1.5px',width:28,background:'linear-gradient(90deg,#C9A84C,rgba(201,168,76,0))',borderRadius:2}}/>
        <span style={{fontFamily:"'DM Mono',monospace",fontSize:8,color:'rgba(201,168,76,.5)',letterSpacing:'2.5px',textTransform:'uppercase'}}>WED NIGHT LEAGUE</span>
      </div>
    </div>
  ),
];

function LogoDisplay({ idx, onPress }) {
  return (
    <div>
      {LOGOS[idx](onPress)}
      
    </div>
  );
}


// ── THEMES ───────────────────────────────────────────────────
// Each theme patches the CSS body/card/header/nav colors
const THEMES = [
  {
    name: "Fairway",
    desc: "Classic deep green & gold",
    preview: ["#1A3D2B","#C9A84C","#EDE8DF"],
    bg:      "#EDE8DF",
    hdr:     "#1A3D2B",
    nav:     "#1A3D2B",
    card:    "#FFFFFF",
    cdark:   "#1A3D2B",
    accent:  "#C9A84C",
    text:    "#1A3D2B",
    muted:   "#7A9080",
    pill:    "#F5F0E8",
    border:  "#2C5F3E",
  },
  {
    name: "Dusk",
    desc: "Slate navy & warm gold",
    preview: ["#1B2A45","#D4A843","#E8E4DA"],
    bg:      "#E8E4DA",
    hdr:     "#1B2A45",
    nav:     "#1B2A45",
    card:    "#FFFFFF",
    cdark:   "#1B2A45",
    accent:  "#D4A843",
    text:    "#1B2A45",
    muted:   "#7A85A0",
    pill:    "#EDEAE2",
    border:  "#2E4070",
  },
  {
    name: "Scorched",
    desc: "Burnt orange & near-black",
    preview: ["#1A1A18","#D4622A","#F0EBE0"],
    bg:      "#F0EBE0",
    hdr:     "#1A1A18",
    nav:     "#1A1A18",
    card:    "#FFFFFF",
    cdark:   "#1A1A18",
    accent:  "#D4622A",
    text:    "#1A1A18",
    muted:   "#8A8070",
    pill:    "#EDE8DC",
    border:  "#2E2E2A",
  },
  {
    name: "Links",
    desc: "Warm sand & dark brown",
    preview: ["#2C1A0E","#C49A3C","#F5EDD8"],
    bg:      "#F5EDD8",
    hdr:     "#2C1A0E",
    nav:     "#2C1A0E",
    card:    "#FFFDF5",
    cdark:   "#2C1A0E",
    accent:  "#C49A3C",
    text:    "#2C1A0E",
    muted:   "#9A8060",
    pill:    "#EDE5CC",
    border:  "#4A2E18",
  },
];

function ThemeSwatch({ themes, current, onChange }) {
  return (
    <div style={{display:'flex',gap:10,marginBottom:14}}>
      {themes.map((t, i) => (
        <div key={t.name} onClick={() => onChange(i)}
          style={{flex:1,cursor:'pointer',borderRadius:12,overflow:'hidden',
            border: i===current ? `2px solid ${t.accent}` : '2px solid transparent',
            boxShadow: i===current ? `0 0 0 1px ${t.accent}` : 'none',
            transition:'all .2s'}}>
          {/* Color preview bar */}
          <div style={{display:'flex',height:32}}>
            {t.preview.map((c,j) => <div key={j} style={{flex:1,background:c}}/>)}
          </div>
          <div style={{background:'#fff',padding:'6px 6px 7px',textAlign:'center'}}>
            <div style={{fontSize:11,fontWeight:700,color:t.text}}>{t.name}</div>
            <div style={{fontSize:9,color:'#999',marginTop:1}}>{t.desc}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function buildThemeCSS(t) {
  return `
    body { background: ${t.bg} !important; color: ${t.text} !important; }
    .hdr { background: ${t.hdr} !important; }
    .bnav { background: ${t.nav} !important; border-top-color: ${t.border} !important; }
    .cdark { background: ${t.cdark} !important; }
    .card { background: ${t.card} !important; }
    .pill { background: ${t.pill} !important; }
    .pval { color: ${t.text} !important; }
    .bgold { background: ${t.accent} !important; color: ${t.hdr} !important; }
    .bgold:active { filter: brightness(1.15); }
    .boutline { border-color: ${t.accent} !important; color: ${t.accent} !important; }
    .nb { color: ${t.muted} !important; }
    .nb.on { color: ${t.accent} !important; }
    .logo-picker-dot.active { background: ${t.accent} !important; }
    .lpill { background: rgba(0,0,0,.15) !important; border-color: rgba(255,255,255,.15) !important; color: ${t.accent} !important; }
    .live-board { background: ${t.cdark} !important; }
    .slbl { color: ${t.muted} !important; }
    .tg { background: #D5F0DC; color: #1A6B2F; }
    .ty { background: #FEF3CD; color: #7D5E0B; }
    .wbadge { background: ${t.cdark} !important; color: ${t.accent} !important; }
    .ldot { background: #27AE60 !important; }
    .live-prog-fill { background: linear-gradient(90deg,${t.accent},${t.accent}cc) !important; }
    .su { color: #4CAF50 !important; }
    .so { color: #FF6B6B !important; }
    .se { color: #fff !important; }
    .invcode { color: ${t.accent} !important; }
    .hbox { background: ${t.pill} !important; }
    .tdn { color: #1A6B2F !important; }
    .tup { color: #C0392B !important; }
    .bcream { background: ${t.pill} !important; }
  `;
}

// ── APP SHELL ─────────────────────────────────────────────────
const TABS = [
  { id:"home",    lbl:"Home",    icon:(on) => <svg viewBox="0 0 24 24" fill={on?"currentColor":"none"} stroke="currentColor" strokeWidth={on?0:1.8}><path d="M3 12L12 4l9 8"/><path d="M5 10v9a1 1 0 001 1h4v-4h4v4h4a1 1 0 001-1v-9" strokeLinejoin="round"/></svg> },
  { id:"live",    lbl:"Live",    icon:()   => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}><circle cx="12" cy="12" r="3" fill="currentColor"/><path d="M6.3 6.3a8 8 0 000 11.4M17.7 17.7a8 8 0 000-11.4" strokeLinecap="round"/><path d="M9.1 9.1a4 4 0 000 5.8M14.9 14.9a4 4 0 000-5.8" strokeLinecap="round"/></svg> },
  { id:"score",   lbl:"Score",   icon:()   => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 7h6M9 11h6M9 15h4" strokeLinecap="round"/></svg> },
  { id:"season",  lbl:"Season",  icon:(on) => <svg viewBox="0 0 24 24" fill={on?"currentColor":"none"} stroke="currentColor" strokeWidth={on?0:1.8}><rect x="3" y="10" width="4" height="11" rx="1"/><rect x="10" y="6" width="4" height="15" rx="1"/><rect x="17" y="3" width="4" height="18" rx="1"/></svg> },
  { id:"leagues", lbl:"Leagues", icon:(on) => <svg viewBox="0 0 24 24" fill={on?"currentColor":"none"} stroke="currentColor" strokeWidth={on?0:1.8}><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg> },
  { id:"players", lbl:"Players", icon:(on) => <svg viewBox="0 0 24 24" fill={on?"currentColor":"none"} stroke="currentColor" strokeWidth={on?0:1.8}><circle cx="9" cy="7" r="4"/><path d="M2 21v-2a4 4 0 014-4h6a4 4 0 014 4v2"/><path d="M16 3.13a4 4 0 010 7.75M22 21v-2a4 4 0 00-3-3.87" strokeLinecap="round"/></svg> },
];
const LABELS = { home:"Home", live:"Live Scoring", score:"My Scorecard", season:"Season", leagues:"Leagues", players:"Players" };

export default function GimmeGolf() {
  const [tab, setTab] = useState("home");
  const [logoIdx, setLogoIdx] = useState(0);
  const [themeIdx, setThemeIdx] = useState(0);
  const [players] = useState(() => buildPlayers(RAW));
  const me = players[0];

  const screens = {
    home:    <HomeScreen players={players} goScore={() => setTab("score")} goLive={() => setTab("live")} goLeagues={() => setTab("leagues")} themeIdx={themeIdx} setThemeIdx={setThemeIdx}/>,
    live:    <LiveScreen players={players}/>,
    score:   <ScorecardScreen player={me}/>,
    season:  <SeasonScreen players={players}/>,
    leagues: <LeaguesScreen/>,
    players: <PlayersScreen players={players}/>,
  };

  return (
    <>
      <style>{css}</style>
      <style>{buildThemeCSS(THEMES[themeIdx])}</style>
      <div className="app">
        <div className="hdr">
          <div className="hdr-row">
            <LogoDisplay idx={logoIdx} onPress={() => setLogoIdx(i => i)}/>
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <span className="lpill">Wed Night</span>
              <div style={{width:31,height:31,borderRadius:"50%",background:"#2C5F3E",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer"}}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#C9A84C" strokeWidth="2"><circle cx="12" cy="8" r="4"/><path d="M4 20v-2a8 8 0 0116 0v2"/></svg>
              </div>
            </div>
          </div>
        </div>
        <div className="content">
          <div className="ptitle">{LABELS[tab]}</div>
          {screens[tab]}
        </div>
        <nav className="bnav">
          {TABS.map(t => (
            <button key={t.id} className={`nb ${tab===t.id?"on":""}`} onClick={() => setTab(t.id)}>
              {t.icon(tab === t.id)}
              {t.lbl}
            </button>
          ))}
        </nav>
      </div>
    </>
  );
}
