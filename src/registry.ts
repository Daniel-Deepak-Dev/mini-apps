import { lazy } from "react";
import type { ComponentType, LazyExoticComponent } from "react";

export interface MiniApp {
  id: string;
  name: string;
  description: string;
  icon: string;
  theme?: "light" | "dark";
  component: LazyExoticComponent<ComponentType>;
}

const registry: MiniApp[] = [
  {
    id: "mystic-mojo",
    name: "Mystic Mojo",
    description: "AI-powered fortune teller that roasts you lovingly",
    icon: "🔮",
    component: lazy(() => import("./components/fortune-teller")),
  },
  {
    id: "tneb-calculator",
    name: "TNEB Bill Calculator",
    description: "Calculate your Tamil Nadu electricity bill with slab breakdown",
    icon: "⚡",
    theme: "light",
    component: lazy(() => import("./components/tneb-bill-calculator")),
  },
];

export default registry;
