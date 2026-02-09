import { Connection, PublicKey } from "@solana/web3.js";

const PROGRAM_ID = new PublicKey("BoostxbPp2ENYHGcTLYt1obpcY13HE4NojdqNWdzqSSb");
const JITOSOL_MINT = new PublicKey("J1toso1uCk3RLmjorhTtrVwY9HJ7X8V9yYac6Y7kGCPn");
const GCS_BASE = "https://storage.googleapis.com/jito-bam-boost/mainnet";
const CLAIM_STATUS_DISCRIMINATOR = Buffer.from([22, 183, 249, 157, 247, 95, 150, 96]);

interface MerkleEntry {
  pubkey: string;
  amount: number;
}

interface EpochResult {
  epoch: number;
  eligible: boolean;
  amount: number;
  amountJitoSOL: number;
  claimed: boolean;
  claimedAmount: number;
  claimStatusPDA: string;
  distributorPDA: string;
}

function deriveDistributorPDA(epoch: number): [PublicKey, number] {
  const epochBuf = Buffer.alloc(8);
  epochBuf.writeBigUInt64LE(BigInt(epoch));
  return PublicKey.findProgramAddressSync(
    [Buffer.from("merkle_distributor"), JITOSOL_MINT.toBuffer(), epochBuf],
    PROGRAM_ID
  );
}

function deriveClaimStatusPDA(
  claimant: PublicKey,
  distributor: PublicKey
): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [Buffer.from("claim_status"), claimant.toBuffer(), distributor.toBuffer()],
    PROGRAM_ID
  );
}

async function fetchMerkleTree(epoch: number): Promise<MerkleEntry[] | null> {
  const url = `${GCS_BASE}/${epoch}/merkle_tree.json`;
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    return (await res.json()) as MerkleEntry[];
  } catch {
    return null;
  }
}

async function checkClaimStatus(
  connection: Connection,
  claimant: PublicKey,
  epoch: number
): Promise<{ claimed: boolean; claimedAmount: number; pda: PublicKey; distributorPDA: PublicKey }> {
  const [distributorPDA] = deriveDistributorPDA(epoch);
  const [claimPDA] = deriveClaimStatusPDA(claimant, distributorPDA);

  const account = await connection.getAccountInfo(claimPDA);
  if (!account || !account.data || account.data.length < 48) {
    return { claimed: false, claimedAmount: 0, pda: claimPDA, distributorPDA };
  }

  const disc = account.data.subarray(0, 8);
  if (!disc.equals(CLAIM_STATUS_DISCRIMINATOR)) {
    return { claimed: false, claimedAmount: 0, pda: claimPDA, distributorPDA };
  }

  const claimedAmount = Number(account.data.readBigUInt64LE(40));
  return { claimed: true, claimedAmount, pda: claimPDA, distributorPDA };
}

export async function checkValidator(
  validatorPubkey: string,
  rpcUrl: string,
  startEpoch?: number,
  endEpoch?: number
): Promise<{
  validator: string;
  epochs: EpochResult[];
  summary: {
    totalEligible: number;
    totalAllocated: number;
    totalClaimed: number;
    totalUnclaimed: number;
    epochsEligible: number;
    epochsClaimed: number;
    epochsUnclaimed: number;
  };
}> {
  const connection = new Connection(rpcUrl, "confirmed");
  const claimant = new PublicKey(validatorPubkey);

  const start = startEpoch ?? 911;
  const end = endEpoch ?? 1042;

  const epochs: EpochResult[] = [];
  let totalAllocated = 0;
  let totalClaimed = 0;
  let totalUnclaimed = 0;
  let epochsEligible = 0;
  let epochsClaimed = 0;
  let epochsUnclaimed = 0;

  const currentEpochInfo = await connection.getEpochInfo();
  const currentEpoch = currentEpochInfo.epoch;

  for (let epoch = start; epoch <= Math.min(end, currentEpoch); epoch++) {
    const tree = await fetchMerkleTree(epoch);
    if (!tree) continue;

    const entry = tree.find((e) => e.pubkey === validatorPubkey);
    if (!entry) {
      epochs.push({
        epoch,
        eligible: false,
        amount: 0,
        amountJitoSOL: 0,
        claimed: false,
        claimedAmount: 0,
        claimStatusPDA: "",
        distributorPDA: "",
      });
      continue;
    }

    const { claimed, claimedAmount, pda, distributorPDA } = await checkClaimStatus(
      connection,
      claimant,
      epoch
    );

    const amountJitoSOL = entry.amount / 1e9;
    totalAllocated += entry.amount;
    epochsEligible++;

    if (claimed) {
      totalClaimed += claimedAmount;
      epochsClaimed++;
    } else {
      totalUnclaimed += entry.amount;
      epochsUnclaimed++;
    }

    epochs.push({
      epoch,
      eligible: true,
      amount: entry.amount,
      amountJitoSOL,
      claimed,
      claimedAmount: claimedAmount / 1e9,
      claimStatusPDA: pda.toBase58(),
      distributorPDA: distributorPDA.toBase58(),
    });
  }

  return {
    validator: validatorPubkey,
    epochs: epochs.filter((e) => e.eligible),
    summary: {
      totalEligible: epochsEligible,
      totalAllocated: totalAllocated / 1e9,
      totalClaimed: totalClaimed / 1e9,
      totalUnclaimed: totalUnclaimed / 1e9,
      epochsEligible,
      epochsClaimed,
      epochsUnclaimed,
    },
  };
}
