import type { ReactNode } from "react";
import { useMemo, useState } from "react";
import type { ToastRecord } from "../core/types";

interface ToastItemProps {
  toast: ToastRecord;
  onDismiss: (id: string) => void;
  onPause: (id: string) => void;
  onResume: (id: string) => void;
  renderToast?: (toast: ToastRecord) => ReactNode;
}

function DefaultIcon({ type }: { type: ToastRecord["type"] }) {
  switch (type) {
    case "success":
      return <span aria-hidden="true">✓</span>;
    case "error":
      return <span aria-hidden="true">⨯</span>;
    case "warning":
      return <span aria-hidden="true">!</span>;
    case "loading":
      return <span className="toster-spinner" aria-hidden="true" />;
    default:
      return <span aria-hidden="true">i</span>;
  }
}

export function ToastItem({ toast, onDismiss, onPause, onResume, renderToast }: ToastItemProps) {
  const [isHovering, setIsHovering] = useState(false);
  const animationDurationMs = toast.animationConfig?.durationMs ?? 220;

  const content = useMemo(() => {
    if (toast.render) return toast.render(toast);
    if (renderToast) return renderToast(toast);

    return (
      <>
        {toast.showIcon && <div className={`toster-icon toster-icon-${toast.type}`}>{toast.icon ?? <DefaultIcon type={toast.type} />}</div>}
        <div className="toster-body">
          <div className="toster-title">{toast.type.charAt(0).toUpperCase() + toast.type.slice(1)}</div>
          <div className="toster-message">{toast.message}</div>
          {toast.action && (
            <button
              type="button"
              className="toster-action"
              onClick={() => {
                toast.action?.onClick();
              }}
            >
              {toast.action.label}
            </button>
          )}
        </div>
        {toast.closable && (
          <button
            type="button"
            aria-label="Dismiss notification"
            className="toster-close"
            onClick={() => onDismiss(toast.id)}
          >
            ×
          </button>
        )}
      </>
    );
  }, [onDismiss, renderToast, toast]);

  return (
    <div
      className={[
        "toster-toast",
        isHovering ? "toster-paused" : "",
        `toster-type-${toast.type}`,
        `toster-animation-${toast.animation}`,
        toast.animationConfig?.enterClassName,
        toast.className
      ]
        .filter(Boolean)
        .join(" ")}
      style={{
        ...toast.style,
        ["--toster-duration" as string]: `${Math.max(0, toast.remainingMs)}ms`,
        ["--toster-animation-duration" as string]: `${animationDurationMs}ms`
      }}
      role={toast.ariaRole}
      aria-live={toast.ariaRole === "alert" ? "assertive" : "polite"}
      onMouseEnter={() => {
        setIsHovering(true);
        if (toast.pauseOnHover) onPause(toast.id);
      }}
      onMouseLeave={() => {
        setIsHovering(false);
        if (toast.pauseOnHover) onResume(toast.id);
      }}
    >
      {content}
      {toast.progressBar && toast.duration > 0 && <div className="toster-progress" />}
    </div>
  );
}
