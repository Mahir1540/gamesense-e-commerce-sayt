import { useSyncExternalStore } from "react";

const noop = () => () => {};
/** Serverdə və ilk render-də false: localStorage məlumatı hydration fərqi yaratmır. */
export const useHydrated = () =>
  useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
