import React, { useState, useCallback, useRef, useEffect } from "react";
import {
    ToggleGroup,
    ToggleGroupItem,
    Stack,
    StackItem,
    Dropdown,
    DropdownItem,
    DropdownList,
    MenuToggle,
} from "@patternfly/react-core";
import { PlusCircleIcon } from "@patternfly/react-icons";
import { SectionCard } from "./SectionCard";
import { CodeEditor } from "./CodeEditor";
import { parseQuadlet, serializeQuadlet, type QuadletSection } from "../lib/quadlet.parser";
import { SECTIONS } from "../lib/quadlet.directives";

interface Props {
    content: string;
    onChange: (content: string) => void;
}

export function QuadletEditor({ content, onChange }: Props) {
    const [mode, setMode] = useState<"form" | "code">("form");
    const [sections, setSections] = useState<QuadletSection[]>(() => parseQuadlet(content));
    const [addSectionOpen, setAddSectionOpen] = useState(false);

    // Track whether the last change came from code or form
    const lastSource = useRef<"form" | "code" | "external">("external");

    // Sync from external content changes (initial load, etc.)
    useEffect(() => {
        if (lastSource.current === "external") {
            setSections(parseQuadlet(content));
        }
        lastSource.current = "external";
    }, [content]);

    const updateFromSections = useCallback((newSections: QuadletSection[]) => {
        setSections(newSections);
        lastSource.current = "form";
        onChange(serializeQuadlet(newSections));
    }, [onChange]);

    const handleCodeChange = useCallback((text: string) => {
        lastSource.current = "code";
        setSections(parseQuadlet(text));
        onChange(text);
    }, [onChange]);

    const handleFormMode = useCallback((_e: unknown, selected: boolean) => {
        if (!selected) return;
        setSections(parseQuadlet(content));
        setMode("form");
    }, [content]);

    const handleCodeMode = useCallback((_e: unknown, selected: boolean) => {
        if (!selected) return;
        setMode("code");
    }, []);

    const handleUpdateEntry = useCallback((sectionIdx: number, entryIdx: number, value: string) => {
        const newSections = sections.map((s, si) => {
            if (si !== sectionIdx) return s;
            return {
                ...s,
                entries: s.entries.map((e, ei) => ei === entryIdx ? { ...e, value } : e),
            };
        });
        updateFromSections(newSections);
    }, [sections, updateFromSections]);

    const handleRemoveEntry = useCallback((sectionIdx: number, entryIdx: number) => {
        const newSections = sections.map((s, si) => {
            if (si !== sectionIdx) return s;
            return { ...s, entries: s.entries.filter((_, ei) => ei !== entryIdx) };
        });
        updateFromSections(newSections);
    }, [sections, updateFromSections]);

    const handleAddEntry = useCallback((sectionIdx: number, key: string) => {
        const newSections = sections.map((s, si) => {
            if (si !== sectionIdx) return s;
            // Insert after last occurrence of the same key (for repeatables)
            const lastIdx = s.entries.map((e) => e.key).lastIndexOf(key);
            const insertAt = lastIdx >= 0 ? lastIdx + 1 : s.entries.length;
            const newEntries = [...s.entries];
            newEntries.splice(insertAt, 0, { key, value: "" });
            return { ...s, entries: newEntries };
        });
        updateFromSections(newSections);
    }, [sections, updateFromSections]);

    const handleRemoveSection = useCallback((sectionIdx: number) => {
        updateFromSections(sections.filter((_, i) => i !== sectionIdx));
    }, [sections, updateFromSections]);

    const handleAddSection = useCallback((name: string) => {
        updateFromSections([...sections, { name, entries: [] }]);
        setAddSectionOpen(false);
    }, [sections, updateFromSections]);

    const existingSectionNames = sections.map((s) => s.name);

    return (
        <Stack hasGutter>
            <StackItem>
                <ToggleGroup aria-label="Editor mode">
                    <ToggleGroupItem
                        text="Form"
                        buttonId="form"
                        isSelected={mode === "form"}
                        onChange={handleFormMode}
                    />
                    <ToggleGroupItem
                        text="Code"
                        buttonId="code"
                        isSelected={mode === "code"}
                        onChange={handleCodeMode}
                    />
                </ToggleGroup>
            </StackItem>

            {mode === "form" ? (
                <>
                    {sections.map((section, i) => (
                        <StackItem key={`${section.name}-${i}`}>
                            <SectionCard
                                sectionName={section.name}
                                entries={section.entries}
                                onUpdateEntry={(ei, val) => handleUpdateEntry(i, ei, val)}
                                onRemoveEntry={(ei) => handleRemoveEntry(i, ei)}
                                onAddEntry={(key) => handleAddEntry(i, key)}
                                onRemoveSection={() => handleRemoveSection(i)}
                            />
                        </StackItem>
                    ))}
                    <StackItem>
                        <Dropdown
                            isOpen={addSectionOpen}
                            onSelect={() => {}}
                            onOpenChange={setAddSectionOpen}
                            toggle={(toggleRef) => (
                                <MenuToggle
                                    ref={toggleRef}
                                    onClick={() => setAddSectionOpen(!addSectionOpen)}
                                    variant="secondary"
                                >
                                    <PlusCircleIcon /> Add section
                                </MenuToggle>
                            )}
                        >
                            <DropdownList>
                                {SECTIONS.filter((s) => !existingSectionNames.includes(s.name)).map((s) => (
                                    <DropdownItem
                                        key={s.name}
                                        description={s.description}
                                        onClick={() => handleAddSection(s.name)}
                                    >
                                        [{s.name}]
                                    </DropdownItem>
                                ))}
                                <DropdownItem
                                    key="__custom__"
                                    description="Enter a custom section name"
                                    onClick={() => {
                                        const name = prompt("Section name:");
                                        if (name) handleAddSection(name);
                                    }}
                                >
                                    Custom section
                                </DropdownItem>
                            </DropdownList>
                        </Dropdown>
                    </StackItem>
                </>
            ) : (
                <StackItem>
                    <CodeEditor value={content} onChange={handleCodeChange} />
                </StackItem>
            )}
        </Stack>
    );
}
