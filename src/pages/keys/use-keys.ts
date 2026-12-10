import { useCallback, useEffect, useRef, useState } from "react";
import { listKeys } from "@/api/keys";
import type { ApiKey } from "@/api/types";
import { errorMessage } from "@/lib/error-messages";

export type KeysState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; items: ApiKey[]; nextCursor: string | null; loadingMore: boolean };

export function useKeys(search: string) {
  const [state, setState] = useState<KeysState>({ status: "loading" });
  const [reloadCount, setReloadCount] = useState(0);
  // One controller per list (search + reload). Responses come back in any
  // order, so a new list aborts the old one, its "Load more" included.
  const list = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    list.current = controller;
    listKeys({ search }, controller.signal)
      .then((page) => {
        if (controller.signal.aborted) return;
        setState({ status: "ready", items: page.items, nextCursor: page.next_cursor, loadingMore: false });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState({ status: "error", message: errorMessage(error) });
      });
    return () => controller.abort();
  }, [search, reloadCount]);

  const reload = useCallback(() => {
    setState({ status: "loading" });
    setReloadCount((count) => count + 1);
  }, []);

  const loadMore = useCallback(async () => {
    if (state.status !== "ready" || !state.nextCursor || state.loadingMore) return;
    const signal = list.current?.signal;
    setState({ ...state, loadingMore: true });
    try {
      const page = await listKeys({ search, cursor: state.nextCursor }, signal);
      if (signal?.aborted) return;
      setState((current) =>
        current.status === "ready"
          ? { status: "ready", items: [...current.items, ...page.items], nextCursor: page.next_cursor, loadingMore: false }
          : current,
      );
    } catch (error) {
      if (signal?.aborted) return;
      setState({ status: "error", message: errorMessage(error) });
    }
  }, [search, state]);

  /** Puts a changed key back into the list without loading the list again. */
  const replaceKey = useCallback((key: ApiKey) => {
    setState((current) =>
      current.status === "ready"
        ? { ...current, items: current.items.map((item) => (item.id === key.id ? key : item)) }
        : current,
    );
  }, []);

  return { state, reload, loadMore, replaceKey };
}
