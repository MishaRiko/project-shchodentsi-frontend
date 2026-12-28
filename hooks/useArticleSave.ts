"use client";

import {
  useIsMutating,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useRef } from "react";
import toast from "react-hot-toast";

import { useAuthStore } from "@/store/authStore";

interface SaveMutationResult {
  previousSavedArticleIds: Set<string>;
  savedArticleIds: Set<string>;
  reconciliationIsCurrent: boolean;
  reconciliationRevision: number;
  alreadyRemoved: boolean;
  startedAt: number;
}

interface SavedArticleReconciliation {
  savedArticleIds: Set<string>;
  isCurrent: boolean;
  revision: number;
}

export class AuthenticationRequiredError extends Error {
  constructor() {
    super("Authentication is required to save articles");
    this.name = "AuthenticationRequiredError";
  }
}

const activeSaveRequests = new Set<string>();
const articleNotSavedMessage = "Article is not saved";
const savedArticleStateRevisions = new Map<string, number>();

function beginSavedArticleStateRevision(userId: string): number {
  const revision = (savedArticleStateRevisions.get(userId) ?? 0) + 1;
  savedArticleStateRevisions.set(userId, revision);
  return revision;
}

function isCurrentSavedArticleStateRevision(
  userId: string,
  revision: number,
): boolean {
  return savedArticleStateRevisions.get(userId) === revision;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getObjectId(value: unknown): string | null {
  if (!isRecord(value)) {
    return null;
  }

  const id = value._id ?? value.id;
  return typeof id === "string" && id.length > 0 ? id : null;
}

function getId(value: unknown): string | null {
  if (typeof value === "string" && value.length > 0) {
    return value;
  }
  return getObjectId(value);
}

function getSavedArticleIds(value: unknown): Set<string> {
  if (!Array.isArray(value)) {
    throw new Error("Не вдалося перевірити збережені статті.");
  }

  const ids: string[] = [];
  for (const article of value) {
    const id = typeof article === "string" ? article : getObjectId(article);
    if (!id) {
      throw new Error("Список збережених статей містить некоректний ID.");
    }
    ids.push(id);
  }

  return new Set(ids);
}

function haveSameIds(first: ReadonlySet<string>, second: ReadonlySet<string>) {
  return (
    first.size === second.size &&
    [...first].every((id) => second.has(id))
  );
}

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

async function getResponseErrorMessage(response: Response): Promise<string> {
  try {
    const body: unknown = await response.json();
    if (isRecord(body) && typeof body.message === "string") {
      return body.message;
    }
  } catch {
    return `Не вдалося оновити збережені статті (HTTP ${response.status}).`;
  }

  return `Не вдалося оновити збережені статті (HTTP ${response.status}).`;
}

async function getSavedArticlesFromResponse(
  response: Response,
  expectedMessage: "Article saved" | "Article removed",
): Promise<Set<string>> {
  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new Error("Сервер повернув некоректну відповідь.");
  }

  if (
    !isRecord(body) ||
    body.message !== expectedMessage ||
    !("savedArticles" in body)
  ) {
    throw new Error("Сервер повернув неочікувану відповідь.");
  }

  return getSavedArticleIds(body.savedArticles);
}

function getArticleAuthorId(article: unknown): string | null {
  if (!isRecord(article)) {
    return null;
  }

  return (
    getId(article.authorId) ??
    getId(article.ownerId) ??
    getId(article.author)
  );
}

function findArticleAuthorIdInData(
  data: unknown,
  articleId: string,
): string | null {
  if (!isRecord(data)) {
    return null;
  }

  if (Array.isArray(data.pages)) {
    for (const page of data.pages) {
      const authorId = findArticleAuthorIdInData(page, articleId);
      if (authorId) {
        return authorId;
      }
    }
    return null;
  }

  if (Array.isArray(data.data)) {
    for (const article of data.data) {
      if (getObjectId(article) === articleId) {
        return getArticleAuthorId(article);
      }
    }
    return null;
  }

  return getObjectId(data) === articleId
    ? getArticleAuthorId(data)
    : null;
}

function findArticleSavesCountInData(
  data: unknown,
  articleId: string,
): number | undefined {
  if (!isRecord(data)) {
    return undefined;
  }

  if (Array.isArray(data.pages)) {
    for (const page of data.pages) {
      const count = findArticleSavesCountInData(page, articleId);
      if (count !== undefined) {
        return count;
      }
    }
    return undefined;
  }

  if (Array.isArray(data.data)) {
    for (const article of data.data) {
      if (
        getObjectId(article) === articleId &&
        isRecord(article) &&
        typeof article.savesCount === "number" &&
        Number.isSafeInteger(article.savesCount) &&
        article.savesCount >= 0
      ) {
        return article.savesCount;
      }
    }
    return undefined;
  }

  return getObjectId(data) === articleId &&
    typeof data.savesCount === "number" &&
    Number.isSafeInteger(data.savesCount) &&
    data.savesCount >= 0
    ? data.savesCount
    : undefined;
}

async function fetchCurrentSavedArticleIds(
  expectedUserId: string,
  signal?: AbortSignal,
): Promise<Set<string>> {
  let response = await fetch("/api/users/me", {
    method: "GET",
    credentials: "same-origin",
    cache: "no-store",
    signal,
  });

  if (response.status === 401 || response.status === 403) {
    response = await fetch("/api/auth/session", {
      method: "GET",
      credentials: "same-origin",
      cache: "no-store",
      signal,
    });
  }

  if (response.status === 401 || response.status === 403) {
    useAuthStore.getState().clearAuth();
    throw new AuthenticationRequiredError();
  }

  if (!response.ok) {
    throw new Error(await getResponseErrorMessage(response));
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new Error("Не вдалося прочитати дані користувача.");
  }

  if (isRecord(body) && body.user === null) {
    useAuthStore.getState().clearAuth();
    throw new AuthenticationRequiredError();
  }

  if (!isRecord(body) || !isRecord(body.user)) {
    throw new Error("Відповідь сервера не містить даних користувача.");
  }

  if (getObjectId(body.user) !== expectedUserId) {
    throw new Error("Сесія авторизації змінилася. Оновіть сторінку.");
  }

  return getSavedArticleIds(body.user.savedArticles);
}

export function useArticleSave(
  articleId: string,
  initialSavedCount?: number,
  articleAuthorId?: string,
) {
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const isAuthorized = useAuthStore((state) => state.isAuthenticated);
  const isAuthLoading = useAuthStore((state) => state.isLoading);
  const sessionError = useAuthStore((state) => state.sessionError);
  const userId = getObjectId(user);

  const savedArticlesKey = useMemo(
    () => ["users", userId, "saved-articles"] as const,
    [userId],
  );
  const savedCountKey = useMemo(
    () => ["saved-article-count", articleId] as const,
    [articleId],
  );
  const mutationKey = useMemo(
    () => ["saved-article", userId, articleId] as const,
    [articleId, userId],
  );
  const requestKey = JSON.stringify([userId, articleId]);

  const savedArticlesQuery = useQuery({
    queryKey: savedArticlesKey,
    queryFn: async ({ signal }) => {
      const currentUser = useAuthStore.getState().user;
      if (!currentUser || getObjectId(currentUser) !== userId) {
        throw new AuthenticationRequiredError();
      }

      if (!userId) {
        throw new AuthenticationRequiredError();
      }

      const revision = beginSavedArticleStateRevision(userId);
      const savedIds = await fetchCurrentSavedArticleIds(userId, signal);
      if (isCurrentSavedArticleStateRevision(userId, revision)) {
        return savedIds;
      }

      return (
        queryClient.getQueryData<Set<string>>(savedArticlesKey) ??
        getSavedArticleIds(currentUser.savedArticles)
      );
    },
    enabled: isAuthorized && userId !== null,
    retry: false,
    staleTime: 30_000,
  });

  const validInitialSavedCount =
    typeof initialSavedCount === "number" &&
    Number.isSafeInteger(initialSavedCount) &&
    initialSavedCount >= 0
      ? initialSavedCount
      : undefined;
  const savedCountQuery = useQuery({
    queryKey: savedCountKey,
    queryFn: () => Promise.resolve(validInitialSavedCount ?? null),
    enabled: false,
    initialData: validInitialSavedCount ?? null,
    staleTime: 0,
  });

  const syncSavedArticleIds = useCallback(
    (savedIds: Set<string>) => {
      const currentSavedIds =
        queryClient.getQueryData<Set<string>>(savedArticlesKey);
      if (!currentSavedIds || !haveSameIds(currentSavedIds, savedIds)) {
        queryClient.setQueryData(savedArticlesKey, new Set(savedIds));
      }

      const currentUser = useAuthStore.getState().user;
      if (!currentUser || getObjectId(currentUser) !== userId) {
        return;
      }

      const currentUserSavedIds = new Set(
        Array.isArray(currentUser.savedArticles)
          ? currentUser.savedArticles.filter(
              (id): id is string => typeof id === "string",
            )
          : [],
      );
      if (!haveSameIds(currentUserSavedIds, savedIds)) {
        useAuthStore.getState().setUser({
          ...currentUser,
          savedArticles: [...savedIds],
        });
      }
    },
    [queryClient, savedArticlesKey, userId],
  );

  const reconcileSavedArticleIds = useCallback(async () => {
    if (!userId) {
      throw new AuthenticationRequiredError();
    }

    await queryClient.cancelQueries({
      queryKey: savedArticlesKey,
      exact: true,
    });
    const revision = beginSavedArticleStateRevision(userId);
    const savedArticleIds = await fetchCurrentSavedArticleIds(userId);
    const isCurrent = isCurrentSavedArticleStateRevision(userId, revision);
    if (isCurrent) {
      syncSavedArticleIds(savedArticleIds);
    }

    return { savedArticleIds, isCurrent, revision };
  }, [queryClient, savedArticlesKey, syncSavedArticleIds, userId]);

  useEffect(() => {
    queryClient.setQueryData<number | null>(
      savedCountKey,
      validInitialSavedCount ?? null,
    );
  }, [queryClient, savedCountKey, validInitialSavedCount]);

  const refreshArticleData = useCallback(
    async (changedAfter: number) => {
      await queryClient.invalidateQueries({
        queryKey: ["articles"],
        refetchType: "all",
      });

      for (const [queryKey, data] of queryClient.getQueriesData({
        queryKey: ["articles"],
      })) {
        const queryState = queryClient.getQueryState(queryKey);
        if (
          !queryState ||
          queryState.isInvalidated ||
          queryState.dataUpdatedAt < changedAfter
        ) {
          continue;
        }

        const count = findArticleSavesCountInData(data, articleId);
        if (count !== undefined) {
          queryClient.setQueryData(savedCountKey, count);
          return count;
        }
      }

      return undefined;
    },
    [articleId, queryClient, savedCountKey],
  );

  const mutation = useMutation({
    mutationKey,
    mutationFn: async (): Promise<SaveMutationResult> => {
      if (!userId) {
        throw new AuthenticationRequiredError();
      }

      await queryClient.cancelQueries({
        queryKey: savedArticlesKey,
        exact: true,
      });
      beginSavedArticleStateRevision(userId);

      const startedAt = Date.now();
      let previousSavedArticleIds: Set<string> | undefined;
      let operationError: unknown;
      let hasOperationError = false;
      let operationMayHaveChangedState = false;
      let alreadyRemoved = false;

      try {
        previousSavedArticleIds =
          await fetchCurrentSavedArticleIds(userId);
        const shouldSave = !previousSavedArticleIds.has(articleId);
        let response: Response;

        try {
          response = await fetch(
            `/api/users/saved-articles/${encodeURIComponent(articleId)}`,
            {
              method: shouldSave ? "POST" : "DELETE",
              credentials: "same-origin",
            },
          );
        } catch (error) {
          operationMayHaveChangedState = true;
          throw error;
        }

        if (response.status === 401) {
          throw new AuthenticationRequiredError();
        }

        if (response.status === 404 && !shouldSave) {
          const message = await getResponseErrorMessage(response);
          if (message !== articleNotSavedMessage) {
            throw new Error(message);
          }
          alreadyRemoved = true;
        } else if (!response.ok) {
          operationMayHaveChangedState = response.status >= 500;
          throw new Error(await getResponseErrorMessage(response));
        } else {
          operationMayHaveChangedState = true;
          await getSavedArticlesFromResponse(
            response,
            shouldSave ? "Article saved" : "Article removed",
          );
        }
      } catch (error) {
        operationError = error;
        hasOperationError = true;
      }

      let reconciliation: SavedArticleReconciliation | undefined;
      let reconciliationError: unknown;
      for (let attempt = 0; attempt < 2 && !reconciliation; attempt += 1) {
        try {
          reconciliation = await reconcileSavedArticleIds();
        } catch (error) {
          reconciliationError = error;
        }
      }

      if (!reconciliation) {
        if (operationMayHaveChangedState) {
          queryClient.setQueryData<number | null>(savedCountKey, null);
        }

        await Promise.all([
          queryClient.invalidateQueries({
            queryKey: savedArticlesKey,
            refetchType: "none",
          }),
          refreshArticleData(startedAt),
        ]);

        const syncFailure =
          `Не вдалося синхронізувати збережені статті: ${errorMessage(
            reconciliationError,
            "невідома помилка",
          )}`;
        if (hasOperationError) {
          if (
            operationError instanceof AuthenticationRequiredError &&
            !useAuthStore.getState().isAuthenticated
          ) {
            toast.error(syncFailure);
            throw operationError;
          }
          throw new Error(
            `${errorMessage(
              operationError,
              "Не вдалося оновити збережену статтю.",
            )}. ${syncFailure}`,
          );
        }
        if (alreadyRemoved) {
          throw new Error(
            `Статтю вже не було збережено. ${syncFailure}`,
          );
        }
        throw new Error(syncFailure);
      }

      if (hasOperationError) {
        if (operationMayHaveChangedState) {
          queryClient.setQueryData<number | null>(savedCountKey, null);
        }

        await refreshArticleData(startedAt);
        if (operationError instanceof AuthenticationRequiredError) {
          if (!useAuthStore.getState().isAuthenticated) {
            throw operationError;
          }
          throw new Error(
            "Сесія була оновлена, але запит відхилено. Спробуйте ще раз.",
          );
        }
        throw operationError;
      }

      if (!previousSavedArticleIds) {
        throw new Error("Не вдалося перевірити збережені статті.");
      }

      return {
        previousSavedArticleIds,
        savedArticleIds: reconciliation.savedArticleIds,
        reconciliationIsCurrent: reconciliation.isCurrent,
        reconciliationRevision: reconciliation.revision,
        alreadyRemoved,
        startedAt,
      };
    },
    onSuccess: async (result) => {
      const wasSaved = result.previousSavedArticleIds.has(articleId);
      const isSaved = result.savedArticleIds.has(articleId);
      const changed = wasSaved !== isSaved;

      if (result.alreadyRemoved) {
        toast.error("Статтю вже видалено зі збережених; стан синхронізовано.");
      }

      if (
        !result.reconciliationIsCurrent ||
        !userId ||
        !isCurrentSavedArticleStateRevision(
          userId,
          result.reconciliationRevision,
        )
      ) {
        if (changed) {
          queryClient.setQueryData<number | null>(savedCountKey, null);
        }
        await refreshArticleData(result.startedAt);
        return;
      }

      if (result.alreadyRemoved) {
        queryClient.setQueryData<number | null>(savedCountKey, null);
      } else if (changed) {
        const cachedAuthorId =
          articleAuthorId ??
          queryClient
            .getQueriesData({ queryKey: ["articles"] })
            .map(([, data]) =>
              findArticleAuthorIdInData(data, articleId),
            )
            .find((id) => id !== null);

        if (!cachedAuthorId || cachedAuthorId !== userId) {
          queryClient.setQueryData<number | null>(savedCountKey, null);
        }
      }

      await refreshArticleData(result.startedAt);
    },
  });

  const isSaveRequestPending = useIsMutating({ mutationKey }) > 0;
  const lastQueryError = useRef<unknown>(null);
  useEffect(() => {
    if (savedArticlesQuery.isError) {
      if (
        lastQueryError.current !== savedArticlesQuery.error &&
        !(savedArticlesQuery.error instanceof AuthenticationRequiredError)
      ) {
        lastQueryError.current = savedArticlesQuery.error;
        toast.error(
          errorMessage(
            savedArticlesQuery.error,
            "Не вдалося завантажити збережені статті.",
          ),
        );
      }
      return;
    }

    lastQueryError.current = null;
  }, [savedArticlesQuery.error, savedArticlesQuery.isError]);

  useEffect(() => {
    if (!isAuthorized || !user) {
      return;
    }

    try {
      syncSavedArticleIds(getSavedArticleIds(user.savedArticles));
    } catch (error) {
      toast.error(
        errorMessage(error, "Не вдалося перевірити збережені статті."),
      );
    }
  }, [isAuthorized, syncSavedArticleIds, user]);

  useEffect(() => {
    if (!isAuthorized || !savedArticlesQuery.data) {
      return;
    }

    syncSavedArticleIds(savedArticlesQuery.data);
  }, [isAuthorized, savedArticlesQuery.data, syncSavedArticleIds]);

  async function toggleSave() {
    if (isAuthLoading) {
      throw new Error("Зачекайте, поки перевіриться авторизація.");
    }

    if (sessionError) {
      throw new Error(sessionError);
    }

    if (!isAuthorized || !userId) {
      throw new AuthenticationRequiredError();
    }

    if (activeSaveRequests.has(requestKey)) {
      return;
    }

    activeSaveRequests.add(requestKey);
    try {
      await mutation.mutateAsync();
    } finally {
      activeSaveRequests.delete(requestKey);
    }
  }

  const isSavedArticlesPending =
    isAuthorized &&
    (!userId || savedArticlesQuery.isPending || savedArticlesQuery.isFetching);

  return {
    isAuthorized,
    isSaved: savedArticlesQuery.data?.has(articleId) ?? false,
    savedCount:
      typeof savedCountQuery.data === "number"
        ? savedCountQuery.data
        : undefined,
    isPending: isAuthLoading || isSavedArticlesPending || isSaveRequestPending,
    sessionError,
    toggleSave,
  };
}
