import type { PropsWithChildren } from "react";
import { useEffect } from "react";
import { ToastViewport } from "../components/ToastViewport";
import { dismissLatest, setConfig } from "../core/api";
import { DEFAULT_TOAST_CONFIG } from "../core/defaults";
import type { ToastProviderConfig } from "../core/types";
import { useToast } from "../hooks/useToast";

export interface ToastProviderProps extends PropsWithChildren, ToastProviderConfig {
  className?: string;
}

export function ToastProvider({
  children,
  className,
  position,
  duration,
  theme,
  spacing,
  maxToasts,
  animation,
  pauseOnHover,
  progressBar,
  closable,
  showIcon,
  animationConfig,
  renderToast
}: ToastProviderProps) {
  const { activeToasts } = useToast();

  useEffect(() => {
    const nextConfig: ToastProviderConfig = {};
    if (position !== undefined) nextConfig.position = position;
    if (duration !== undefined) nextConfig.duration = duration;
    if (theme !== undefined) nextConfig.theme = theme;
    if (spacing !== undefined) nextConfig.spacing = spacing;
    if (maxToasts !== undefined) nextConfig.maxToasts = maxToasts;
    if (animation !== undefined) nextConfig.animation = animation;
    if (pauseOnHover !== undefined) nextConfig.pauseOnHover = pauseOnHover;
    if (progressBar !== undefined) nextConfig.progressBar = progressBar;
    if (closable !== undefined) nextConfig.closable = closable;
    if (showIcon !== undefined) nextConfig.showIcon = showIcon;
    if (animationConfig !== undefined) nextConfig.animationConfig = animationConfig;
    if (renderToast !== undefined) nextConfig.renderToast = renderToast;

    setConfig(nextConfig);
  }, [animation, animationConfig, closable, duration, maxToasts, pauseOnHover, position, progressBar, renderToast, showIcon, spacing, theme]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        dismissLatest();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const resolvedTheme = theme ?? DEFAULT_TOAST_CONFIG.theme;

  return (
    <div className={["toster-root", className].filter(Boolean).join(" ")} data-theme={resolvedTheme}>
      {children}
      <ToastViewport
        toasts={activeToasts}
        spacing={spacing ?? DEFAULT_TOAST_CONFIG.spacing}
        {...(renderToast !== undefined ? { renderToast } : {})}
      />
    </div>
  );
}
