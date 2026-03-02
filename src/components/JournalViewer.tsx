import React, { useState, useEffect, useRef, useCallback } from "react";
import {
    Button,
    Toolbar,
    ToolbarContent,
    ToolbarItem,
} from "@patternfly/react-core";
import * as api from "../lib/api";

interface Props {
    serviceName: string;
}

const MAX_LINES = 5000;
const INITIAL_LINES = 200;

export function JournalViewer({ serviceName }: Props) {
    const [lines, setLines] = useState<string[]>([]);
    const containerRef = useRef<HTMLDivElement>(null);
    const isAtBottomRef = useRef(true);

    const checkIsAtBottom = useCallback(() => {
        const el = containerRef.current;
        if (!el) return;
        isAtBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 40;
    }, []);

    useEffect(() => {
        const el = containerRef.current;
        if (!el || !isAtBottomRef.current) return;
        el.scrollTop = el.scrollHeight;
    }, [lines]);

    useEffect(() => {
        setLines([]);
        isAtBottomRef.current = true;

        const proc = api.streamServiceLogs(serviceName, INITIAL_LINES, (data) => {
            const newLines = data.split("\n").filter(Boolean);
            if (newLines.length === 0) return;
            setLines((prev) => {
                const combined = prev.concat(newLines);
                return combined.length > MAX_LINES
                    ? combined.slice(combined.length - MAX_LINES)
                    : combined;
            });
        });

        return () => {
            proc.close();
        };
    }, [serviceName]);

    const handleClear = useCallback(() => {
        setLines([]);
        isAtBottomRef.current = true;
    }, []);

    return (
        <div>
            <Toolbar isSticky>
                <ToolbarContent>
                    <ToolbarItem>
                        <Button variant="secondary" onClick={handleClear} isSmall>
                            Clear
                        </Button>
                    </ToolbarItem>
                    <ToolbarItem align={{ default: "alignEnd" }}>
                        {lines.length} lines
                    </ToolbarItem>
                </ToolbarContent>
            </Toolbar>
            <div
                ref={containerRef}
                onScroll={checkIsAtBottom}
                style={{
                    height: "500px",
                    overflow: "auto",
                    backgroundColor: "#0d1117",
                    color: "#d2d2d2",
                    border: "1px solid var(--pf-t--global--border--color--default)",
                    fontFamily: "var(--pf-t--global--font--family--mono)",
                    fontSize: "13px",
                    lineHeight: "1.5",
                    padding: "8px 12px",
                    whiteSpace: "pre",
                    borderRadius: "4px",
                }}
            >
                {lines.length === 0 ? (
                    <span style={{ opacity: 0.5 }}>Waiting for logs...</span>
                ) : (
                    lines.join("\n")
                )}
            </div>
        </div>
    );
}
