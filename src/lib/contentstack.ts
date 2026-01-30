import pLimit from "p-limit";
import { schemaCache, referencesCache } from "./cache";
import type { ContentTypeSchema, CMAReference } from "./types";

const apiKey = process.env.CONTENTSTACK_API_KEY ?? "";
const managementToken = process.env.CONTENTSTACK_MANAGEMENT_TOKEN ?? "";
const baseUrl = (
  process.env.CONTENTSTACK_BASE_URL ?? "https://eu-api.contentstack.com"
).replace(/\/$/, "");

const limit = pLimit(10);

async function cmaFetch(path: string): Promise<Response> {
  return limit(() =>
    fetch(`${baseUrl}${path}`, {
      headers: {
        api_key: apiKey,
        authorization: managementToken,
        "Content-Type": "application/json",
      },
    })
  );
}

export async function contentTypeHasUrl(uid: string): Promise<boolean> {
  const cached = schemaCache.get(uid);
  if (cached !== undefined) return cached;

  const res = await cmaFetch(`/v3/content_types/${uid}`);
  if (!res.ok) {
    console.error(
      `Failed to fetch content type ${uid}: ${res.status} ${res.statusText}`
    );
    schemaCache.set(uid, false);
    return false;
  }

  const json = await res.json();
  const schema = json.content_type as ContentTypeSchema;
  const hasUrl = schema.schema.some(
    (field) => field.uid === "url" && field.data_type === "text"
  );
  schemaCache.set(uid, hasUrl);
  return hasUrl;
}

export async function getEntryUrl(
  contentTypeUid: string,
  entryUid: string
): Promise<string | null> {
  const res = await cmaFetch(
    `/v3/content_types/${contentTypeUid}/entries/${entryUid}`
  );
  if (!res.ok) {
    console.error(
      `Failed to fetch entry ${entryUid}: ${res.status} ${res.statusText}`
    );
    return null;
  }

  const json = await res.json();
  const url = json.entry?.url;
  return typeof url === "string" ? url : null;
}

export async function getEntryReferences(
  contentTypeUid: string,
  entryUid: string
): Promise<Array<{ content_type_uid: string; entry_uid: string }>> {
  const cacheKey = `${contentTypeUid}:${entryUid}`;
  const cached = referencesCache.get(cacheKey);
  if (cached !== undefined) return cached;

  const res = await cmaFetch(
    `/v3/content_types/${contentTypeUid}/entries/${entryUid}/references`
  );
  if (!res.ok) {
    console.error(
      `Failed to fetch references for ${entryUid}: ${res.status} ${res.statusText}`
    );
    referencesCache.set(cacheKey, []);
    return [];
  }

  const json = await res.json();
  const refs: CMAReference[] = json.references ?? [];
  const result = refs.map((r) => ({
    content_type_uid: r.content_type_uid,
    entry_uid: r.entry_uid,
  }));

  referencesCache.set(cacheKey, result);
  return result;
}
