import assert from "node:assert/strict";
import test from "node:test";
import { parsePaymentRequired } from "./x402.ts";

const solana = "solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp";
const solanaUsdc = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";

function quotedPrices(accepts: { network: string; asset: string; payTo: string }[]) {
  const quote = {
    x402Version: 2,
    accepts: accepts.map((entry) => ({ scheme: "exact", amount: "60000", ...entry })),
  };
  const headers = new Headers({ "PAYMENT-REQUIRED": btoa(JSON.stringify(quote)) });
  return parsePaymentRequired(headers, "").accepts.map(({ priceUsd }) => priceUsd);
}

test("prices only the exact Solana mainnet USDC mint", () => {
  const payTo = "11111111111111111111111111111111";
  assert.deepEqual(quotedPrices([
    { network: solana, asset: solanaUsdc, payTo },
    { network: solana, asset: solanaUsdc.toLowerCase(), payTo },
    { network: "solana:EtWTRABZaYq6iMfeYKouRu166VU2xqa1", asset: solanaUsdc, payTo },
  ]), [0.06, null, null]);
});

test("continues to match EVM token addresses regardless of checksum casing", () => {
  assert.deepEqual(quotedPrices([{
    network: "eip155:8453",
    asset: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
    payTo: "0x1111111111111111111111111111111111111111",
  }]), [0.06]);
});
