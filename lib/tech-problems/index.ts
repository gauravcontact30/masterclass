import type { TechProblem } from "./types";
import { banking } from "./content/banking";
import { airlines } from "./content/airlines";
import { education } from "./content/education";
import { career } from "./content/career";
import { support } from "./content/support";
import { business } from "./content/business";
import { tech } from "./content/tech";
import { ecommerce } from "./content/ecommerce";
import { healthcare } from "./content/healthcare";
import { railways } from "./content/railways";
import { hospitalPharmacy } from "./content/hospital-pharmacy";
import { startups } from "./content/startups";
import { realestate } from "./content/realestate";
import { malls } from "./content/malls";
import { jobs } from "./content/jobs";
import { film } from "./content/film";
import { stockmarket } from "./content/stockmarket";
import { students } from "./content/students";
import { sports } from "./content/sports";
import { fashion } from "./content/fashion";
import { textile } from "./content/textile";
import { ai } from "./content/ai";
import { retail } from "./content/retail";
import { automobile } from "./content/automobile";
import { energy } from "./content/energy";
import { agriculture } from "./content/agriculture";
import { logistics } from "./content/logistics";
import { insurance } from "./content/insurance";
import { hospitality } from "./content/hospitality";

/** Bundled seed content: what scripts/seed-tech-problems.ts writes to Supabase, and the fallback before it has run. */
export const TECH_PROBLEMS: TechProblem[] = [
  banking, airlines, education, career, support, business, tech, ecommerce, healthcare,
  railways, hospitalPharmacy, startups, realestate, malls, jobs, film, stockmarket, students, sports, fashion, textile,
  ai, retail, automobile, energy, agriculture, logistics, insurance, hospitality,
].sort((a, b) => a.order - b.order);
