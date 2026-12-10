"use client";

import { useSyncExternalStore } from "react";

const CHANGE_EVENT = "querystringchange";

function subscribe(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function setQueryString(query: string) {
  const { pathname } = window.location;
  window.history.replaceState(null, "", query ? `${pathname}?${query}` : pathname);
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** Tom streng på serveren, så forsiden fortsatt kan bygges som statisk HTML. */
export function useQueryString(): [string, (query: string) => void] {
  const query = useSyncExternalStore(
    subscribe,
    () => window.location.search,
    () => "",
  );
  return [query, setQueryString];
}
