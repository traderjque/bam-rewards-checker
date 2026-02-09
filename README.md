# BAM Rewards Checker

Check BAM (Block Assembly Marketplace) subsidy eligibility, claim status, and available rewards for any Solana validator.

Built by [Lua Sol Foundation](https://luasolfoundation.xyz) 🌙

## Features

- Check any validator's BAM subsidy eligibility
- View per-epoch reward breakdowns
- On-chain PDA verification
- Step-by-step claim instructions
- Real-time eligibility status

## Requirements

- Node.js 18+
- npm or yarn

## Installation

```bash
npm install
```

## Usage

```bash
# Development
npm run dev

# Production build
npm run build
npm start
```

## API

The checker exposes a simple web interface at `http://localhost:3002` (default port).

Enter any validator identity pubkey to check:
- Eligibility status
- Available rewards by epoch
- Claim instructions

## How BAM Works

BAM (Block Assembly Marketplace) provides subsidies to eligible validators. To qualify:

1. Run the Jito client
2. Have less than 50,000 SOL stake (subsidy threshold)
3. Maintain good performance metrics

Rewards are claimable per-epoch via on-chain PDAs.

## License

MIT

## Links

- [Lua Sol Foundation](https://luasolfoundation.xyz)
- [BAM Documentation](https://docs.jito.wtf/block-engine/block-assembly-marketplace/)
- [Solana Validators](https://solana.com/validators)
