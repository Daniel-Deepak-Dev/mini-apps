import { Suspense } from "react";
import { useNavigate } from "react-router-dom";
import type { ReactNode } from "react";

function LoadingFallback() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#0a0a0f",
        color: "#6b7280",
        fontSize: 16,
      }}
    >
      Loading...
    </div>
  );
}

export default function MiniAppLayout({
  children,
  theme = "dark",
}: {
  children: ReactNode;
  theme?: "light" | "dark";
}) {
  const navigate = useNavigate();

  return (
    <>
      <button className="back-button" onClick={() => navigate("/")}>
        ← Back
      </button>
      <Suspense fallback={<LoadingFallback />}>
        {theme === "light" ? (
          <div className="light-theme-wrapper">{children}</div>
        ) : (
          children
        )}
      </Suspense>
    </>
  );
}
