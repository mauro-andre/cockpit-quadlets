import React, { useState, useCallback } from "react";
import {
    Button,
    TextInput,
    FormGroup,
    ToggleGroup,
    ToggleGroupItem,
    Stack,
    StackItem,
    ActionGroup,
    Alert,
    Split,
    SplitItem,
    Content,
} from "@patternfly/react-core";
import type { PageState } from "../app";
import { QuadletEditor } from "../components/QuadletEditor";
import { serializeQuadlet, type QuadletEntry } from "../lib/quadlet.parser";
import { getSectionsForType } from "../lib/quadlet.directives";
import * as api from "../lib/api";

interface Props {
    navigate: (page: PageState) => void;
}

type QuadletType = "container" | "network" | "volume";

function getTemplate(type: QuadletType): string {
    const sectionNames = getSectionsForType(type);
    const sections = sectionNames.map((name) => ({ name, entries: [] as QuadletEntry[] }));

    // Add sensible defaults
    if (type === "container") {
        const container = sections.find((s) => s.name === "Container");
        if (container) {
            container.entries.push({ key: "Image", value: "" });
        }
        const install = sections.find((s) => s.name === "Install");
        if (install) {
            install.entries.push({ key: "WantedBy", value: "default.target" });
        }
    }

    return serializeQuadlet(sections);
}

export function QuadletNewPage({ navigate }: Props) {
    const [type, setType] = useState<QuadletType>("container");
    const [name, setName] = useState("");
    const [content, setContent] = useState(() => getTemplate("container"));
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSelectContainer = useCallback((_e: unknown, selected: boolean) => {
        if (!selected) return;
        setType("container");
        setContent(getTemplate("container"));
    }, []);
    const handleSelectNetwork = useCallback((_e: unknown, selected: boolean) => {
        if (!selected) return;
        setType("network");
        setContent(getTemplate("network"));
    }, []);
    const handleSelectVolume = useCallback((_e: unknown, selected: boolean) => {
        if (!selected) return;
        setType("volume");
        setContent(getTemplate("volume"));
    }, []);

    const handleSave = useCallback(async () => {
        if (!name.trim()) {
            setError("Name is required");
            return;
        }
        const fileName = name.includes(".") ? name : `${name}.${type}`;
        setSaving(true);
        setError(null);
        try {
            await api.writeQuadletFile(fileName, content);
            await api.daemonReload();
            navigate({ view: "list" });
        } catch (e) {
            setError(String(e));
        } finally {
            setSaving(false);
        }
    }, [name, type, content, navigate]);

    return (
        <Stack hasGutter>
            <StackItem>
                <Split hasGutter>
                    <SplitItem>
                        <Button variant="secondary" onClick={() => navigate({ view: "list" })}>
                            Back
                        </Button>
                    </SplitItem>
                    <SplitItem isFilled>
                        <Content component="h1">Create Quadlet</Content>
                    </SplitItem>
                </Split>
            </StackItem>

            {error && (
                <StackItem>
                    <Alert variant="danger" title={error} isInline />
                </StackItem>
            )}

            <StackItem>
                <FormGroup label="Type" fieldId="quadlet-type">
                    <ToggleGroup aria-label="Quadlet type">
                        <ToggleGroupItem text="Container" buttonId="container" isSelected={type === "container"} onChange={handleSelectContainer} />
                        <ToggleGroupItem text="Network" buttonId="network" isSelected={type === "network"} onChange={handleSelectNetwork} />
                        <ToggleGroupItem text="Volume" buttonId="volume" isSelected={type === "volume"} onChange={handleSelectVolume} />
                    </ToggleGroup>
                </FormGroup>
            </StackItem>

            <StackItem>
                <FormGroup label="File name" fieldId="quadlet-name" isRequired>
                    <TextInput
                        id="quadlet-name"
                        value={name}
                        onChange={(_e, val) => setName(val)}
                        placeholder={`my-service.${type}`}
                        isRequired
                    />
                </FormGroup>
            </StackItem>

            <StackItem>
                <QuadletEditor content={content} onChange={setContent} />
            </StackItem>

            <StackItem>
                <ActionGroup>
                    <Button variant="primary" onClick={handleSave} isLoading={saving}>
                        Save
                    </Button>
                    <Button variant="link" onClick={() => navigate({ view: "list" })}>
                        Cancel
                    </Button>
                </ActionGroup>
            </StackItem>
        </Stack>
    );
}
