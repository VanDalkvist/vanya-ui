import { createRoot } from "react-dom/client";
import { App } from "./App";
import { product } from "./product";
import "./style.css";

document.title = product;
const root = document.getElementById("root");
if (!root) throw new Error("Missing application root");
createRoot(root).render(<App />);
