import React from "react";
import ReactDOM from "react-dom/client";
import { App } from "./app";
import "@patternfly/react-core/dist/styles/base.css";

const root = ReactDOM.createRoot(document.getElementById("app")!);
root.render(<App />);
