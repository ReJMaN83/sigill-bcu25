# Sigill

Sigill lets you register a fingerprint of a will document on the blockchain, attested by two witnesses, so that anyone can later verify that the document existed unchanged at that time.

## Purpose

Sigill gives a testator and two witnesses a way to prove, without revealing the document, that a specific will existed in an exact version at a given time. A registration in Sigill does not create or replace a legally valid will.

## Architecture

A React web app hashes the document in the browser (SHA-256 with a salt), so the file never leaves the user's device, and collects EIP-712 signatures from two witnesses through a small relay API. The resulting commitment and signatures are stored by the `DocumentRegistry` smart contract on Base Sepolia, where anyone can verify them.

- `contracts/` – Foundry project with the smart contract, tests and deploy script
- `web/` – React web app
- `api/` – relay API for witness signing sessions

## Getting started

To be written.

## Testing

To be written.

## Deployment

To be written.

## Handover

To be written.
