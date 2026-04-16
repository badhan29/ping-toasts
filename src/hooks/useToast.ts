import { useSyncExternalStore } from "react";
import {
  dismiss,
  dismissAll,
  dismissLatest,
  getState,
  ping,
  pauseToast,
  resumeToast,
  subscribe,
  updateToast
} from "../core/api";

export function useToast() {
  const state = useSyncExternalStore(subscribe, getState, getState);

  return {
    ...state,
    ping,
    notify: ping,
    updateToast,
    dismiss,
    dismissAll,
    dismissLatest,
    pauseToast,
    resumeToast
  };
}
