import { envs } from '../../config';
import { ObjectStorage } from '../../domain/services';
import { localDiskStorage, R2Storage } from '../storage';

export function createObjectStorage(): ObjectStorage {
  if (envs.STORAGE_DRIVER === 'r2') return new R2Storage();
  return localDiskStorage;
}

export const objectStorage = createObjectStorage();
