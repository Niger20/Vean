export interface UploadUrlResult {
  url: string;
  objectKey: string;
}

export interface ObjectStorage {
  getUploadUrl(objectKey: string, contentType: string): Promise<UploadUrlResult>;
  getDownloadUrl(objectKey: string): Promise<string>;
  delete(objectKey: string): Promise<void>;
  exists(objectKey: string): Promise<boolean>;
  read(objectKey: string): Promise<Buffer>;
  write(objectKey: string, data: Buffer, contentType: string): Promise<void>;
  readonly name: string;
}
