import { ToastProvider, dismiss, dismissAll, ping, updateToast } from "../src";
import "../src/styles/toast.css";

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function App() {
  return (
    <ToastProvider position="top-right" maxToasts={4} theme="dark" animation="slide" spacing={12}>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", padding: 24 }}>
        <button onClick={() => ping("Saved successfully", { type: "success" })}>Success</button>
        <button onClick={() => ping("Something went wrong", { type: "error" })}>Error</button>
        <button
          onClick={async () => {
            await ping.promise(sleep(1200).then(() => "ok"), {
              loading: "Syncing...",
              success: "Synced",
              error: "Failed"
            });
          }}
        >
          Promise
        </button>
        <button
          onClick={() => {
            const id = ping("Uploading...", { type: "loading", duration: 0 });
            setTimeout(() => updateToast(id, { message: "Upload complete", type: "success", duration: 3000 }), 1200);
          }}
        >
          Update
        </button>
        <button onClick={() => dismiss()}>Dismiss All</button>
        <button onClick={() => dismissAll()}>Clear</button>
      </div>
    </ToastProvider>
  );
}
