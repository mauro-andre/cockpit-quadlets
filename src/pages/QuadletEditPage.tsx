import React, { useState, useEffect, useCallback } from "react";
import {
    Button,
    Stack,
    StackItem,
    ActionGroup,
    Alert,
    Spinner,
    Split,
    SplitItem,
    Content,
    Label,
    Tabs,
    Tab,
    TabTitleText,
} from "@patternfly/react-core";
import type { PageState } from "../app";
import { QuadletEditor } from "../components/QuadletEditor";
import { JournalViewer } from "../components/JournalViewer";
import * as api from "../lib/api";

interface Props {
    name: string;
    navigate: (page: PageState) => void;
}

export function QuadletEditPage({ name, navigate }: Props) {
    const [content, setContent] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [status, setStatus] = useState<string>("unknown");
    const [actionLoading, setActionLoading] = useState(false);
    const [activeTab, setActiveTab] = useState<string | number>("editor");

    const loadFile = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const text = await api.readQuadletFile(name);
            setContent(text);
            const s = await api.getServiceStatus(name);
            setStatus(s);
        } catch (e) {
            setError(String(e));
        } finally {
            setLoading(false);
        }
    }, [name]);

    useEffect(() => { loadFile(); }, [loadFile]);

    const handleSave = useCallback(async () => {
        setSaving(true);
        setError(null);
        try {
            await api.writeQuadletFile(name, content);
            await api.daemonReload();
        } catch (e) {
            setError(String(e));
        } finally {
            setSaving(false);
        }
    }, [name, content]);

    const handleServiceAction = useCallback(async (action: "start" | "stop" | "restart") => {
        setActionLoading(true);
        setError(null);
        try {
            if (action === "start") await api.startService(name);
            else if (action === "stop") await api.stopService(name);
            else await api.restartService(name);
            const s = await api.getServiceStatus(name);
            setStatus(s);
        } catch (e) {
            setError(`Failed to ${action}: ${e}`);
        } finally {
            setActionLoading(false);
        }
    }, [name]);

    if (loading) {
        return <Spinner aria-label="Loading" />;
    }

    const statusColor = status === "active" ? "green" : status === "failed" ? "red" : "grey";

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
                        <Content component="h1">
                            {name} <Label color={statusColor}>{status}</Label>
                        </Content>
                    </SplitItem>
                </Split>
            </StackItem>

            {error && (
                <StackItem>
                    <Alert variant="danger" title={error} isInline />
                </StackItem>
            )}

            <StackItem>
                <Tabs activeKey={activeTab} onSelect={(_e, key) => setActiveTab(key)} isFilled>
                    <Tab eventKey="editor" title={<TabTitleText>Editor</TabTitleText>}>
                        <Stack hasGutter style={{ paddingTop: "16px" }}>
                            <StackItem>
                                <QuadletEditor content={content} onChange={setContent} />
                            </StackItem>
                            <StackItem>
                                <ActionGroup>
                                    <Button variant="primary" onClick={handleSave} isLoading={saving}>
                                        Save
                                    </Button>
                                    <Button
                                        variant="secondary"
                                        onClick={() => handleServiceAction("start")}
                                        isDisabled={status === "active" || actionLoading}
                                        isLoading={actionLoading}
                                    >
                                        Start
                                    </Button>
                                    <Button
                                        variant="secondary"
                                        onClick={() => handleServiceAction("stop")}
                                        isDisabled={status === "inactive" || actionLoading}
                                    >
                                        Stop
                                    </Button>
                                    <Button
                                        variant="secondary"
                                        onClick={() => handleServiceAction("restart")}
                                        isDisabled={actionLoading}
                                    >
                                        Restart
                                    </Button>
                                    <Button variant="link" onClick={() => navigate({ view: "list" })}>
                                        Cancel
                                    </Button>
                                </ActionGroup>
                            </StackItem>
                        </Stack>
                    </Tab>
                    <Tab eventKey="logs" title={<TabTitleText>Logs</TabTitleText>}>
                        <div style={{ paddingTop: "16px" }}>
                            {activeTab === "logs" && <JournalViewer serviceName={name} />}
                        </div>
                    </Tab>
                </Tabs>
            </StackItem>
        </Stack>
    );
}
