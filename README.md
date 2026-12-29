# Sigill

Sigill lets you register a fingerprint of a will document on the blockchain, attested by two witnesses, so that anyone can later verify that the document existed unchanged at that time.

| | |
|---|---|
| App | [sigill-bcu25.vercel.app](https://sigill-bcu25.vercel.app) |
| Contract on Base Sepolia | [`0xEc65dF6fb3d975cB0d7388E969223e6CFeD70B96`](https://sepolia.basescan.org/address/0xEc65dF6fb3d975cB0d7388E969223e6CFeD70B96) |

Example transactions on Basescan. The first three belong together and come from the end-to-end test: the second document replaces the first and is then revoked.

| Event | Transaction |
|---|---|
| Registration | [`0xe151c4c1…a457a1e3`](https://sepolia.basescan.org/tx/0xe151c4c12c37c8f2aca3e3d03012841b7c570f8c50bd889747d74030a457a1e3) |
| Replacement | [`0x26906727…d50e4449`](https://sepolia.basescan.org/tx/0x269067271e08524b3d03834343d60a7c0ace909f5f90543199ac0a3ed50e4449) |
| Revocation | [`0xd8a6909e…07d67ef0`](https://sepolia.basescan.org/tx/0xd8a6909e5959c7b0aa9facdec14cee55a15160af56282dfccac7120007d67ef0) |
| Registration made by hand in the deployed app | [`0x204c72a6…e01143bd`](https://sepolia.basescan.org/tx/0x204c72a63a3a81c38647225f9534fa403ae45a323899d1d59779590ee01143bd) |

## Purpose

Sigill is a dApp for registering a cryptographic fingerprint of a will, or another legal document, on the Base blockchain together with attestations from two witnesses. Anyone who holds the document and its certificate can later verify that it existed at a given time, that it is unaltered, and whether it has been replaced or revoked. The document itself never leaves the user's device.

Sigill does not replace the signed paper original that Swedish law requires: a registration in Sigill does not create or replace a valid will. It adds an independent layer of evidence on top of the paper original. The identity of the signers is not verified.

A user guide is built into the app, at `/guide`.

## Architecture

The project has three parts:

- `contracts/` – the `DocumentRegistry` smart contract on Base Sepolia (Solidity, Foundry, OpenZeppelin). It stores one record per commitment with owner, timestamp, the two witnesses and status (active, superseded or revoked). It has no owner or admin role and is not upgradeable, and it verifies both witnesses' EIP-712 signatures itself.
- `web/` – the web app (React, TypeScript, Vite, wagmi, viem, Privy login with Google, e-mail or an external wallet). It hashes the file locally and computes `commitment = keccak256(sha256(file) ‖ salt)` with a random 32-byte salt, so only the commitment is ever sent anywhere.
- `api/` – a thin relay API (Node.js and TypeScript serverless functions on Vercel, Redis for storage) that passes witness signatures between devices. Signing sessions expire after 24 hours. The contract does not trust the relay: it can withhold signatures but cannot create a false record.

A registration goes through these steps:

1. The testator logs in and selects the scanned file. The browser calculates the commitment.
2. The relay creates a signing session, and the testator sends its link to the two witnesses.
3. Each witness logs in on their own device and signs the message `Attestation(bytes32 commitment, address testator, uint256 deadline)`. It costs nothing.
4. The testator sends one transaction with both signatures. The contract checks them and stores the record.
5. The testator prints the certificate with the salt, which is needed to verify the file.

Hashing, signing, contract access and the relay are separate files in `web/src/`: `commitment.ts`, `attestation.ts`, `registry.ts` and `sessionApi.ts`. In `api/_lib/`, the session logic depends on the interface in `storage.ts` and not on Redis.

## Getting started

You need Node.js 22 (22.12 or later) and two free accounts:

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

The script prints the address of the new contract. Write it in the table at the top of this file, and set it as `CONTRACT_ADDRESS` in `api/.env` and `VITE_CONTRACT_ADDRESS` in `web/.env`. Both must be the same, otherwise the witness signatures are rejected.

### Web app and API

Both are deployed as one Vercel project, configured in `vercel.json`. The web app is built to static files, and each file in `api/sessions/` becomes a function. Deploy the contract first.

1. Import the GitHub repository in Vercel. Keep the root directory of the repository, and change no build settings.
2. Add these environment variables for Production and Preview:

| Variable | Value |
|---|---|
| `VITE_PRIVY_APP_ID` | The app id from Privy |
| `VITE_CONTRACT_ADDRESS` | The contract address |
| `CONTRACT_ADDRESS` | The same contract address |
| `UPSTASH_REDIS_REST_URL` | From the Upstash console |
| `UPSTASH_REDIS_REST_TOKEN` | From the Upstash console |

3. Deploy. After that, Vercel deploys every push to `main` to production and every pull request to a preview.
4. If the Privy app has a list of allowed origins, add the address of the app to it.
5. Check that `/api/sessions/test` on the deployed app answers `The session does not exist or has expired.`, and write the address of the app in the table at the top of this file.

A changed variable takes effect at the next deployment, because the `VITE_` values are built into the web app.

## Handover

Whoever takes over the project needs access to:

- the GitHub repository and its secrets for the end-to-end test
- the Vercel project, the Privy app and the Upstash database

Nothing needs to be handed over for the contract. It has no owner, and the deploying account has no rights in it.

Good to know:

- The contract cannot be changed. A new version gets a new address, and records in the old contract are only found if the app points to that address.
- The relay deletes its data after 24 hours, so it needs no backup. All records are on the blockchain.

## Known limitations

- A registration does not create or replace a valid will, and nobody checks the identity of the testator or the witnesses.
- A witness attests to a fingerprint. The witness cannot check in the app which file it belongs to, and has to compare the values with the testator's screen.
- The witnesses do not sign which earlier document is being replaced, because it is not part of the signed message.
- The fingerprint belongs to one exact file. A re-saved file or a new scan of the same paper cannot be verified.
- A lost salt cannot be recovered. It is only on the certificate, and until the certificate is saved, in the testator's browser.
- A lost wallet means that its documents can still be verified, but no longer replaced or revoked.
- Commitments and wallet addresses are public and cannot be erased from the blockchain, which matters under the GDPR.
- The relay can withhold signatures, but not forge them.
- The relay only accepts witnesses with ordinary wallets. The contract also accepts smart-contract wallets (ERC-1271).
- The testator needs ETH for the network fee.
- The app depends on Privy, Upstash, Vercel and a public blockchain node.
- The project uses a test network. Base Sepolia can be reset or shut down, so it must not be relied on for real documents.
- `npm audit` reports known vulnerabilities in packages that Privy and wagmi depend on. When the built app was examined on 27 December 2026, it did not contain the vulnerable code.

## Licence

The code is licensed under the MIT License, see `LICENSE`. OpenZeppelin Contracts, wagmi and viem are also MIT-licensed. Privy, Vercel and Upstash are used under their own terms of service.
