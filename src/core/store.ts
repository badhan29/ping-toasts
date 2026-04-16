import type { ReactNode } from "react";
import { DEFAULT_TOAST_CONFIG } from "./defaults";
import type {
  ToastOptions,
  ToastPromiseMessages,
  ToastProviderConfig,
  ToastRecord,
  ToastState
} from "./types";

const EXIT_FALLBACK_MS = 220;

type Listener = (state: ToastState) => void;

let idCount = 0;
const listeners = new Set<Listener>();
const timers = new Map<string, ReturnType<typeof setTimeout>>();

let state: ToastState = {
  activeToasts: [],
  queuedToasts: [],
  config: { ...DEFAULT_TOAST_CONFIG }
};

let cachedSnapshot: ToastState = createSnapshot();

function generateId() {
  idCount += 1;
  return `toast_${Date.now()}_${idCount}`;
}

function createSnapshot(): ToastState {
  return {
    activeToasts: [...state.activeToasts],
    queuedToasts: [...state.queuedToasts],
    config: {
      ...state.config,
      animationConfig: { ...state.config.animationConfig }
    }
  };
}

function emit() {
  cachedSnapshot = createSnapshot();
  listeners.forEach((listener) => listener(cachedSnapshot));
}

function scheduleAutoDismiss(toast: ToastRecord) {
  if (toast.duration <= 0 || !toast.visible) return;
  clearTimer(toast.id);

  const timeout = setTimeout(() => {
    dismiss(toast.id);
  }, toast.remainingMs);

  timers.set(toast.id, timeout);
  toast.startedAt = Date.now();
}

function clearTimer(id: string) {
  const timeout = timers.get(id);
  if (!timeout) return;
  clearTimeout(timeout);
  timers.delete(id);
}

function resolveToast(message: ReactNode, options: ToastOptions = {}): ToastRecord {
  const now = Date.now();
  const duration = options.duration ?? state.config.duration;

  const resolved: ToastRecord = {
    id: options.id ?? generateId(),
    message,
    type: options.type ?? "info",
    duration,
    position: options.position ?? state.config.position,
    showIcon: options.showIcon ?? state.config.showIcon,
    closable: options.closable ?? state.config.closable,
    pauseOnHover: options.pauseOnHover ?? state.config.pauseOnHover,
    progressBar: options.progressBar ?? state.config.progressBar,
    animation: options.animation ?? state.config.animation,
    animationConfig: {
      ...state.config.animationConfig,
      ...options.animationConfig
    },
    ariaRole: options.ariaRole ?? (options.type === "error" || options.type === "warning" ? "alert" : "status"),
    createdAt: now,
    visible: true,
    remainingMs: duration,
    startedAt: now
  };

  if (options.icon !== undefined) resolved.icon = options.icon;
  if (options.action !== undefined) resolved.action = options.action;
  if (options.style !== undefined) resolved.style = options.style;
  if (options.className !== undefined) resolved.className = options.className;
  if (options.render !== undefined) resolved.render = options.render;

  return resolved;
}

function flushQueue() {
  while (state.activeToasts.length < state.config.maxToasts && state.queuedToasts.length > 0) {
    const next = state.queuedToasts[0];
    if (!next) break;
    state.queuedToasts = state.queuedToasts.slice(1);
    state.activeToasts = [...state.activeToasts, next];
    scheduleAutoDismiss(next);
  }
}

function removeToastEverywhere(id: string) {
  const beforeActiveLen = state.activeToasts.length;
  state.activeToasts = state.activeToasts.filter((toast) => toast.id !== id);
  state.queuedToasts = state.queuedToasts.filter((toast) => toast.id !== id);
  clearTimer(id);
  if (beforeActiveLen !== state.activeToasts.length) {
    flushQueue();
  }
}

export function subscribe(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getState(): ToastState {
  return cachedSnapshot;
}

export function setConfig(config: ToastProviderConfig) {
  const normalizedMaxToasts =
    config.maxToasts !== undefined ? Math.max(1, config.maxToasts) : undefined;

  state = {
    ...state,
    config: {
      ...state.config,
      ...config,
      ...(normalizedMaxToasts !== undefined ? { maxToasts: normalizedMaxToasts } : {}),
      animationConfig: {
        ...state.config.animationConfig,
        ...config.animationConfig
      }
    }
  };

  const max = state.config.maxToasts;
  if (state.activeToasts.length > max) {
    const overflow = state.activeToasts.slice(max);
    state.activeToasts = state.activeToasts.slice(0, max);
    state.queuedToasts = [...overflow, ...state.queuedToasts];
    overflow.forEach((toast) => clearTimer(toast.id));
  }

  flushQueue();
  emit();
}

export function notify(message: ReactNode, options: ToastOptions = {}) {
  const toast = resolveToast(message, options);

  removeToastEverywhere(toast.id);

  if (state.activeToasts.length < state.config.maxToasts) {
    state.activeToasts = [...state.activeToasts, toast];
    scheduleAutoDismiss(toast);
  } else {
    state.queuedToasts = [...state.queuedToasts, toast];
  }

  emit();
  return toast.id;
}

export function updateToast(id: string, options: ToastOptions & { message?: ReactNode }) {
  const updateCollection = (collection: ToastRecord[]) =>
    collection.map((toast) => {
      if (toast.id !== id) return toast;

      const updated: ToastRecord = {
        ...toast,
        ...(options.message !== undefined ? { message: options.message } : {}),
        ...(options.type !== undefined ? { type: options.type } : {}),
        ...(options.duration !== undefined
          ? {
              duration: options.duration,
              remainingMs: options.duration,
              startedAt: Date.now()
            }
          : {}),
        ...(options.position !== undefined ? { position: options.position } : {}),
        ...(options.icon !== undefined ? { icon: options.icon } : {}),
        ...(options.showIcon !== undefined ? { showIcon: options.showIcon } : {}),
        ...(options.closable !== undefined ? { closable: options.closable } : {}),
        ...(options.pauseOnHover !== undefined ? { pauseOnHover: options.pauseOnHover } : {}),
        ...(options.progressBar !== undefined ? { progressBar: options.progressBar } : {}),
        ...(options.action !== undefined ? { action: options.action } : {}),
        ...(options.style !== undefined ? { style: options.style } : {}),
        ...(options.className !== undefined ? { className: options.className } : {}),
        ...(options.render !== undefined ? { render: options.render } : {}),
        ...(options.animation !== undefined ? { animation: options.animation } : {}),
        ...(options.animationConfig !== undefined
          ? {
              animationConfig: {
                ...toast.animationConfig,
                ...options.animationConfig
              }
            }
          : {}),
        ...(options.ariaRole !== undefined ? { ariaRole: options.ariaRole } : {})
      };

      return updated;
    });

  const prevActive = state.activeToasts;
  const prevQueue = state.queuedToasts;
  state.activeToasts = updateCollection(state.activeToasts);
  state.queuedToasts = updateCollection(state.queuedToasts);

  if (options.duration !== undefined) {
    const active = state.activeToasts.find((toast) => toast.id === id);
    if (active) {
      scheduleAutoDismiss(active);
    }
  }

  if (prevActive !== state.activeToasts || prevQueue !== state.queuedToasts) {
    emit();
  }
}

export function dismiss(id?: string) {
  if (!id) {
    dismissAll();
    return;
  }

  removeToastEverywhere(id);
  emit();
}

export function dismissAll() {
  state.activeToasts.forEach((toast) => clearTimer(toast.id));
  state.queuedToasts.forEach((toast) => clearTimer(toast.id));
  state.activeToasts = [];
  state.queuedToasts = [];
  emit();
}

export function pauseToast(id: string) {
  const toast = state.activeToasts.find((candidate) => candidate.id === id);
  if (!toast || toast.duration <= 0) return;

  const elapsed = Date.now() - toast.startedAt;
  toast.remainingMs = Math.max(0, toast.remainingMs - elapsed);
  clearTimer(id);
  emit();
}

export function resumeToast(id: string) {
  const toast = state.activeToasts.find((candidate) => candidate.id === id);
  if (!toast || toast.duration <= 0) return;

  scheduleAutoDismiss(toast);
  emit();
}

export function dismissLatest() {
  const last = state.activeToasts[state.activeToasts.length - 1];
  if (last) dismiss(last.id);
}

export async function notifyPromise<T>(promise: Promise<T>, messages: ToastPromiseMessages<T>, options: ToastOptions = {}) {
  const id = notify(messages.loading, {
    ...options,
    type: "loading",
    duration: 0,
    closable: false
  });

  try {
    const result = await promise;
    updateToast(id, {
      ...options,
      message: typeof messages.success === "function" ? messages.success(result) : messages.success,
      type: "success",
      closable: options.closable ?? true,
      duration: options.duration ?? state.config.duration
    });
    return result;
  } catch (error) {
    updateToast(id, {
      ...options,
      message: typeof messages.error === "function" ? messages.error(error) : messages.error,
      type: "error",
      closable: options.closable ?? true,
      duration: options.duration ?? state.config.duration
    });
    throw error;
  }
}

export function getAnimationDurationMs(id: string) {
  const toast = state.activeToasts.find((candidate) => candidate.id === id);
  return toast?.animationConfig?.durationMs ?? EXIT_FALLBACK_MS;
}

export function cleanupStore() {
  Array.from(timers.keys()).forEach((id) => clearTimer(id));
  listeners.clear();
  cachedSnapshot = createSnapshot();
}
