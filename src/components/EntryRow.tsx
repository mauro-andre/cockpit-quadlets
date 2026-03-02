import React from "react";
import {
    TextInput,
    Button,
    Split,
    SplitItem,
    FormGroup,
    FormSelect,
    FormSelectOption,
} from "@patternfly/react-core";
import { TimesIcon } from "@patternfly/react-icons";
import type { DirectiveSpec } from "../lib/quadlet.directives";

interface Props {
    directiveKey: string;
    value: string;
    spec: DirectiveSpec | undefined;
    onChange: (value: string) => void;
    onRemove: () => void;
}

export function EntryRow({ directiveKey, value, spec, onChange, onRemove }: Props) {
    if (spec?.fieldType === "pair" && spec.separator) {
        const sepIdx = value.indexOf(spec.separator);
        const left = sepIdx >= 0 ? value.slice(0, sepIdx) : value;
        const right = sepIdx >= 0 ? value.slice(sepIdx + 1) : "";

        return (
            <Split hasGutter>
                <SplitItem isFilled>
                    <FormGroup label={spec.leftLabel || "Key"} fieldId={`${directiveKey}-left`}>
                        <TextInput
                            id={`${directiveKey}-left`}
                            value={left}
                            onChange={(_e, val) => onChange(`${val}${spec.separator}${right}`)}
                            placeholder={spec.leftLabel}
                        />
                    </FormGroup>
                </SplitItem>
                <SplitItem isFilled>
                    <FormGroup label={spec.rightLabel || "Value"} fieldId={`${directiveKey}-right`}>
                        <TextInput
                            id={`${directiveKey}-right`}
                            value={right}
                            onChange={(_e, val) => onChange(`${left}${spec.separator}${val}`)}
                            placeholder={spec.rightLabel}
                        />
                    </FormGroup>
                </SplitItem>
                <SplitItem>
                    <Button variant="plain" aria-label="Remove" onClick={onRemove} style={{ marginTop: "30px" }}>
                        <TimesIcon />
                    </Button>
                </SplitItem>
            </Split>
        );
    }

    if (spec?.fieldType === "select" && spec.options) {
        const isCustom = !spec.options.some((o) => o.value === value) && value !== "";

        return (
            <Split hasGutter>
                <SplitItem isFilled>
                    <FormGroup label={directiveKey} fieldId={`${directiveKey}-select`}>
                        <FormSelect
                            id={`${directiveKey}-select`}
                            value={isCustom ? "__custom__" : value}
                            onChange={(_e, val) => {
                                if (val === "__custom__") {
                                    onChange("");
                                } else {
                                    onChange(val);
                                }
                            }}
                        >
                            <FormSelectOption key="" value="" label="— Select —" />
                            {spec.options.map((opt) => (
                                <FormSelectOption
                                    key={opt.value}
                                    value={opt.value}
                                    label={`${opt.value} — ${opt.description}`}
                                />
                            ))}
                            <FormSelectOption key="__custom__" value="__custom__" label="Custom..." />
                        </FormSelect>
                    </FormGroup>
                </SplitItem>
                {isCustom && (
                    <SplitItem isFilled>
                        <FormGroup label="Custom value" fieldId={`${directiveKey}-custom`}>
                            <TextInput
                                id={`${directiveKey}-custom`}
                                value={value}
                                onChange={(_e, val) => onChange(val)}
                            />
                        </FormGroup>
                    </SplitItem>
                )}
                <SplitItem>
                    <Button variant="plain" aria-label="Remove" onClick={onRemove} style={{ marginTop: "30px" }}>
                        <TimesIcon />
                    </Button>
                </SplitItem>
            </Split>
        );
    }

    // Default: text input
    return (
        <Split hasGutter>
            <SplitItem isFilled>
                <FormGroup label={directiveKey} fieldId={`${directiveKey}-text`}>
                    <TextInput
                        id={`${directiveKey}-text`}
                        value={value}
                        onChange={(_e, val) => onChange(val)}
                        placeholder={spec?.description}
                    />
                </FormGroup>
            </SplitItem>
            <SplitItem>
                <Button variant="plain" aria-label="Remove" onClick={onRemove} style={{ marginTop: "30px" }}>
                    <TimesIcon />
                </Button>
            </SplitItem>
        </Split>
    );
}
