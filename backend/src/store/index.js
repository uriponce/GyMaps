// Thin façade so routes don't care whether persistence is Postgres or in-memory.

import { hasDatabase } from '../config.js';
import { memoryStore } from './memoryStore.js';
import { sqlStore } from './sqlStore.js';

export const store = hasDatabase ? sqlStore : memoryStore;
export const persistenceMode = hasDatabase ? 'postgres' : 'memory';
