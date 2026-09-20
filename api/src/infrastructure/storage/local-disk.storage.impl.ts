import fs from 'node:fs/promises';
import path from 'node:path';
import { ObjectStorage, UploadUrlResult } from '../../domain/services/object-storage';

const UPLOADS_DIR = path.join(process.cwd(), 'uploads');

export class LocalDiskStorage implements ObjectStorage {
  readonly name = 'local-disk';

  async getUploadUrl(objectKey: string, _contentType: string): Promise<UploadUrlResult> {
    return { url: `/api/uploads/${objectKey}`, objectKey };
  }

  async getDownloadUrl(objectKey: string): Promise<string> {
    return `/api/uploads/${objectKey}`;
  }

  async delete(objectKey: string): Promise<void> {
    const filePath = this.resolvePath(objectKey);
    await fs.rm(filePath, { force: true });
  }

  async exists(objectKey: string): Promise<boolean> {
    try {
      await fs.access(this.resolvePath(objectKey));
      return true;
    } catch {
      return false;
    }
  }

  async write(objectKey: string, data: Buffer, _contentType?: string): Promise<void> {
    const filePath = this.resolvePath(objectKey);
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, data);
  }

  async read(objectKey: string): Promise<Buffer> {
    return fs.readFile(this.resolvePath(objectKey));
  }

  private resolvePath(objectKey: string): string {
    const normalized = path.normalize(objectKey).replace(/^(\.\.[/\\])+/, '');
    return path.join(UPLOADS_DIR, normalized);
  }
}

export const localDiskStorage = new LocalDiskStorage();
