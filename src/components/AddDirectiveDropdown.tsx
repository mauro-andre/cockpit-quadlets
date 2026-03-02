import React, { useState, useRef, useEffect } from "react";
import {
    Dropdown,
    DropdownItem,
    DropdownList,
    MenuToggle,
    SearchInput,
    Divider,
} from "@patternfly/react-core";
import { PlusCircleIcon } from "@patternfly/react-icons";
import type { DirectiveSpec } from "../lib/quadlet.directives";

interface Props {
    directives: DirectiveSpec[];
    existingKeys: string[];
    onAdd: (key: string) => void;
}

export function AddDirectiveDropdown({ directives, existingKeys, onAdd }: Props) {
    const [isOpen, setIsOpen] = useState(false);
    const [filter, setFilter] = useState("");
    const searchRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isOpen && searchRef.current) {
            setTimeout(() => searchRef.current?.focus(), 50);
        }
    }, [isOpen]);

    const filtered = directives.filter((d) => {
        // Show repeatable directives always; hide non-repeatable if already present
        if (!d.repeatable && existingKeys.includes(d.key)) return false;
        if (!filter) return true;
        const q = filter.toLowerCase();
        return d.key.toLowerCase().includes(q) || d.description.toLowerCase().includes(q);
    });

    const handleSelect = (key: string) => {
        onAdd(key);
        setIsOpen(false);
        setFilter("");
    };

    return (
        <Dropdown
            isOpen={isOpen}
            onSelect={() => {}}
            onOpenChange={setIsOpen}
            toggle={(toggleRef) => (
                <MenuToggle
                    ref={toggleRef}
                    onClick={() => setIsOpen(!isOpen)}
                    variant="plain"
                >
                    <PlusCircleIcon /> Add directive
                </MenuToggle>
            )}
            popperProps={{ minWidth: "300px", maxWidth: "400px" }}
        >
            <div style={{ padding: "8px" }}>
                <SearchInput
                    ref={searchRef}
                    placeholder="Search directives..."
                    value={filter}
                    onChange={(_e, val) => setFilter(val)}
                    onClear={() => setFilter("")}
                />
            </div>
            <Divider />
            <DropdownList style={{ maxHeight: "300px", overflow: "auto" }}>
                {filtered.map((d) => (
                    <DropdownItem
                        key={d.key}
                        description={d.description}
                        onClick={() => handleSelect(d.key)}
                    >
                        {d.key}
                    </DropdownItem>
                ))}
                <Divider />
                <DropdownItem
                    key="__custom__"
                    description="Enter a custom directive key"
                    onClick={() => {
                        const key = prompt("Directive key:");
                        if (key) handleSelect(key);
                    }}
                >
                    Custom directive
                </DropdownItem>
            </DropdownList>
        </Dropdown>
    );
}
