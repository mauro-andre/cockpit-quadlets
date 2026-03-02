let _isRootless: boolean | null = null;

async function isRootless(): Promise<boolean> {
    if (_isRootless !== null) return _isRootless;
    try {
        const uid = (await cockpit.spawn(["id", "-u"])).trim();
        _isRootless = uid !== "0";
    } catch {
        _isRootless = true;
    }
    return _isRootless;
}

export async function getQuadletDir(): Promise<string> {
    const rootless = await isRootless();
    if (rootless) {
        const home = (await cockpit.spawn(["sh", "-c", "echo $HOME"])).trim();
        return `${home}/.config/containers/systemd`;
    }
    return "/etc/containers/systemd";
}

function systemctlArgs(args: string[]): string[] {
    // --user flag is added for rootless; for rootful we don't add it
    // Since cockpit runs as the logged-in user, we always use --user
    return ["systemctl", "--user", ...args];
}

export interface QuadletFileInfo {
    name: string;
    type: "container" | "network" | "volume";
    path: string;
}

function getFileType(name: string): "container" | "network" | "volume" | null {
    if (name.endsWith(".container")) return "container";
    if (name.endsWith(".network")) return "network";
    if (name.endsWith(".volume")) return "volume";
    return null;
}

function getServiceName(name: string): string {
    // Quadlet generates a service name from the file name
    // e.g., my-app.container → my-app.service
    const base = name.replace(/\.(container|network|volume)$/, "");
    return `${base}.service`;
}

export async function listQuadletFiles(): Promise<QuadletFileInfo[]> {
    const dir = await getQuadletDir();
    try {
        const output = await cockpit.spawn([
            "find", dir, "-maxdepth", "1",
            "-name", "*.container",
            "-o", "-name", "*.network",
            "-o", "-name", "*.volume",
        ]);
        const files: QuadletFileInfo[] = [];
        for (const line of output.trim().split("\n")) {
            if (!line) continue;
            const name = line.split("/").pop()!;
            const type = getFileType(name);
            if (type) {
                files.push({ name, type, path: line });
            }
        }
        return files.sort((a, b) => a.name.localeCompare(b.name));
    } catch {
        // Directory might not exist yet
        return [];
    }
}

export async function readQuadletFile(name: string): Promise<string> {
    const dir = await getQuadletDir();
    return cockpit.file(`${dir}/${name}`).read();
}

export async function writeQuadletFile(name: string, content: string): Promise<void> {
    const dir = await getQuadletDir();
    // Ensure directory exists
    await cockpit.spawn(["mkdir", "-p", dir]);
    await cockpit.file(`${dir}/${name}`).replace(content);
}

export async function deleteQuadletFile(name: string): Promise<void> {
    const dir = await getQuadletDir();
    await cockpit.file(`${dir}/${name}`).replace(null);
}

export async function daemonReload(): Promise<void> {
    await cockpit.spawn(systemctlArgs(["daemon-reload"]));
}

export async function startService(name: string): Promise<void> {
    const service = getServiceName(name);
    await cockpit.spawn(systemctlArgs(["start", service]));
}

export async function stopService(name: string): Promise<void> {
    const service = getServiceName(name);
    await cockpit.spawn(systemctlArgs(["stop", service]));
}

export async function restartService(name: string): Promise<void> {
    const service = getServiceName(name);
    await cockpit.spawn(systemctlArgs(["restart", service]));
}

export function streamServiceLogs(
    name: string,
    lines: number,
    onData: (data: string) => void,
): CockpitProcess {
    const service = getServiceName(name);
    const proc = cockpit.spawn([
        "journalctl", "--user", "-u", service,
        "-f", "--no-pager", "-n", String(lines), "-o", "short-iso",
    ]);
    proc.stream(onData);
    return proc;
}

export async function getServiceStatus(name: string): Promise<"active" | "inactive" | "failed" | "unknown"> {
    const service = getServiceName(name);
    try {
        const status = (await cockpit.spawn(systemctlArgs(["is-active", service]))).trim();
        if (status === "active" || status === "inactive" || status === "failed") {
            return status;
        }
        return "unknown";
    } catch {
        return "inactive";
    }
}
