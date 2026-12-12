import type { StorageAdapter } from '../core/storage/storage.adapter';
import type { Place, Collection, Trip, Category, VibeTag, AppState, ScoutConversation } from '../core/models';

/**
 * In-memory implementation of StorageAdapter for tests.
 * Never hit real IndexedDB in tests.
 */
export function fakeStorageAdapter(): StorageAdapter {
  let places: Place[] = [];
  let collections: Collection[] = [];
  let trips: Trip[] = [];
  let categories: Category[] = [];
  let vibeTags: VibeTag[] = [];
  let scoutConversations: ScoutConversation[] = [];
  let appState: AppState | undefined;

  return {
    // Places
    getPlaces: async (): Promise<Place[]> => places.map((p) => ({ ...p })),
    getPlace: async (id: string): Promise<Place | undefined> => {
      const p = places.find((x) => x.id === id && !x.deletedAt);
      return p ? { ...p } : undefined;
    },
    upsertPlace: async (p: Place): Promise<void> => {
      const i = places.findIndex((x) => x.id === p.id);
      if (i >= 0) places[i] = { ...p };
      else places.push({ ...p });
    },
    deletePlace: async (id: string): Promise<void> => {
      const p = places.find((x) => x.id === id);
      if (p) {
        const now = new Date().toISOString();
        p.deletedAt = now;
        p.updatedAt = now;
      }
    },

    // Collections
    getCollections: async (): Promise<Collection[]> => collections.map((c) => ({ ...c })),
    upsertCollection: async (c: Collection): Promise<void> => {
      const i = collections.findIndex((x) => x.id === c.id);
      if (i >= 0) collections[i] = { ...c };
      else collections.push({ ...c });
    },
    deleteCollection: async (id: string): Promise<void> => {
      const c = collections.find((x) => x.id === id);
      if (c) {
        const now = new Date().toISOString();
        c.deletedAt = now;
        c.updatedAt = now;
      }
    },

    // Trips
    getTrips: async (): Promise<Trip[]> => trips.filter((t) => !t.deletedAt).map(t => ({ ...t })),
    upsertTrip: async (t: Trip): Promise<void> => {
      const i = trips.findIndex((x) => x.id === t.id);
      if (i >= 0) trips[i] = { ...t };
      else trips.push({ ...t });
    },
    deleteTrip: async (id: string): Promise<void> => {
      const t = trips.find((x) => x.id === id);
      if (t) t.deletedAt = new Date().toISOString();
    },

    // Categories
    getCategories: async (): Promise<Category[]> => categories.map(c => ({ ...c })),
    upsertCategory: async (c: Category): Promise<void> => {
      const i = categories.findIndex((x) => x.id === c.id);
      if (i >= 0) categories[i] = { ...c };
      else categories.push({ ...c });
    },
    deleteCategory: async (id: string): Promise<void> => {
      const i = categories.findIndex((x) => x.id === id);
      if (i >= 0) categories.splice(i, 1);
    },

    // Vibe tags
    getVibeTags: async (): Promise<VibeTag[]> => vibeTags.map(t => ({ ...t })),
    upsertVibeTag: async (t: VibeTag): Promise<void> => {
      const i = vibeTags.findIndex((x) => x.id === t.id);
      if (i >= 0) vibeTags[i] = { ...t };
      else vibeTags.push({ ...t });
    },
    deleteVibeTag: async (id: string): Promise<void> => {
      const i = vibeTags.findIndex((x) => x.id === id);
      if (i >= 0) vibeTags.splice(i, 1);
    },

    // Scout Conversations
    getScoutConversations: async (): Promise<ScoutConversation[]> => scoutConversations.map(sc => ({ ...sc })),
    upsertScoutConversation: async (sc: ScoutConversation): Promise<void> => {
      const i = scoutConversations.findIndex((x) => x.id === sc.id);
      if (i >= 0) scoutConversations[i] = { ...sc };
      else scoutConversations.push({ ...sc });
    },
    deleteScoutConversation: async (id: string): Promise<void> => {
      const i = scoutConversations.findIndex((x) => x.id === id);
      if (i >= 0) scoutConversations.splice(i, 1);
    },

    // App state
    getAppState: async (): Promise<AppState | undefined> => (appState ? { ...appState } : undefined),
    setAppState: async (s: AppState | undefined): Promise<void> => {
      appState = s ? { ...s } : undefined;
    },

    // Maintenance
    exportAll: async () => ({
      wayfinder: {
        schemaVersion: 1 as const,
        exportedAt: new Date().toISOString(),
        exportedBy: 'fake',
        checksum: 'sha256:fake',
      },
      data: {
        places: places.filter((p) => !p.deletedAt).map((p) => ({ ...p })),
        collections: collections.filter((c) => !c.deletedAt).map((c) => ({ ...c })),
        trips: trips.filter((t) => !t.deletedAt).map((t) => ({ ...t })),
        categories: categories.map((c) => ({ ...c })),
        vibeTags: vibeTags.map((t) => ({ ...t })),
        scoutConversations: scoutConversations.map((sc) => ({ ...sc })),
        appState: appState ? { ...appState } : undefined,
      },
    }),
    importAll: async () => ({ imported: 0, skipped: 0, conflicts: 0 }),
    clear: async () => {
      places = [];
      collections = [];
      trips = [];
      categories = [];
      vibeTags = [];
      scoutConversations = [];
      appState = undefined;
    },
  };
}