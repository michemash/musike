import * as library from "../../../server/src/library";
import { msg, tr, type MsgKey } from "../../../server/src/i18n";
import { getLang } from "../i18n";
import { ApiError, type MusikeApi } from "./apiTypes";

const key = "musike:library";
export function withBrowserLibrary(api: MusikeApi): MusikeApi {
  library.useLibraryStorage({
    read: async () => localStorage.getItem(key),
    write: async json => localStorage.setItem(key, json),
  });
  const tracks = (list: unknown[]) => list.slice(0, 500).map(library.sanitizeTrack);
  const fail = (status: number, key: MsgKey) => new ApiError(status, tr(getLang(), msg(key)));
  return {
    ...api,
    library: async () => library.getLibrary(),
    addFavorite: async (t) => ({ favorites: await library.addFavorite(library.sanitizeTrack(t)) }),
    addFavorites: async (list) => ({ favorites: await library.addFavorites(tracks(list)) }),
    removeFavorite: async (id) => ({ favorites: await library.removeFavorite(id) }),
    pushHistory: async (t) => ({ history: await library.pushHistory(library.sanitizeTrack(t)) }),
    createPlaylist: async (name, list = []) => library.createPlaylist(name, tracks(list)),
    renamePlaylist: async (id, name) => library.renamePlaylist(id, name),
    deletePlaylist: async (id) => library.deletePlaylist(id),
    addToPlaylist: async (id, t) => library.addToPlaylist(id, Array.isArray(t) ? tracks(t) : library.sanitizeTrack(t)),
    removeFromPlaylist: async (id, trackId) => library.removeFromPlaylist(id, trackId),
    importLibrary: async (backup, mode) => {
        const b = (backup ?? {}) as { format?: unknown; version?: unknown; library?: unknown };
        if (b.format !== "musike-backup") throw fail(400, "notBackup");
        if (typeof b.version !== "number" || b.version > 1) throw fail(400, "newerBackup");
        return library.importLibrary(b.library, mode);
    },

  };
}
