# Sigill

Sigill lets you register a fingerprint of a will document on the blockchain, attested by two witnesses, so that anyone can later verify that the document existed unchanged at that time.

## Purpose

Sigill is a dApp for registering a cryptographic fingerprint of a will, or another legal document, on the Base blockchain together with attestations from two witnesses. Anyone who holds the document and its certificate can later verify that it existed at a given time, that it is unaltered, and whether it has been replaced or revoked. The document itself never leaves the user's device.

Sigill does not replace the signed paper original that Swedish law requires: a registration in Sigill does not create or replace a valid will. It adds an independent layer of evidence on top of the paper original.

## Architecture

The project has three parts:

- `contracts/` – the `DocumentRegistry` smart contract on Base Sepolia (Solidity, Foundry, OpenZeppelin). It stores one record per commitment with owner, timestamp, the two witnesses and status (active, superseded or revoked). It has no owner or admin role and is not upgradeable, and it verifies both witnesses' EIP-712 signatures itself.
- `web/` – the web app (React, TypeScript, Vite, wagmi, viem, Privy login with Google, e-mail or an external wallet). It hashes the file locally and computes `commitment = keccak256(sha256(file) ‖ salt)` with a random 32-byte salt, so only the commitment is ever sent anywhere.
- `api/` – a thin relay API (Node.js and TypeScript serverless functions on Vercel, Redis for storage) that passes witness signatures between devices. Signing sessions expire after 24 hours. The contract does not trust the relay: it can withhold signatures but cannot create a false record.

## Getting started

You need Node.js 22.12 or later and two free accounts:

- [Privy](https://dashboard.privy.io): an app with Google, e-mail and external wallets enabled as login methods
- [Upstash](https://console.upstash.com): a Redis database

Copy `web/.env.example` to `web/.env` and `api/.env.example` to `api/.env` and fill in the values. Then install the dependencies once:

```
npm ci --prefix web
npm ci --prefix api
```

Start the web app and the API together, against Base Sepolia:

```
npm run dev --prefix web
```

## Relay API

| Endpoint | Body | Result |
|---|---|---|
| `POST /api/sessions` | `commitment`, `testator`, `deadline` (Unix time in seconds) | A random session `id` |
| `GET /api/sessions/:id` | | The session and the signatures collected so far |
| `POST /api/sessions/:id/signatures` | `witness`, `signature` | The stored signature |

An error is returned as `{ "error": "message" }`. Sessions and signatures are deleted after 24 hours.

## Verifying a document

Anyone can verify a document at `/verify`, without logging in, with the registered file and the salt from the certificate. The values in a certificate link come after `#`, so they are never sent to a server:

```
/verify#commitment=0x…&salt=0x…
```

It can also be done without the app: call `getRecord` with the commitment on the contract's Basescan page.

## Testing

The contract tests are written in Solidity and run with Foundry. OpenZeppelin Contracts and forge-std are git submodules, so fetch them first:

```
git submodule update --init --recursive
cd contracts
forge test
```

The signature check is also fuzz tested with random keys, values and signatures. `forge coverage --report summary` shows full line and branch coverage of `DocumentRegistry.sol`.

The web app and the API are checked with `npm run lint`, `npm run build` and `npm test` in `web/` and `api/`.

### End-to-end test

One test in a real browser goes through the full flow on Base Sepolia: register, attest twice, verify, replace and revoke. It also checks that a renamed file is verified and that a re-saved file is not found. The testator logs in with a Privy test account. The witnesses use external wallets with random test keys, each in their own browser session.

Preparation, needed once, after the contract is deployed and both `.env` files are filled in:

1. In the Privy dashboard, open User management > Authentication > Advanced and turn on test accounts. Set the e-mail and the code as `PRIVY_TEST_EMAIL` and `PRIVY_TEST_CODE` in `web/.env`.
2. Log in to the app with the test account and send some Base Sepolia test ETH to the wallet address it shows.
3. Install the browser with `npx playwright install chromium` in `web/`.

```
npm run e2e --prefix web
```

On pull requests the test runs when these repository secrets are set: `VITE_PRIVY_APP_ID`, `CONTRACT_ADDRESS`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `PRIVY_TEST_EMAIL` and `PRIVY_TEST_CODE`. If any of them is missing, the test is skipped with a notice.

## Deployment

### Smart contract

Preparation, needed once:

1. Copy `contracts/.env.example` to `contracts/.env` and fill in an Etherscan API key. It is used to verify the source code on Basescan.
2. Import the deploying account into Foundry's keystore with `cast wallet import deployer --interactive`. The private key is stored encrypted there and never in a file in this project.
3. Send some Base Sepolia test ETH to the account.

Deploy to Base Sepolia and verify the source code, from `contracts/`:

```
forge script script/Deploy.s.sol --rpc-url base_sepolia --account deployer --broadcast --verify
```

Leave out `--account deployer --broadcast --verify` to only simulate the deployment. The script refuses to run on any other network.

The contract is not deployed yet. Its address will be documented here.

After a deployment, set the address as `CONTRACT_ADDRESS` in `api/.env` and `VITE_CONTRACT_ADDRESS` in `web/.env`. Both must be the same, otherwise the witness signatures are rejected.

## Handover

To be written.
