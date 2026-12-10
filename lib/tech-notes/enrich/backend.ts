import type { EnrichPack } from "./source";
import NODE_NEST from "./backend-node-nest";
import FASTAPI_GRAPHQL from "./backend-fastapi-graphql";
import VALIDATION from "./backend-validation";

/** Backend & validation: every topic of Node.js, NestJS, FastAPI, GraphQL, Pydantic, Zod and Conform (user request 2026-12-10). */
const pack: EnrichPack = { ...NODE_NEST, ...FASTAPI_GRAPHQL, ...VALIDATION };
export default pack;
