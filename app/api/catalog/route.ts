import { api, HttpError } from "@/lib/server/http";
import { catalogTechnologies, catalogTopics } from "@/lib/server/catalog";
import { currentUser } from "@/lib/server/auth";
import { preparationAccess } from "@/lib/server/preparations";
import { canReadTechnology } from "@/lib/study/preparations";
import { authConfigured } from "@/lib/server/config";
export async function GET(request: Request) { return api(async () => {
  const technologyId = new URL(request.url).searchParams.get("technologyId");
  if (technologyId !== null && !/^[a-zA-Z0-9_-]{1,80}$/.test(technologyId)) throw new HttpError(400, "invalid_request");
  // The catalogue does not depend on who is asking, so it is read while the session and preparations are checked.
  const catalogue = technologyId !== null ? catalogTopics(technologyId).then(topics => ({ topics })) : Promise.all([catalogTechnologies(), catalogTopics()]).then(([technologies, topics]) => ({ technologies, topics }));
  catalogue.catch(() => undefined);
  const user = authConfigured() ? await currentUser() : null;
  const access = user ? await preparationAccess(user.id) : null;
  if (technologyId !== null) {
    if (access && !canReadTechnology(access, technologyId)) return Response.json({ topics: [] });
    return Response.json({ topics: (await catalogue).topics });
  }
  const { technologies = [], topics } = await catalogue as { technologies?: Awaited<ReturnType<typeof catalogTechnologies>>; topics: Awaited<ReturnType<typeof catalogTopics>> };
  return Response.json({ technologies: access ? technologies.filter(item => canReadTechnology(access, item.id)) : technologies, topics: access ? topics.filter(item => canReadTechnology(access, item.technology_id)) : topics });
}, request); }
