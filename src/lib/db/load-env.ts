import dns from "node:dns";
import { config } from "dotenv";
import path from "path";

// Prefer IPv4 when Supabase host resolves to IPv6 that this network cannot reach.
dns.setDefaultResultOrder("ipv4first");

// Next.js loads .env.local automatically; CLI scripts (migrate, seed) need this explicitly.
config({ path: path.resolve(process.cwd(), ".env.local"), override: true });
config({ path: path.resolve(process.cwd(), ".env"), override: true });
