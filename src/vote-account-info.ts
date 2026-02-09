import { Connection, PublicKey } from "@solana/web3.js";

const RPC_URL = process.env.SOLANA_RPC_URL ?? "https://api.mainnet-beta.solana.com";
const VOTE_PUBKEY = "Lua298Woc4rgcswL64yfWAL4EW44FgBZeLsKforf6tJ";

async function main() {
  const conn = new Connection(RPC_URL, "confirmed");

  const acct = await conn.getAccountInfo(new PublicKey(VOTE_PUBKEY));
  if (!acct) {
    console.log("Vote account not found");
    return;
  }

  const res = await conn.getParsedAccountInfo(new PublicKey(VOTE_PUBKEY));
  const parsed = res.value?.data;
  if (!parsed || !("parsed" in parsed)) {
    console.log("Could not parse vote account");
    return;
  }

  const info = parsed.parsed.info;

  console.log("=== LUA SOL VOTE ACCOUNT ===\n");
  console.log(`authorizedWithdrawer:      ${info.authorizedWithdrawer}`);
  console.log(`authorizedVoter:           ${info.authorizedVoters?.at(-1)?.authorizedVoter}`);
  console.log(`commission:                ${info.commission}%`);
  console.log(`nodePubkey (identity):     ${info.nodePubkey ?? "N/A"}`);
  console.log(`blockRevenueCollector:     ${info.blockRevenueCollector ?? "N/A"}`);
  console.log(`blockRevenueCommissionBps: ${info.blockRevenueCommissionBps ?? "N/A"}`);

  const withdrawer = info.authorizedWithdrawer;
  const identity = info.nodePubkey ?? info.authorizedVoters?.at(-1)?.authorizedVoter;
  const withdrawerMatchesIdentity = withdrawer === identity;
  console.log(`\n--- WITHDRAW AUTHORITY ANALYSIS ---`);
  console.log(`Withdrawer == Identity?    ${withdrawerMatchesIdentity ? "YES (BAD - should be cold wallet)" : "NO (different key)"}`);
  console.log(`Withdrawer:                ${withdrawer}`);
  if (identity) console.log(`Identity:                  ${identity}`);

  const ec = info.epochCredits;
  console.log(`\nLast 5 epochs credits:`);
  for (const e of ec.slice(-5)) {
    const earned = BigInt(e.credits) - BigInt(e.previousCredits);
    console.log(`  epoch ${e.epoch}: ${Number(earned).toLocaleString()} credits`);
  }
}

main().catch(console.error);
