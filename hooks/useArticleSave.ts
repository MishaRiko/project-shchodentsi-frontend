
"use client";

import { useEffect, useSyncExternalStore } from "react";
import toast from "react-hot-toast";

interface SaveState {
  initialized: boolean;
  isAuthorized: boolean;
  savedArticleIds: Set<string>;
  pendingArticleIds: Set<string>;
}

export class AuthenticationRequiredError extends Error {
  constructor() {
    super("Authentication is required to save articles");
    this.name = "AuthenticationRequiredError";
  }
}

let state: SaveState = {
  initialized: false,
  isAuthorized: false,
  savedArticleIds: new Set(),
  pendingArticleIds: new Set(),
};

const listeners = new Set<() => void>();
let initialization: Promise<void> | null = null;

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return state;
}

function updateState(updates: Partial<SaveState>) {
  state = { ...state, ...updates };
  emitChange();
}

function getObjectId(value: unknown): string | null {
  if (typeof value === "string") {
    return value;
  }

  if (typeof value !== "object" || value === null) {
    return null;
  }

  if (!isRecord(value)) {
    return null;
  }

  const record = value;
  const id = record._id ?? record.id;
  return typeof id === "string" ? id : null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getSavedArticleIds(value: unknown): Set<string> {
  if (!Array.isArray(value)) {
    throw new Error("The current user response has no saved article list");
  }

  const ids: string[] = [];
  for (const article of value) {
    const id = getObjectId(article);
    if (id === null) {
      throw new Error("The current user response contains an invalid article ID");
    }
    ids.push(id);
  }

  return new Set(ids);
}

async function initialize() {
  if (state.initialized) {
    return;
  }

  if (initialization) {
    return initialization;
  }

  initialization = (async () => {
    try {
      const response = await fetch("/api/users/me", {
        cache: "no-store",
        credentials: "same-origin",
      });

      if (response.status === 401 || response.status === 404) {
        updateState({
          initialized: true,
          isAuthorized: false,
          savedArticleIds: new Set(),
        });
        return;
      }

      if (!response.ok) {
        throw new Error("Не вдалося перевірити збережені статті");
      }

      const data: unknown = await response.json();
      if (!isRecord(data) || !isRecord(data.user)) {
        throw new Error("The current user response is incomplete");
      }

      updateState({
        initialized: true,
        isAuthorized: true,
        savedArticleIds: getSavedArticleIds(data.user.savedArticles),
      });
    } catch (error) {
      updateState({ initialized: true, isAuthorized: true });
      throw error;
    } finally {
      initialization = null;
    }
  })();

  return initialization;
}

export function invalidateArticleSaveState() {
  initialization = null;
  updateState({
    initialized: false,
    isAuthorized: false,
    savedArticleIds: new Set(),
  });
}

export function useArticleSave(articleId: string) {
  const currentState = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getSnapshot,
  );

  useEffect(() => {
    void initialize().catch((error: unknown) => {
      console.error("Failed to load saved article state", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Не вдалося завантажити збережені статті",
      );
    });
  }, []);

  async function toggleSave() {
    if (!state.initialized) {
      await initialize();
    }

    if (!state.isAuthorized) {
      throw new AuthenticationRequiredError();
    }

    if (state.pendingArticleIds.has(articleId)) {
      return;
    }

    const shouldSave = !state.savedArticleIds.has(articleId);
    const pendingArticleIds = new Set(state.pendingArticleIds);
    pendingArticleIds.add(articleId);
    updateState({ pendingArticleIds });

    try {
      const response = await fetch(
        `/api/users/saved-articles/${encodeURIComponent(articleId)}`,
        {
          method: shouldSave ? "POST" : "DELETE",
          credentials: "same-origin",
        },
      );

      if (response.status === 401) {
        updateState({ isAuthorized: false });
        throw new AuthenticationRequiredError();
      }

      if (response.status === 404 && !shouldSave) {
        const savedArticleIds = new Set(state.savedArticleIds);
        savedArticleIds.delete(articleId);
        updateState({ savedArticleIds });
        return;
      }

      if (!response.ok) {
        throw new Error(await getErrorMessage(response));
      }

      const savedArticleIds = new Set(state.savedArticleIds);
      if (shouldSave) {
        savedArticleIds.add(articleId);
      } else {
        savedArticleIds.delete(articleId);
      }
      updateState({ savedArticleIds });
    } finally {
      const nextPendingIds = new Set(state.pendingArticleIds);
      nextPendingIds.delete(articleId);
      updateState({ pendingArticleIds: nextPendingIds });
    }
  }

  return {
    isAuthorized: currentState.isAuthorized,
    isSaved: currentState.savedArticleIds.has(articleId),
    isPending:
      !currentState.initialized ||
      currentState.pendingArticleIds.has(articleId),
    toggleSave,
  };
}

async function getErrorMessage(response: Response) {
  try {
    const body: unknown = await response.json();
    if (
      typeof body === "object" &&
      body !== null &&
      "message" in body &&
      typeof body.message === "string"
    ) {
      return body.message;
    }
  } catch {
    return "Не вдалося оновити збережені статті";
  }

  return "Не вдалося оновити збережені статті";

}
