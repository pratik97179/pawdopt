import { AwsClient } from "aws4fetch";
import type { FileStore } from "./FileStore";

const RETRIES = 3;

export type R2Bucket = Readonly<{
  /** Address of the bucket, without a slash at the end. */
  url: string;
  accessKeyId: string;
  secretAccessKey: string;
}>;

/** Keeps files in a private Cloudflare R2 bucket. */
export class R2Files implements FileStore {
  private readonly client: AwsClient;
  private readonly url: string;

  constructor({ url, accessKeyId, secretAccessKey }: R2Bucket) {
    this.url = url;
    this.client = new AwsClient({
      accessKeyId,
      secretAccessKey,
      service: "s3",
      region: "auto",
      retries: RETRIES,
    });
  }

  async write(name: string, bytes: Uint8Array): Promise<void> {
    await this.ask("PUT", name, {
      body: new Uint8Array(bytes),
      headers: { "Content-Type": "image/webp" },
    });
  }

  async read(name: string): Promise<Uint8Array | null> {
    const response = await this.ask("GET", name);
    return response && new Uint8Array(await response.arrayBuffer());
  }

  async remove(name: string): Promise<void> {
    await this.ask("DELETE", name);
  }

  /** Sends one request; null when there is no such file. */
  private async ask(method: string, name: string, init: RequestInit = {}) {
    const response = await this.client.fetch(`${this.url}/${name}`, {
      ...init,
      method,
      cache: "no-store",
    });
    if (response.ok) return response;
    await response.body?.cancel();
    if (response.status === 404 && method !== "PUT") return null;
    throw new Error(`R2 answered ${response.status} to ${method}`);
  }
}
