import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { checkValidator } from "./checker.js";
import { PublicKey } from "@solana/web3.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const PORT = 3002;
const RPC_URL = process.env.SOLANA_RPC_URL ?? "https://api.mainnet-beta.solana.com";

const ALIASES: Record<string, string> = {
  dics: "CpNnGGhgVATJAbzHUXdrcGfpPiGuZyPka4QUmH7YgavX",
  luasol: "Lua1fxRRHCnjVAYdfGyv2GbUsRHGM2DN2wgpWuF2WSb",
};

function isValidPubkey(s: string): boolean {
  try {
    new PublicKey(s);
    return true;
  } catch {
    return false;
  }
}

const app = express();

app.use(express.static(path.join(__dirname, "..", "public")));

app.get("/", (_req, res) => {
  res.type("html").send(HTML_PAGE);
});

app.get("/api/check/:pubkey", async (req, res) => {
  const input = req.params.pubkey;
  const pubkey = ALIASES[input.toLowerCase()] ?? input;

  if (!isValidPubkey(pubkey)) {
    res.status(400).json({ error: "Invalid Solana public key" });
    return;
  }

  const startEpoch = req.query.start ? Number(req.query.start) : undefined;
  const endEpoch = req.query.end ? Number(req.query.end) : undefined;

  try {
    const result = await checkValidator(pubkey, RPC_URL, startEpoch, endEpoch);
    res.json(result);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    res.status(500).json({ error: msg });
  }
});

app.listen(PORT, () => {
  console.log(`BAM Rewards Checker running on http://localhost:${PORT}`);
});

const LSF_DONATION_WALLET = "LUa1tmkAeC4zoWh4veLdWbRD4McowhYLbjgJ1Z2EXZp";
const LSF_VALIDATOR_IDENTITY = "Lua1fxRRHCnjVAYdfGyv2GbUsRHGM2DN2wgpWuF2WSb";
const JITO_BAM_CLI_REPO = "https://github.com/jito-foundation/jito-bam-boost-cli";

const HTML_PAGE = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>BAM Rewards Checker | Lua Sol Foundation</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:'Inter',-apple-system,system-ui,sans-serif;background:#0c0a14;color:#d4d0e0;min-height:100vh;display:flex;flex-direction:column;align-items:center;padding:0 20px}

  /* Header */
  header{width:100%;max-width:800px;display:flex;align-items:center;justify-content:space-between;padding:24px 0;border-bottom:1px solid #1e1a2e}
  .logo{display:flex;align-items:center;gap:10px;text-decoration:none}
  .logo-icon{width:36px;height:36px;border-radius:10px;object-fit:contain}
  .logo-text{font-size:1rem;font-weight:700;color:#fff}
  .logo-text span{color:#F6E05E}
  .header-links{display:flex;gap:16px;align-items:center}
  .header-links a{color:#94a3b8;text-decoration:none;font-size:.8rem;transition:color .15s}
  .header-links a:hover{color:#F6E05E}
  .x-link{display:flex;align-items:center;gap:4px;padding:5px 12px;border:1px solid #2d2640;border-radius:20px;font-size:.8rem;color:#94a3b8;text-decoration:none;transition:all .15s}
  .x-link:hover{border-color:#6D28D9;color:#fff}

  /* Main content */
  main{width:100%;max-width:800px;padding:40px 0 20px}
  h1{font-size:2rem;font-weight:800;color:#fff;line-height:1.2}
  h1 em{font-style:normal;background:linear-gradient(135deg,#8B5CF6,#F6E05E);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text}
  .sub{color:#7c75a0;margin:8px 0 12px;font-size:.95rem;line-height:1.5}

  /* What is BAM */
  .explainer{background:#141020;border:1px solid #1e1a2e;border-radius:12px;padding:16px 20px;margin-bottom:28px;font-size:.85rem;line-height:1.6;color:#94a3b8}
  .explainer strong{color:#d4d0e0}

  /* Search */
  .search{display:flex;gap:8px;width:100%;margin-bottom:16px}
  input{flex:1;padding:14px 18px;border:1px solid #2d2640;border-radius:10px;background:#141020;color:#fff;font-size:.95rem;outline:none;transition:border-color .15s}
  input:focus{border-color:#6D28D9;box-shadow:0 0 0 3px rgba(109,40,217,.15)}
  input::placeholder{color:#4a4560}
  button{padding:14px 28px;border:none;border-radius:10px;background:linear-gradient(135deg,#6D28D9,#5B21B6);color:#fff;font-size:.95rem;font-weight:600;cursor:pointer;white-space:nowrap;transition:all .15s}
  button:hover{background:linear-gradient(135deg,#7C3AED,#6D28D9);transform:translateY(-1px)}
  button:disabled{opacity:.5;cursor:wait;transform:none}
  .shortcuts{display:flex;gap:8px;margin-bottom:32px}
  .chip{padding:6px 14px;border:1px solid #2d2640;border-radius:20px;background:#141020;color:#94a3b8;font-size:.8rem;cursor:pointer;transition:all .15s}
  .chip:hover{border-color:#6D28D9;color:#F6E05E}

  /* Results */
  #result{width:100%}
  .loading{text-align:center;color:#7c75a0;padding:40px}
  .loading .spinner{display:inline-block;width:24px;height:24px;border:3px solid #2d2640;border-top-color:#6D28D9;border-radius:50%;animation:spin .8s linear infinite;margin-bottom:12px}
  @keyframes spin{to{transform:rotate(360deg)}}
  .error{background:#1a0f15;border:1px solid #4a1525;border-radius:10px;padding:16px;color:#f87171}
  .card{background:#141020;border:1px solid #1e1a2e;border-radius:14px;padding:24px;margin-bottom:16px}
  .card h2{font-size:1.1rem;margin-bottom:16px;color:#fff;font-weight:700}
  .badge{display:inline-block;padding:4px 12px;border-radius:6px;font-size:.75rem;font-weight:700;text-transform:uppercase;letter-spacing:.5px}
  .badge.eligible{background:rgba(34,197,94,.12);color:#4ade80;border:1px solid rgba(34,197,94,.2)}
  .badge.not-eligible{background:rgba(248,113,113,.1);color:#f87171;border:1px solid rgba(248,113,113,.2)}
  .badge.claimed{background:rgba(96,165,250,.1);color:#60a5fa;border:1px solid rgba(96,165,250,.2)}
  .badge.unclaimed{background:rgba(239,68,68,.1);color:#f87171;border:1px solid rgba(239,68,68,.25);animation:pulse-red 2s infinite}
  @keyframes pulse-red{0%,100%{box-shadow:0 0 0 0 rgba(239,68,68,.2)}50%{box-shadow:0 0 0 4px rgba(239,68,68,0)}}
  table{width:100%;border-collapse:collapse;margin-top:12px}
  th{text-align:left;padding:10px 12px;border-bottom:1px solid #1e1a2e;color:#7c75a0;font-size:.75rem;font-weight:600;text-transform:uppercase;letter-spacing:.5px}
  td{padding:10px 12px;border-bottom:1px solid #141020;font-size:.9rem}
  tr:hover td{background:#1a1528}
  .summary-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px}
  .stat{text-align:center;padding:12px;border-radius:10px;background:#0c0a14}
  .stat .val{font-size:1.6rem;font-weight:800;color:#fff}
  .stat .label{font-size:.7rem;color:#7c75a0;margin-top:4px;text-transform:uppercase;letter-spacing:.3px}
  .mono{font-family:'SF Mono','Fira Code',monospace;font-size:.82rem;word-break:break-all;color:#94a3b8}

  /* Claim command */
  .claim-section{margin-top:8px}
  .claim-cmd{background:#0c0a14;border:1px solid #2d2640;border-radius:8px;padding:12px 16px;font-family:'SF Mono','Fira Code',monospace;font-size:.78rem;color:#d4d0e0;overflow-x:auto;white-space:pre-wrap;word-break:break-all;position:relative;line-height:1.5}
  .claim-cmd .placeholder{color:#F6E05E}
  .copy-btn{position:absolute;top:8px;right:8px;padding:4px 10px;border:1px solid #2d2640;border-radius:6px;background:#141020;color:#94a3b8;font-size:.7rem;cursor:pointer;transition:all .15s}
  .copy-btn:hover{border-color:#6D28D9;color:#fff}

  /* How to Claim */
  .how-to{margin-top:0}
  .how-to h3{font-size:.95rem;font-weight:700;color:#fff;margin-bottom:16px;display:flex;align-items:center;gap:8px}
  .step{display:flex;gap:14px;margin-bottom:16px;align-items:flex-start}
  .step-num{min-width:28px;height:28px;border-radius:8px;background:linear-gradient(135deg,#6D28D9,#5B21B6);color:#fff;font-size:.8rem;font-weight:700;display:flex;align-items:center;justify-content:center}
  .step-content{flex:1}
  .step-content strong{color:#d4d0e0;font-size:.9rem}
  .step-content p{color:#7c75a0;font-size:.82rem;margin-top:2px;line-height:1.4}
  .step-content a{color:#8B5CF6;text-decoration:none}
  .step-content a:hover{color:#F6E05E}
  .step-content code{background:#0c0a14;padding:2px 6px;border-radius:4px;font-size:.78rem;color:#F6E05E}

  /* Validator link */
  .validator-link{display:inline-flex;align-items:center;gap:6px;padding:8px 16px;border:1px solid #2d2640;border-radius:8px;background:#141020;color:#8B5CF6;text-decoration:none;font-size:.85rem;font-weight:600;transition:all .15s;margin-top:8px}
  .validator-link:hover{border-color:#6D28D9;color:#F6E05E;transform:translateY(-1px)}

  /* Donation section */
  .donate-section{width:100%;max-width:800px;margin:20px 0 40px;text-align:center}
  .donate-card{background:linear-gradient(135deg,#1a1030,#141020);border:1px solid #2d2640;border-radius:14px;padding:28px 24px}
  .donate-card h3{font-size:1rem;font-weight:700;color:#fff;margin-bottom:6px}
  .donate-card p{color:#7c75a0;font-size:.85rem;margin-bottom:16px}
  .donate-addr{display:flex;align-items:center;gap:8px;justify-content:center;flex-wrap:wrap}
  .donate-addr code{background:#0c0a14;padding:8px 14px;border-radius:8px;font-family:'SF Mono','Fira Code',monospace;font-size:.78rem;color:#F6E05E;border:1px solid #2d2640;word-break:break-all}
  .donate-copy{padding:8px 16px;border:1px solid #6D28D9;border-radius:8px;background:transparent;color:#8B5CF6;font-size:.8rem;font-weight:600;cursor:pointer;transition:all .15s}
  .donate-copy:hover{background:#6D28D9;color:#fff;transform:none}
  .donate-coins{display:flex;gap:8px;justify-content:center;margin-top:12px}
  .coin-badge{padding:4px 12px;border-radius:20px;font-size:.75rem;font-weight:600;border:1px solid #2d2640;color:#94a3b8}
  .qr-container{margin:16px auto 0;width:160px;height:160px;background:#fff;border-radius:12px;display:flex;align-items:center;justify-content:center;padding:8px}
  .qr-container img{width:100%;height:100%}

  /* Footer */
  footer{width:100%;max-width:800px;padding:20px 0 40px;border-top:1px solid #1e1a2e;text-align:center}
  footer p{color:#4a4560;font-size:.78rem;line-height:1.6}
  footer a{color:#7c75a0;text-decoration:none}
  footer a:hover{color:#F6E05E}

  @media(max-width:640px){
    h1{font-size:1.5rem}
    .search{flex-direction:column}
    button{width:100%}
    .summary-grid{grid-template-columns:1fr}
    .donate-addr{flex-direction:column}
    .header-links{gap:8px}
  }
</style>
</head>
<body>

<header>
  <a href="https://luasol.org" target="_blank" rel="noopener noreferrer" class="logo">
    <img class="logo-icon" src="/logo.png" alt="Lua Sol Foundation">
    <div class="logo-text">Lua Sol <span>Foundation</span></div>
  </a>
  <div class="header-links">
    <a href="https://www.stakewiz.com/validator/${LSF_VALIDATOR_IDENTITY}" target="_blank" rel="noopener noreferrer">Stake with us</a>
    <a href="https://x.com/LuaSolFdn" target="_blank" rel="noopener noreferrer" class="x-link">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
      Follow
    </a>
  </div>
</header>

<main>
  <h1><em>BAM Rewards</em> Checker</h1>
  <p class="sub">Check your Jito BAM subsidy allocation and claim status across all epochs.</p>

  <div class="explainer">
    <strong>What is BAM?</strong> Block Awareness Module (BAM) is Jito's JIP-31 early adopter subsidy program.
    Validators who participated in the BAM beta receive JitoSOL rewards distributed via merkle trees each epoch.
    Use this tool to check if your validator is eligible and track unclaimed rewards.
  </div>

  <div class="search">
    <input id="pk" placeholder="Enter validator identity pubkey..." autocomplete="off">
    <button id="btn" onclick="run()">Check Rewards</button>
  </div>
  <div class="shortcuts">
    <span class="chip" onclick="setKey('luasol')">\u{1F319} Lua Sol</span>
    <span class="chip" onclick="setKey('dics')">DICS</span>
  </div>
  <div id="result"></div>
</main>

<div class="donate-section">
  <div class="donate-card">
    <h3>\u{1F49C} Support Lua Sol Foundation</h3>
    <p>We run a charity-focused Solana validator. Profits fund children's charities.</p>
    <div class="qr-container">
      <img src="https://api.qrserver.com/v1/create-qr-code/?size=144x144&data=solana:${LSF_DONATION_WALLET}&color=6D28D9&bgcolor=FFFFFF" alt="Donate QR Code">
    </div>
    <div class="donate-addr" style="margin-top:12px">
      <code>${LSF_DONATION_WALLET}</code>
      <button class="donate-copy" onclick="copyDonate()">Copy</button>
    </div>
    <div class="donate-coins">
      <span class="coin-badge">SOL</span>
      <span class="coin-badge">JitoSOL</span>
    </div>
  </div>
</div>

<footer>
  <p>
    Powered by <a href="https://luasol.org" target="_blank" rel="noopener noreferrer">Lua Sol Foundation</a>
    &nbsp;\u00b7&nbsp;
    <a href="https://www.stakewiz.com/validator/${LSF_VALIDATOR_IDENTITY}" target="_blank" rel="noopener noreferrer">Our Validator</a>
    &nbsp;\u00b7&nbsp;
    <a href="https://x.com/LuaSolFdn" target="_blank" rel="noopener noreferrer">@LuaSolFdn</a>
  </p>
  <p style="margin-top:6px">Securing Solana. Empowering Children.</p>
</footer>

<script>
const ALIASES={dics:'CpNnGGhgVATJAbzHUXdrcGfpPiGuZyPka4QUmH7YgavX',luasol:'Lua1fxRRHCnjVAYdfGyv2GbUsRHGM2DN2wgpWuF2WSb'};
const DONATION='${LSF_DONATION_WALLET}';

function setKey(a){document.getElementById('pk').value=ALIASES[a]||a;run()}

function copyDonate(){
  navigator.clipboard.writeText(DONATION);
  const b=document.querySelector('.donate-copy');
  b.textContent='Copied!';setTimeout(()=>b.textContent='Copy',2000);
}

function copyCmd(id){
  const el=document.getElementById(id);
  if(!el)return;
  const text=el.textContent.replace(/\\s+/g,' ').trim();
  navigator.clipboard.writeText(text);
  const btn=el.parentElement.querySelector('.copy-btn');
  if(btn){btn.textContent='Copied!';setTimeout(()=>btn.textContent='Copy',2000)}
}

async function run(){
  const pk=document.getElementById('pk').value.trim();
  if(!pk)return;
  const el=document.getElementById('result');
  const btn=document.getElementById('btn');
  btn.disabled=true;
  el.innerHTML='<div class="loading"><div class="spinner"></div><br>Scanning merkle trees across all epochs...<br><span style="font-size:.8rem">This may take 15\\u201330 seconds</span></div>';
  try{
    const r=await fetch('/api/check/'+encodeURIComponent(pk));
    const d=await r.json();
    if(d.error){el.innerHTML='<div class="error">'+esc(d.error)+'</div>';return}
    el.innerHTML=render(d);
  }catch(e){el.innerHTML='<div class="error">'+esc(e.message)+'</div>'}
  finally{btn.disabled=false}
}

function esc(s){const d=document.createElement('div');d.textContent=s;return d.innerHTML}

function render(d){
  const s=d.summary;
  if(s.epochsEligible===0)return '<div class="card"><h2><span class="badge not-eligible">NOT ELIGIBLE</span></h2><p style="margin-top:12px;color:#7c75a0">This validator was not found in any BAM subsidy merkle tree (epochs 911\\u2013current).</p><p class="mono" style="margin-top:8px">'+esc(d.validator)+'</p></div>';

  let h='<div class="card"><h2><span class="badge eligible">ELIGIBLE</span> &nbsp;Found in '+s.epochsEligible+' epoch(s)</h2><p class="mono" style="margin-top:4px;margin-bottom:16px">'+esc(d.validator)+'</p>';
  h+='<div class="summary-grid">';
  h+='<div class="stat"><div class="val">'+s.totalAllocated.toFixed(4)+'</div><div class="label">Total Allocated (JitoSOL)</div></div>';
  h+='<div class="stat"><div class="val">'+s.totalClaimed.toFixed(4)+'</div><div class="label">Total Claimed</div></div>';
  h+='<div class="stat"><div class="val" style="color:'+(s.totalUnclaimed>0?'#f87171':'#4ade80')+'">'+s.totalUnclaimed.toFixed(4)+'</div><div class="label">Unclaimed</div></div>';
  h+='<div class="stat"><div class="val">'+s.epochsClaimed+'/'+s.epochsEligible+'</div><div class="label">Epochs Claimed</div></div>';
  h+='</div></div>';

  // Epoch breakdown with claim commands
  h+='<div class="card"><h2>Epoch Breakdown</h2><table><thead><tr><th>Epoch</th><th>Allocated</th><th>Status</th><th>Claimed</th></tr></thead><tbody>';
  const unclaimed=[];
  for(const e of d.epochs){
    if(e.claimed){
      h+='<tr><td>'+e.epoch+'</td><td>'+e.amountJitoSOL.toFixed(4)+' JitoSOL</td><td><span class="badge claimed">Claimed</span></td><td>'+e.claimedAmount.toFixed(4)+' JitoSOL</td></tr>';
    }else{
      unclaimed.push(e.epoch);
      h+='<tr><td>'+e.epoch+'</td><td>'+e.amountJitoSOL.toFixed(4)+' JitoSOL</td><td><span class="badge unclaimed">UNCLAIMED</span></td><td>\\u2014</td></tr>';
    }
  }
  h+='</tbody></table></div>';

  // How to Claim section
  h+='<div class="card how-to"><h3>\\u{1F4E6} How to Claim</h3>';

  h+='<div class="step"><div class="step-num">1</div><div class="step-content"><strong>Install Jito BAM Boost CLI</strong><p>Clone and build from <a href="${JITO_BAM_CLI_REPO}" target="_blank" rel="noopener noreferrer">jito-bam-boost-cli</a></p></div></div>';

  h+='<div class="step"><div class="step-num">2</div><div class="step-content"><strong>Run the claim command for each unclaimed epoch</strong><p>Replace <code>&lt;RPC&gt;</code> with your RPC URL and <code>&lt;IDENTITY_KEYPAIR&gt;</code> with your validator identity keypair path.</p></div></div>';

  if(unclaimed.length>0){
    h+='<div class="step"><div class="step-num">3</div><div class="step-content"><strong>Your unclaimed epochs ('+unclaimed.length+')</strong>';
    for(const ep of unclaimed){
      const cmdId='cmd-'+ep;
      h+='<div style="margin-top:10px;font-size:.78rem;color:#7c75a0">Epoch '+ep+':</div>';
      h+='<div class="claim-cmd" style="margin-top:4px"><button class="copy-btn" onclick="copyCmd(\\''+cmdId+'\\')">Copy</button><span id="'+cmdId+'">cargo r -p jito-bam-boost-cli -- bam-boost merkle-distributor claim --network mainnet --epoch '+ep+' --rpc-url <span class="placeholder">&lt;RPC_URL&gt;</span> --signer <span class="placeholder">&lt;IDENTITY_KEYPAIR&gt;</span></span></div>';
    }
    h+='</div></div>';
  }else{
    h+='<div class="step"><div class="step-num">\\u2713</div><div class="step-content"><strong style="color:#4ade80">All epochs claimed!</strong><p>You have no unclaimed BAM rewards.</p></div></div>';
  }

  h+='</div>';

  // Link to validator
  h+='<div style="text-align:center;margin:8px 0 16px"><a href="https://www.stakewiz.com/validator/'+esc(d.validator)+'" target="_blank" rel="noopener noreferrer" class="validator-link">View on StakeWiz \\u2192</a></div>';

  return h;
}

document.getElementById('pk').addEventListener('keydown',e=>{if(e.key==='Enter')run()});
</script>
</body>
</html>`;
