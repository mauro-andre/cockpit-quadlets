#!/usr/bin/env node
const esbuild = require("esbuild");

const watch = process.argv.includes("--watch");

const options = {
    entryPoints: ["src/index.tsx"],
    bundle: true,
    outfile: "dist/index.js",
    format: "iife",
    target: "es2020",
    sourcemap: true,
    loader: {
        ".tsx": "tsx",
        ".ts": "ts",
        ".woff2": "dataurl",
        ".woff": "dataurl",
        ".ttf": "dataurl",
        ".eot": "dataurl",
        ".svg": "dataurl",
    },
    external: [],
    define: {
        "process.env.NODE_ENV": '"production"',
    },
};

if (watch) {
    esbuild.context(options).then((ctx) => {
        ctx.watch();
        console.log("Watching for changes...");
    });
} else {
    esbuild.build(options).then(() => {
        console.log("Build complete.");
    });
}
