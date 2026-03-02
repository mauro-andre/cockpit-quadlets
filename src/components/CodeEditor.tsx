import React from "react";

interface Props {
    value: string;
    onChange: (value: string) => void;
}

export function CodeEditor({ value, onChange }: Props) {
    return (
        <textarea
            className="pf-v6-c-form-control"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            style={{
                fontFamily: "var(--pf-t--global--font--family--mono)",
                fontSize: "var(--pf-t--global--font--size--sm)",
                minHeight: "400px",
                width: "100%",
                resize: "vertical",
                whiteSpace: "pre",
                tabSize: 4,
            }}
            spellCheck={false}
        />
    );
}
