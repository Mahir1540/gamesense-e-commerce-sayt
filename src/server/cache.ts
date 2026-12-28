import "server-only";
import { revalidateTag, unstable_cache } from "next/cache";

const TAG = "store";

/** Mağaza məlumatı 60 saniyəlik keşlənir; admin dəyişikliyindən sonra dərhal təzələnir. Nəticə JSON-a uyğun olmalıdır. */
export const cached = <T>(key: string, fn: () => Promise<T>) =>
  unstable_cache(fn, [key], { tags: [TAG], revalidate: 60 })();

export const refreshStore = () => revalidateTag(TAG, { expire: 0 });
