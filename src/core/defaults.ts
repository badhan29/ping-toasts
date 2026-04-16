import type { ResolvedToastConfig } from "./types";

export const DEFAULT_TOAST_CONFIG: ResolvedToastConfig = {
  position: "top-right",
  duration: 3000,
  theme: "light",
  spacing: 10,
  maxToasts: 5,
  animation: "slide",
  pauseOnHover: true,
  progressBar: true,
  closable: true,
  showIcon: true,
  animationConfig: {
    durationMs: 220,
    enterClassName: "",
    exitClassName: ""
  }
};
