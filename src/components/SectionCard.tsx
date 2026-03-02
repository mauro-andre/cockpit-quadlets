import React from "react";
import {
    Card,
    CardHeader,
    CardBody,
    CardTitle,
    Button,
    Content,
} from "@patternfly/react-core";
import { TimesIcon } from "@patternfly/react-icons";
import { EntryRow } from "./EntryRow";
import { AddDirectiveDropdown } from "./AddDirectiveDropdown";
import type { QuadletEntry } from "../lib/quadlet.parser";
import { getSectionSpec, getDirectiveSpec } from "../lib/quadlet.directives";

interface Props {
    sectionName: string;
    entries: QuadletEntry[];
    onUpdateEntry: (index: number, value: string) => void;
    onRemoveEntry: (index: number) => void;
    onAddEntry: (key: string) => void;
    onRemoveSection: () => void;
}

export function SectionCard({
    sectionName,
    entries,
    onUpdateEntry,
    onRemoveEntry,
    onAddEntry,
    onRemoveSection,
}: Props) {
    const sectionSpec = getSectionSpec(sectionName);

    return (
        <Card>
            <CardHeader
                actions={{
                    actions: (
                        <Button variant="plain" aria-label="Remove section" onClick={onRemoveSection}>
                            <TimesIcon />
                        </Button>
                    ),
                }}
            >
                <CardTitle>{`[${sectionName}]`}</CardTitle>
                {sectionSpec && (
                    <Content component="small">{sectionSpec.description}</Content>
                )}
            </CardHeader>
            <CardBody>
                {entries.map((entry, i) => (
                    <EntryRow
                        key={`${entry.key}-${i}`}
                        directiveKey={entry.key}
                        value={entry.value}
                        spec={getDirectiveSpec(sectionName, entry.key)}
                        onChange={(val) => onUpdateEntry(i, val)}
                        onRemove={() => onRemoveEntry(i)}
                    />
                ))}
                {sectionSpec && (
                    <AddDirectiveDropdown
                        directives={sectionSpec.directives}
                        existingKeys={entries.map((e) => e.key)}
                        onAdd={onAddEntry}
                    />
                )}
            </CardBody>
        </Card>
    );
}
