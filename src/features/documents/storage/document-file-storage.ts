export interface DocumentFileStorage {
    save(id: string, file: Blob): Promise<void>;

    get(id: string): Promise<Blob | null>;

    delete(id: string): Promise<void>;
}