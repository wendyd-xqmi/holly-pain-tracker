import type { Storage } from './diary';
import { memoryStorage } from './memory';

export const openStorage = async (): Promise<Storage> => memoryStorage();
