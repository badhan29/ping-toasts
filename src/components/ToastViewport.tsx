import { Fragment } from "react";
import type { ReactNode } from "react";
import { dismiss, pauseToast, resumeToast } from "../core/api";
import type { ToastPosition, ToastRecord } from "../core/types";
import { ToastItem } from "./ToastItem";

const POSITIONS: ToastPosition[] = ["top-right", "top-left", "bottom-right", "bottom-left"];

interface ToastViewportProps {
  toasts: ToastRecord[];
  spacing: number;
  renderToast?: (toast: ToastRecord) => ReactNode;
}

export function ToastViewport({ toasts, spacing, renderToast }: ToastViewportProps) {
  return (
    <Fragment>
      {POSITIONS.map((position) => {
        const group = toasts.filter((toast) => toast.position === position);
        if (group.length === 0) return null;

        return (
          <div
            key={position}
            className={`toster-viewport toster-${position}`}
            style={{ ["--toster-spacing" as string]: `${spacing}px` }}
            aria-live="polite"
            aria-relevant="additions text"
          >
            {group.map((toast) => (
              <ToastItem
                key={toast.id}
                toast={toast}
                onDismiss={dismiss}
                onPause={pauseToast}
                onResume={resumeToast}
                {...(renderToast !== undefined ? { renderToast } : {})}
              />
            ))}
          </div>
        );
      })}
    </Fragment>
  );
}
