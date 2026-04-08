import { HashRouter, Routes, Route } from "react-router-dom";
import HomePage from "./components/HomePage";
import MiniAppLayout from "./components/MiniAppLayout";
import registry from "./registry";
import "./App.css";

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        {registry.map((app) => (
          <Route
            key={app.id}
            path={`/${app.id}`}
            element={
              <MiniAppLayout theme={app.theme}>
                <app.component />
              </MiniAppLayout>
            }
          />
        ))}
      </Routes>
    </HashRouter>
  );
}
