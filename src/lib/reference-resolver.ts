import type { EntryReference, ResolverResult } from "./types";
import {
  contentTypeHasUrl,
  getEntryUrl,
  getEntryReferences,
} from "./contentstack";

const MAX_DEPTH = 10;

export async function resolveUrls(
  entries: EntryReference[]
): Promise<ResolverResult> {
  const urls = new Set<string>();
  const visited = new Set<string>();
  let traversed = 0;

  interface QueueItem {
    ref: EntryReference;
    depth: number;
  }

  let queue: QueueItem[] = entries.map((ref) => ({ ref, depth: 0 }));

  while (queue.length > 0) {
    const batch = queue;
    queue = [];

    const results = await Promise.all(
      batch.map(async ({ ref, depth }) => {
        const key = `${ref.content_type_uid}:${ref.entry_uid}`;
        if (visited.has(key)) return [];
        visited.add(key);
        traversed++;

        const hasUrl = await contentTypeHasUrl(ref.content_type_uid);

        if (hasUrl) {
          const url = await getEntryUrl(ref.content_type_uid, ref.entry_uid);
          if (url) urls.add(url);
          // Stop traversing this branch — we found a page
          return [];
        }

        if (depth >= MAX_DEPTH) return [];

        const refs = await getEntryReferences(
          ref.content_type_uid,
          ref.entry_uid
        );
        return refs.map((r) => ({
          ref: r,
          depth: depth + 1,
        }));
      })
    );

    for (const items of results) {
      queue.push(...items);
    }
  }

  return { urls: Array.from(urls), traversed };
}
