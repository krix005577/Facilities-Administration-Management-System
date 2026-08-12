import { useCallback, useEffect, useState } from "react";

function ensureRuntime() {
  if (typeof window === "undefined") return {};
  window.__FA_RUNTIME_DATA__ ||= {};
  window.__FA_RUNTIME_EVENTS__ ||= new EventTarget();
  return window.__FA_RUNTIME_DATA__;
}

function readList(key, fallback = []) {
  const data = ensureRuntime();
  return Array.isArray(data[key]) ? data[key] : fallback;
}

export function useEmbeddedDataList(key, initialData = []) {
  const [list, setListState] = useState(() => readList(key, initialData));

  useEffect(() => {
    const events = window.__FA_RUNTIME_EVENTS__;
    if (!events) return undefined;
    const onChange = (event) => {
      if (event.detail?.key === key) setListState(readList(key, initialData));
    };
    events.addEventListener("change", onChange);
    return () => events.removeEventListener("change", onChange);
  }, [key, initialData]);

  const setList = useCallback((updater) => {
    const data = ensureRuntime();
    const previous = Array.isArray(data[key]) ? data[key] : initialData;
    const next = typeof updater === "function" ? updater(previous) : updater;
    data[key] = Array.isArray(next) ? next : [];
    window.__FA_RUNTIME_EVENTS__?.dispatchEvent(
      new CustomEvent("change", { detail: { key } })
    );
    setListState(data[key]);
  }, [key, initialData]);

  return [list, setList];
}
