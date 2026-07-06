#!/usr/bin/env node
import os from "node:os";

const port = process.env.PORT ?? "3000";
const addresses = [];

for (const interfaces of Object.values(os.networkInterfaces())) {
  for (const net of interfaces ?? []) {
    if (net.family === "IPv4" && !net.internal) {
      addresses.push(net.address);
    }
  }
}

console.log("\nLocal dev server:");
console.log(`  Computer:  http://localhost:${port}`);

if (addresses.length === 0) {
  console.log("  Phone:     (no LAN IP found — connect to Wi-Fi and retry)");
} else {
  console.log("  Phone:     (same Wi-Fi as this computer)");
  for (const address of addresses) {
    console.log(`             http://${address}:${port}`);
  }
}

console.log(
  "\nUse the phone URL above — localhost only works on the computer running the dev server.\n",
);
