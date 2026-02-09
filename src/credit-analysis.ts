import { Connection, LAMPORTS_PER_SOL } from "@solana/web3.js";

const RPC_URL = process.env.SOLANA_RPC_URL ?? "https://api.mainnet-beta.solana.com";
const OUR_VOTE = "Lua298Woc4rgcswL64yfWAL4EW44FgBZeLsKforf6tJ";

async function main() {
  const connection = new Connection(RPC_URL, "confirmed");

  console.log("Fetching all vote accounts...");
  const { current, delinquent } = await connection.getVoteAccounts();
  const epochInfo = await connection.getEpochInfo();
  const epoch = epochInfo.epoch;

  console.log(`Epoch ${epoch} (${((epochInfo.slotIndex / epochInfo.slotsInEpoch) * 100).toFixed(1)}% complete)\n`);

  type CreditEntry = { credits: number; vote: string; stake: number; commission: number };
  const entries: CreditEntry[] = [];
  let us: CreditEntry | null = null;

  for (const v of current) {
    for (const [e, cum, prev] of v.epochCredits) {
      if (e === epoch) {
        const entry = {
          credits: cum - prev,
          vote: v.votePubkey,
          stake: v.activatedStake / LAMPORTS_PER_SOL,
          commission: v.commission,
        };
        entries.push(entry);
        if (v.votePubkey === OUR_VOTE) us = entry;
        break;
      }
    }
  }

  entries.sort((a, b) => b.credits - a.credits);
  const total = entries.length;

  if (!us) {
    console.log("Lua Sol not found in current epoch credits!");
    return;
  }

  const ourRank = entries.findIndex((e) => e.vote === OUR_VOTE) + 1;
  const top = entries[0].credits;
  const p25 = entries[Math.floor(total * 0.25)].credits;
  const median = entries[Math.floor(total * 0.5)].credits;
  const p75 = entries[Math.floor(total * 0.75)].credits;

  console.log("=== LUA SOL VOTE CREDIT ANALYSIS ===\n");
  console.log(`Our credits:    ${us.credits.toLocaleString()}`);
  console.log(`Our stake:      ${us.stake.toLocaleString(undefined, { maximumFractionDigits: 2 })} SOL`);
  console.log(`Our commission: ${us.commission}%`);
  console.log(`Our rank:       #${ourRank} of ${total} current validators`);
  console.log(`Percentile:     ${((1 - ourRank / total) * 100).toFixed(1)}%\n`);

  console.log("Credit distribution:");
  console.log(`  Top:     ${top.toLocaleString()}`);
  console.log(`  25th:    ${p25.toLocaleString()}`);
  console.log(`  Median:  ${median.toLocaleString()}`);
  console.log(`  75th:    ${p75.toLocaleString()}\n`);

  console.log(`Deficit from top:    ${((1 - us.credits / top) * 100).toFixed(2)}%`);
  console.log(`Deficit from median: ${((1 - us.credits / median) * 100).toFixed(2)}%\n`);

  console.log("Top 10:");
  for (const [i, e] of entries.slice(0, 10).entries()) {
    console.log(`  ${i + 1}. ${e.credits.toLocaleString()} - ${e.vote.slice(0, 16)}... (${e.stake.toLocaleString(undefined, { maximumFractionDigits: 0 })} SOL)`);
  }

  console.log(`\nActive: ${current.length}, Delinquent: ${delinquent.length}`);
}

main().catch(console.error);
