import { envs } from '../../config/envs';
import { ObjectStorage } from '../../domain/services/object-storage';
import { localDiskStorage } from '../storage/local-disk.storage.impl';
import { R2Storage } from '../storage/r2.storage.impl';

export function createObjectStorage(): ObjectStorage {
  if (envs.STORAGE_DRIVER === 'r2') return new R2Storage();
  return localDiskStorage;
}

export const objectStorage = createObjectStorage();
