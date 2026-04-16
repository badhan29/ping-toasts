import "./styles/toast.css";

export { ToastProvider } from "./provider/ToastProvider";
export type { ToastProviderProps } from "./provider/ToastProvider";

export { useToast } from "./hooks/useToast";

export {
  ping,
  notify,
  updateToast,
  dismiss,
  dismissAll,
  configureToasts,
  pauseToast,
  resumeToast
} from "./core/api";

export type {
  ToastAction,
  ToastAnimationConfig,
  ToastAnimationType,
  ToastOptions,
  ToastPosition,
  ToastProviderConfig,
  ToastPromiseMessages,
  ToastRecord,
  ToastTheme,
  ToastType
} from "./core/types";
