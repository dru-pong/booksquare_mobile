/**
 * WatermelonDB database initialization.
 *
 * Uses LokiJS adapter for Expo compatibility (no native SQLite needed).
 * This means it works on Expo Go without ejecting.
 */

import { Database } from "@nozbe/watermelondb";
import LokiJSAdapter from "@nozbe/watermelondb/adapters/lokijs";
import schema from "./schema";

const adapter = new LokiJSAdapter({
  schema,
  useWebWorker: false,
  useIncrementalIndexedDB: true,
});

const database = new Database({
  adapter,
  modelClasses: [],  // WatermelonDB models optional for raw sync
});

export default database;
