import { DeleteObjectCommand, GetObjectCommand, HeadObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import type { Readable } from 'node:stream';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { ObjectStorage, UploadUrlResult } from '../../domain/services/object-storage';
import { envs } from '../../config/envs';

const UPLOAD_URL_TTL_SECONDS = 5 * 60;
const DOWNLOAD_URL_TTL_SECONDS = 15 * 60;

export class R2Storage implements ObjectStorage {
  readonly name = 'r2';
  private readonly client: S3Client;
  private readonly bucket: string;

  constructor() {
    if (!envs.R2_ACCOUNT_ID || !envs.R2_ACCESS_KEY_ID || !envs.R2_SECRET_ACCESS_KEY || !envs.R2_BUCKET) {
      throw new Error('Faltan variables de entorno de R2 (R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET)');
    }

    this.bucket = envs.R2_BUCKET;
    this.client = new S3Client({
      region: 'auto',
      endpoint: envs.R2_ENDPOINT || `https://${envs.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      forcePathStyle: true,
      credentials: {
        accessKeyId: envs.R2_ACCESS_KEY_ID,
        secretAccessKey: envs.R2_SECRET_ACCESS_KEY,
      },
    });
  }

  async getUploadUrl(objectKey: string, contentType: string): Promise<UploadUrlResult> {
    const command = new PutObjectCommand({ Bucket: this.bucket, Key: objectKey, ContentType: contentType });
    const url = await getSignedUrl(this.client, command, { expiresIn: UPLOAD_URL_TTL_SECONDS });
    return { url, objectKey };
  }

  async getDownloadUrl(objectKey: string): Promise<string> {
    const command = new GetObjectCommand({ Bucket: this.bucket, Key: objectKey });
    return getSignedUrl(this.client, command, { expiresIn: DOWNLOAD_URL_TTL_SECONDS });
  }

  async delete(objectKey: string): Promise<void> {
    await this.client.send(new DeleteObjectCommand({ Bucket: this.bucket, Key: objectKey }));
  }

  async exists(objectKey: string): Promise<boolean> {
    try {
      await this.client.send(new HeadObjectCommand({ Bucket: this.bucket, Key: objectKey }));
      return true;
    } catch {
      return false;
    }
  }

  async read(objectKey: string): Promise<Buffer> {
    const result = await this.client.send(new GetObjectCommand({ Bucket: this.bucket, Key: objectKey }));
    const stream = result.Body as Readable;
    const chunks: Buffer[] = [];
    for await (const chunk of stream) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    return Buffer.concat(chunks);
  }

  async write(objectKey: string, data: Buffer, contentType: string): Promise<void> {
    await this.client.send(
      new PutObjectCommand({ Bucket: this.bucket, Key: objectKey, Body: data, ContentType: contentType }),
    );
  }
}
