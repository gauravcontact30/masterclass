import type { EnrichPack } from "./source";
import REACT from "./frontend-react";
import NEXTJS from "./frontend-nextjs";
import VUE_ZUSTAND from "./frontend-vue-zustand";
import REDUX_T3 from "./frontend-redux-t3";
import TANSTACK from "./frontend-tanstack";

/** Frontend & state: every topic of React, Next.js, Vue, Zustand, Redux Toolkit, TanStack and T3 (user request 2026-12-10). */
const pack: EnrichPack = { ...REACT, ...NEXTJS, ...VUE_ZUSTAND, ...REDUX_T3, ...TANSTACK };
export default pack;
