import { api, HttpError } from "@/lib/server/http";
import { requireIeltsMember } from "@/lib/server/english-coach";
import { glossedPassages, levelCounts, practiceIdioms, wordsOfLevel } from "@/lib/server/english-practice";
import { isEnglishLevel } from "@/lib/english/practice";

/**
 * GET /api/english/practice?kind=words&level=simple|medium|high|tough → that level's words (meanings in English and
 *     Hindi, pronunciation, five examples, synonyms and antonyms) and the count of every level.
 * GET …?kind=idioms → idioms and phrasal verbs with Hindi. GET …?kind=reading → passages with their glossary.
 * The IELTS dashboard's "Improve English" page (components/improve-english.tsx). IELTS Achievers members only.
 */
export async function GET(request: Request) {
  return api(async () => {
    await requireIeltsMember();
    const params = new URL(request.url).searchParams; const kind = params.get("kind"); const level = params.get("level");
    const headers = { "Cache-Control": "private, max-age=3600" };
    if (kind === "words" && isEnglishLevel(level)) return Response.json({ words: wordsOfLevel(level), counts: levelCounts() }, { headers });
    if (kind === "idioms") return Response.json({ idioms: practiceIdioms() }, { headers });
    if (kind === "reading") return Response.json({ passages: glossedPassages() }, { headers });
    throw new HttpError(400, "invalid_request");
  }, request);
}
