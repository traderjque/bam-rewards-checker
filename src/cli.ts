import { checkValidator } from "./checker.js";

const RPC_URL = process.env.SOLANA_RPC_URL ?? "https://api.mainnet-beta.solana.com";

const KNOWN_VALIDATORS: Record<string, string> = {
  dics: "CpNnGGhgVATJAbzHUXdrcGfpPiGuZyPka4QUmH7YgavX",
  luasol: "Lua1fxRRHCnjVAYdfGyv2GbUsRHGM2DN2wgpWuF2WSb",
};

async function main() {
  const input = process.argv[2];
  if (!input) {
    console.log("BAM Subsidy Checker — Jito JIP-31 Early Adopter Program\n");
    console.log("Usage: npx tsx src/cli.ts <validator_pubkey|alias> [start_epoch] [end_epoch]\n");
    console.log("Aliases: dics, luasol");
    console.log("Env: SOLANA_RPC_URL (defaults to public mainnet RPC)");
    process.exit(1);
  }

  const pubkey = KNOWN_VALIDATORS[input.toLowerCase()] ?? input;
  const startEpoch = process.argv[3] ? parseInt(process.argv[3]) : undefined;
  const endEpoch = process.argv[4] ? parseInt(process.argv[4]) : undefined;

  console.log(`\n🔧 BAM Subsidy Checker — Forge Keeper Tools`);
  console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
  console.log(`Validator: ${pubkey}`);
  console.log(`RPC:       ${RPC_URL.replace(/\/\/.*@/, "//***@")}`);
  console.log(`Program:   BoostxbPp2ENYHGcTLYt1obpcY13HE4NojdqNWdzqSSb`);
  console.log(`Scanning epochs ${startEpoch ?? 911}–${endEpoch ?? "current"}...`);
  console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`);

  try {
    const result = await checkValidator(pubkey, RPC_URL, startEpoch, endEpoch);

    if (result.epochs.length === 0) {
      console.log("❌ Validator NOT found in any BAM subsidy merkle tree.");
      console.log("   Not eligible for JIP-31 BAM early adopter subsidies.\n");
      console.log("Requirements:");
      console.log("  - Running Jito BAM client");
      console.log("  - Meeting minimum stake threshold");
      console.log("  - Active in eligible epochs (911–1042)");
      process.exit(0);
    }

    console.log(`✅ ELIGIBLE — Found in ${result.summary.epochsEligible} epoch(s)\n`);

    console.log("EPOCH BREAKDOWN:");
    console.log("─────────────────────────────────────────────────");
    console.log(
      "Epoch".padEnd(8) +
        "Allocated".padEnd(16) +
        "Status".padEnd(12) +
        "Claimed Amt"
    );
    console.log("─────────────────────────────────────────────────");

    for (const e of result.epochs) {
      const status = e.claimed ? "✅ Claimed" : "⏳ Unclaimed";
      const claimedStr = e.claimed
        ? `${e.claimedAmount.toFixed(4)} JitoSOL`
        : "—";
      console.log(
        `${String(e.epoch).padEnd(8)}${(e.amountJitoSOL.toFixed(4) + " JitoSOL").padEnd(16)}${status.padEnd(12)}${claimedStr}`
      );
    }

    console.log("─────────────────────────────────────────────────");
    console.log(`\nSUMMARY:`);
    console.log(`  Epochs eligible:  ${result.summary.epochsEligible}`);
    console.log(`  Epochs claimed:   ${result.summary.epochsClaimed}`);
    console.log(`  Epochs unclaimed: ${result.summary.epochsUnclaimed}`);
    console.log(`  Total allocated:  ${result.summary.totalAllocated.toFixed(4)} JitoSOL`);
    console.log(`  Total claimed:    ${result.summary.totalClaimed.toFixed(4)} JitoSOL`);
    console.log(`  Total unclaimed:  ${result.summary.totalUnclaimed.toFixed(4)} JitoSOL`);

    if (result.summary.epochsUnclaimed > 0) {
      console.log(`\n⚠️  ${result.summary.epochsUnclaimed} epoch(s) with unclaimed subsidies!`);
      console.log(`   ${result.summary.totalUnclaimed.toFixed(4)} JitoSOL waiting to be claimed.`);
      console.log(`   Use jito-bam-boost-cli to claim.`);
    } else {
      console.log(`\n✅ All available subsidies have been claimed.`);
    }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(`\nError: ${msg}`);
    process.exit(1);
  }
}

main();
