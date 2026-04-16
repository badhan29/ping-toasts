import type { CSSProperties, ReactNode } from "react";

export type ToastType = "success" | "error" | "info" | "warning" | "loading";
export type ToastPosition = "top-right" | "top-left" | "bottom-right" | "bottom-left";
export type ToastTheme = "light" | "dark" | "system";
export type ToastAnimationType =
  | "slide"
  | "fade"
  | "zoom"
  | "bounce"
  | "flip"
  | "swing"
  | "pop"
  | "drop"
  | "blur"
  | "rotate"
  | "skew"
  | "slide-left"
  | "slide-right"
  | "slide-up"
  | "slide-down";

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastAnimationConfig {
  enterClassName?: string;
  exitClassName?: string;
  durationMs?: number;
}

export interface ToastOptions {
  id?: string;
  type?: ToastType;
  duration?: number;
  position?: ToastPosition;
  icon?: ReactNode;
  showIcon?: boolean;
  closable?: boolean;
  pauseOnHover?: boolean;
  progressBar?: boolean;
  action?: ToastAction;
  style?: CSSProperties;
  className?: string;
  render?: (toast: ToastRecord) => ReactNode;
  animation?: ToastAnimationType;
  animationConfig?: ToastAnimationConfig;
  ariaRole?: "status" | "alert";
}

export interface ToastRecord
  extends Required<Omit<ToastOptions, "id" | "icon" | "action" | "style" | "className" | "render" | "animationConfig">> {
  id: string;
  message: ReactNode;
  createdAt: number;
  visible: boolean;
  icon?: ReactNode;
  action?: ToastAction;
  style?: CSSProperties;
  className?: string;
  render?: (toast: ToastRecord) => ReactNode;
  animationConfig?: ToastAnimationConfig;
  remainingMs: number;
  startedAt: number;
}

export interface ToastProviderConfig {
  position?: ToastPosition;
  duration?: number;
  theme?: ToastTheme;
  spacing?: number;
  maxToasts?: number;
  animation?: ToastAnimationType;
  pauseOnHover?: boolean;
  progressBar?: boolean;
  closable?: boolean;
  showIcon?: boolean;
  animationConfig?: ToastAnimationConfig;
  renderToast?: (toast: ToastRecord) => ReactNode;
}

export interface ResolvedToastConfig {
  position: ToastPosition;
  duration: number;
  theme: ToastTheme;
  spacing: number;
  maxToasts: number;
  animation: ToastAnimationType;
  pauseOnHover: boolean;
  progressBar: boolean;
  closable: boolean;
  showIcon: boolean;
  animationConfig: ToastAnimationConfig;
  renderToast?: (toast: ToastRecord) => ReactNode;
}

export interface ToastPromiseMessages<T = unknown> {
  loading: ReactNode;
  success: ReactNode | ((value: T) => ReactNode);
  error: ReactNode | ((error: unknown) => ReactNode);
}

export interface ToastState {
  activeToasts: ToastRecord[];
  queuedToasts: ToastRecord[];
  config: ResolvedToastConfig;
}
