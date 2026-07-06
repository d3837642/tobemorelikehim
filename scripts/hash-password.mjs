#!/usr/bin/env node
/**
 * Generate a bcrypt hash for ADMIN_PASSWORD_HASH.
 * Usage: node scripts/hash-password.mjs "your-secure-password"
 */
import bcrypt from "bcryptjs";

const password = process.argv[2];

if (!password) {
  console.error("Usage: npm run auth:hash-password -- \"your-password\"");
  process.exit(1);
}

const hash = await bcrypt.hash(password, 12);
console.log(hash);
