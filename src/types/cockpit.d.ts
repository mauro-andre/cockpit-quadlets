interface CockpitFile {
    read(): Promise<string>;
    replace(content: string | null): Promise<void>;
    watch(callback: (content: string | null) => void): { remove(): void };
    close(): void;
}

interface CockpitFileOptions {
    syntax?: {
        parse(content: string): unknown;
        stringify(obj: unknown): string;
    };
    superuser?: "try" | "require";
}

interface SpawnOptions {
    superuser?: "try" | "require";
    err?: "out" | "ignore" | "message";
    environ?: string[];
    directory?: string;
}

interface CockpitProcess extends Promise<string> {
    input(data: string): CockpitProcess;
    stream(callback: (data: string) => void): CockpitProcess;
    close(problem?: string): void;
}

interface Cockpit {
    file(path: string, options?: CockpitFileOptions): CockpitFile;
    spawn(args: string[], options?: SpawnOptions): CockpitProcess;
    format_bytes(bytes: number): string;
    transport: {
        csrf_token: string;
        origin: string;
        host: string;
    };
}

declare const cockpit: Cockpit;
