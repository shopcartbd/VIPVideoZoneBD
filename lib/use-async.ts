"use client";

import { useEffect, useRef, useState } from "react";

interface AsyncState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

/**
 * Small client-side data hook used by the static pages.
 * Re-runs whenever `key` changes (e.g. the slug in the URL).
 */
export function useAsyncData<T>(loader: () => Promise<T>, key: string = ""): AsyncState<T> {
  const loaderRef = useRef(loader);
  loaderRef.current = loader;

  const [state, setState] = useState<AsyncState<T>>({
    data: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    let active = true;
    setState((prev) => ({ ...prev, loading: true, error: null }));
    loaderRef
      .current()
      .then((data) => {
        if (active) setState({ data, loading: false, error: null });
      })
      .catch((err: unknown) => {
        if (active) {
          setState({
            data: null,
            loading: false,
            error: err instanceof Error ? err.message : "Something went wrong.",
          });
        }
      });
    return () => {
      active = false;
    };
  }, [key]);

  return state;
}

/**
 * Slug from the URL for static-export "pretty" routes.
 * Cloudflare rewrites /movie/<slug> to the prebuilt /movie/ page, so the slug
 * is read from the path name once the page has mounted.
 */
export function usePathParam(basePath: string): string | null {
  const [value, setValue] = useState<string | null>(null);

  useEffect(() => {
    const read = () => {
      const path = window.location.pathname.replace(/\/+$/, "");
      const base = basePath.replace(/\/+$/, "");
      if (!path.startsWith(`${base}/`)) {
        setValue("");
        return;
      }
      const rest = path.slice(base.length + 1);
      setValue(decodeURIComponent(rest.split("/")[0] ?? ""));
    };
    read();
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
  }, [basePath]);

  return value;
}
