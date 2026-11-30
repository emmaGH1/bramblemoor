import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import Landing from "./Landing.tsx";
import Evening from "./Evening.tsx";

function Router() {
  const [path, setPath] = useState(location.pathname);
  useEffect(() => {
    const f = () => {
      setPath(location.pathname);
      window.scrollTo(0, 0);
    };
    addEventListener("popstate", f);
    return () => removeEventListener("popstate", f);
  }, []);
  return path.startsWith("/house") ? <App /> : path.startsWith("/evening") ? <Evening /> : <Landing />;
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Router />
  </StrictMode>,
);
