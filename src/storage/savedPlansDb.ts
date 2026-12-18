import type {
  GeminiWorkoutPlanResponse,
  GenerationMetadata,
  SavedWorkoutPlanRecord,
  TraineeQuestionnaire,
} from '../../shared/types.ts';

const DB_NAME = 'fait_workout_plans_db';
const DB_VERSION = 1;
const STORE_NAME = 'saved_plans';

export interface SavedPlansRepository {
  listPlans(): Promise<SavedWorkoutPlanRecord[]>;
  getPlan(id: string): Promise<SavedWorkoutPlanRecord | null>;
  savePlan(input: {
    custom_title?: string;
    questionnaire: TraineeQuestionnaire;
    plan: GeminiWorkoutPlanResponse;
    generation_metadata: GenerationMetadata;
  }): Promise<SavedWorkoutPlanRecord>;
  renamePlan(id: string, customTitle: string): Promise<SavedWorkoutPlanRecord>;
  deletePlan(id: string): Promise<void>;
}

function openPlansDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('المتصفح الحالي لا يدعم IndexedDB لحفظ الخطط محلياً.'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('created_at', 'created_at', { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('تعذر فتح قاعدة البيانات المحلية IndexedDB.'));
  });
}

function runTransaction<T>(
  mode: IDBTransactionMode,
  executor: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> {
  return openPlansDatabase().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, mode);
        const store = tx.objectStore(STORE_NAME);
        const req = executor(store);

        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error ?? new Error('فشلت عملية قاعدة البيانات المحلية.'));
        tx.oncomplete = () => db.close();
        tx.onerror = () => {
          db.close();
          reject(tx.error ?? new Error('فشل إتمام المعاملة في IndexedDB.'));
        };
      })
  );
}

class IndexedDbSavedPlansRepository implements SavedPlansRepository {
  async listPlans(): Promise<SavedWorkoutPlanRecord[]> {
    const items = await runTransaction<SavedWorkoutPlanRecord[]>('readonly', (store) =>
      store.getAll()
    );
    return (items ?? []).sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }

  async getPlan(id: string): Promise<SavedWorkoutPlanRecord | null> {
    const item = await runTransaction<SavedWorkoutPlanRecord | undefined>('readonly', (store) =>
      store.get(id)
    );
    return item ?? null;
  }

  async savePlan(input: {
    custom_title?: string;
    questionnaire: TraineeQuestionnaire;
    plan: GeminiWorkoutPlanResponse;
    generation_metadata: GenerationMetadata;
  }): Promise<SavedWorkoutPlanRecord> {
    const now = new Date().toISOString();
    const record: SavedWorkoutPlanRecord = {
      id:
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `plan_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      custom_title: input.custom_title?.trim() || input.plan.plan_title,
      created_at: now,
      updated_at: now,
      questionnaire: structuredClone(input.questionnaire),
      plan: structuredClone(input.plan),
      generation_metadata: structuredClone(input.generation_metadata),
    };

    await runTransaction('readwrite', (store) => store.put(record));
    return record;
  }

  async renamePlan(id: string, customTitle: string): Promise<SavedWorkoutPlanRecord> {
    const existing = await this.getPlan(id);
    if (!existing) {
      throw new Error('الخطة المطلوب إعادة تسميتها غير موجودة.');
    }
    const updated: SavedWorkoutPlanRecord = {
      ...existing,
      custom_title: customTitle.trim() || existing.plan.plan_title,
      updated_at: new Date().toISOString(),
    };
    await runTransaction('readwrite', (store) => store.put(updated));
    return updated;
  }

  async deletePlan(id: string): Promise<void> {
    await runTransaction('readwrite', (store) => store.delete(id));
  }
}

export const savedPlansDb: SavedPlansRepository = new IndexedDbSavedPlansRepository();
