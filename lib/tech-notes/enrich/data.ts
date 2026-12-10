import type { EnrichPack } from "./source";
import NUMPY_PANDAS from "./data-numpy-pandas";
import STORES from "./data-stores";

/** Data & databases: every topic of NumPy, pandas, Redis, Upstash, Neon and Supabase (user request 2026-12-10). */
const pack: EnrichPack = { ...NUMPY_PANDAS, ...STORES };
export default pack;
