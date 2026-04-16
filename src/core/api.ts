import type { ReactNode } from "react";
import {
  dismiss,
  dismissAll,
  notify as coreNotify,
  notifyPromise,
  pauseToast,
  resumeToast,
  setConfig,
  subscribe,
  updateToast,
  getState,
  dismissLatest
} from "./store";
import type { ToastOptions, ToastPromiseMessages, ToastProviderConfig } from "./types";

export interface NotifyFn {
  (message: ReactNode, options?: ToastOptions): string;
  promise<T>(promise: Promise<T>, messages: ToastPromiseMessages<T>, options?: ToastOptions): Promise<T>;
}

export interface PingFn {
  (message: ReactNode, options?: ToastOptions): string;
  promise<T>(promise: Promise<T>, messages: ToastPromiseMessages<T>, options?: ToastOptions): Promise<T>;
}

const pingImpl = ((message: ReactNode, options?: ToastOptions) => coreNotify(message, options)) as PingFn;
pingImpl.promise = <T>(promise: Promise<T>, messages: ToastPromiseMessages<T>, options?: ToastOptions) =>
  notifyPromise(promise, messages, options);

export const ping = pingImpl;
export const notify = ping;

export {
  updateToast,
  dismiss,
  dismissAll,
  pauseToast,
  resumeToast,
  setConfig,
  subscribe,
  getState,
  dismissLatest
};

export function configureToasts(config: ToastProviderConfig) {
  setConfig(config);
}
