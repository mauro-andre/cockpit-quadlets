import React, { useState, useEffect, useCallback } from "react";
import {
    Button,
    Toolbar,
    ToolbarContent,
    ToolbarItem,
    EmptyState,
    EmptyStateBody,
    EmptyStateActions,
    EmptyStateFooter,
    Spinner,
    Label,
    Modal,
    ModalVariant,
    ModalHeader,
    ModalBody,
    ModalFooter,
    Alert,
} from "@patternfly/react-core";
import { Table, Thead, Tr, Th, Tbody, Td, ActionsColumn, IAction } from "@patternfly/react-table";
import type { PageState } from "../app";
import * as api from "../lib/api";

interface Props {
    navigate: (page: PageState) => void;
}

interface QuadletRow {
    name: string;
    type: "container" | "network" | "volume";
    status: "active" | "inactive" | "failed" | "unknown";
}

export function QuadletListPage({ navigate }: Props) {
    const [rows, setRows] = useState<QuadletRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
    const [actionLoading, setActionLoading] = useState<string | null>(null);

    const loadData = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const files = await api.listQuadletFiles();
            const items: QuadletRow[] = await Promise.all(
                files.map(async (f) => ({
                    name: f.name,
                    type: f.type,
                    status: await api.getServiceStatus(f.name),
                }))
            );
            setRows(items);
        } catch (e) {
            setError(String(e));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { loadData(); }, [loadData]);

    const handleAction = useCallback(async (name: string, action: "start" | "stop" | "restart") => {
        setActionLoading(name);
        try {
            if (action === "start") await api.startService(name);
            else if (action === "stop") await api.stopService(name);
            else await api.restartService(name);
            await loadData();
        } catch (e) {
            setError(`Failed to ${action} ${name}: ${e}`);
        } finally {
            setActionLoading(null);
        }
    }, [loadData]);

    const handleDelete = useCallback(async () => {
        if (!deleteTarget) return;
        setActionLoading(deleteTarget);
        try {
            await api.stopService(deleteTarget).catch(() => {});
            await api.deleteQuadletFile(deleteTarget);
            await api.daemonReload();
            setDeleteTarget(null);
            await loadData();
        } catch (e) {
            setError(`Failed to delete ${deleteTarget}: ${e}`);
        } finally {
            setActionLoading(null);
        }
    }, [deleteTarget, loadData]);

    const getRowActions = useCallback((row: QuadletRow): IAction[] => [
        { title: "Start", onClick: () => handleAction(row.name, "start"), isDisabled: row.status === "active" },
        { title: "Stop", onClick: () => handleAction(row.name, "stop"), isDisabled: row.status === "inactive" },
        { title: "Restart", onClick: () => handleAction(row.name, "restart") },
        { isSeparator: true },
        { title: "Edit", onClick: () => navigate({ view: "edit", name: row.name }) },
        { title: "Delete", onClick: () => setDeleteTarget(row.name), style: { color: "var(--pf-t--global--color--status--danger--default)" } },
    ], [handleAction, navigate]);

    if (loading) {
        return <Spinner aria-label="Loading quadlets" />;
    }

    const statusColor = (s: string) => {
        if (s === "active") return "green";
        if (s === "failed") return "red";
        return "grey";
    };

    return (
        <>
            {error && <Alert variant="danger" title={error} isInline />}

            <Toolbar>
                <ToolbarContent>
                    <ToolbarItem>
                        <Button variant="primary" onClick={() => navigate({ view: "new" })}>
                            Create Quadlet
                        </Button>
                    </ToolbarItem>
                    <ToolbarItem align={{ default: "alignEnd" }}>
                        <Button variant="plain" onClick={loadData}>Refresh</Button>
                    </ToolbarItem>
                </ToolbarContent>
            </Toolbar>

            {rows.length === 0 ? (
                <EmptyState titleText="No quadlets found" headingLevel="h2">
                    <EmptyStateBody>
                        Create a new quadlet file to get started managing your Podman containers, networks, and volumes.
                    </EmptyStateBody>
                    <EmptyStateFooter>
                        <EmptyStateActions>
                            <Button variant="primary" onClick={() => navigate({ view: "new" })}>
                                Create Quadlet
                            </Button>
                        </EmptyStateActions>
                    </EmptyStateFooter>
                </EmptyState>
            ) : (
                <Table aria-label="Quadlet files" variant="compact">
                    <Thead>
                        <Tr>
                            <Th>Name</Th>
                            <Th>Type</Th>
                            <Th>Status</Th>
                            <Td />
                        </Tr>
                    </Thead>
                    <Tbody>
                        {rows.map((row) => (
                            <Tr key={row.name}>
                                <Td dataLabel="Name">
                                    <Button variant="link" isInline onClick={() => navigate({ view: "edit", name: row.name })}>
                                        {row.name}
                                    </Button>
                                </Td>
                                <Td dataLabel="Type">{row.type}</Td>
                                <Td dataLabel="Status">
                                    {actionLoading === row.name ? (
                                        <Spinner size="sm" aria-label="Loading" />
                                    ) : (
                                        <Label color={statusColor(row.status)}>{row.status}</Label>
                                    )}
                                </Td>
                                <Td isActionCell>
                                    <ActionsColumn items={getRowActions(row)} />
                                </Td>
                            </Tr>
                        ))}
                    </Tbody>
                </Table>
            )}

            {deleteTarget && (
                <Modal
                    variant={ModalVariant.small}
                    isOpen
                    onClose={() => setDeleteTarget(null)}
                >
                    <ModalHeader title={`Delete ${deleteTarget}?`} />
                    <ModalBody>
                        This will stop the service and permanently delete the quadlet file. This action cannot be undone.
                    </ModalBody>
                    <ModalFooter>
                        <Button variant="danger" onClick={handleDelete} isLoading={!!actionLoading}>
                            Delete
                        </Button>
                        <Button variant="link" onClick={() => setDeleteTarget(null)}>
                            Cancel
                        </Button>
                    </ModalFooter>
                </Modal>
            )}
        </>
    );
}
