import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import type { FileStore } from "./FileStore";

/** Keeps files under one folder on this machine. */
export class LocalFiles implements FileStore {
  constructor(private readonly folder: string) {}

  async write(name: string, bytes: Uint8Array): Promise<void> {
    const file = path.join(this.folder, name);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, bytes);
  }

  read(name: string): Promise<Uint8Array | null> {
    return readFile(path.join(this.folder, name)).catch(() => null);
  }

  remove(name: string): Promise<void> {
    return rm(path.join(this.folder, name), { force: true });
  }
}
