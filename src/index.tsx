import React from "react";
import ReactDOM from "react-dom/client";
import { App } from "./app";
import "@patternfly/react-core/dist/styles/base.css";

function syncCockpitTheme() {
    const style = localStorage.getItem("shell:style") ?? "auto";
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const isDark = style === "dark" || (style === "auto" && prefersDark);

    document.documentElement.classList.toggle("pf-v6-theme-dark", isDark);
}

syncCockpitTheme();

window.addEventListener("storage", (e) => {
    if (e.key === "shell:style") syncCockpitTheme();
});

window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", syncCockpitTheme);

const root = ReactDOM.createRoot(document.getElementById("app")!);
root.render(<App />);
