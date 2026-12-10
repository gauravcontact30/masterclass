import type { EnrichPack } from "./source";
import JS from "./testing-js";
import JAVA from "./testing-java";
import OTHER from "./testing-other";

/** Testing & QA: every topic of Jest, Vitest, RTL, Playwright, Cypress, Selenium, REST Assured, JUnit 5, Appium, Pytest and Robot Framework (user request 2026-12-10). */
const pack: EnrichPack = { ...JS, ...JAVA, ...OTHER };
export default pack;
