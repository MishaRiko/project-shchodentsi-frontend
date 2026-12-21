'use client';

import { useState } from 'react';

// ЗАГЛУШКА. Замінити на реалізацію з FE-07 та перевірку авторизації.
export function useArticleSave(articleId: string) {
  const isAuthorized = false; // TODO: взяти з auth-стору
  const [isSaved, setIsSaved] = useState(false);
  const [isPending, setIsPending] = useState(false);

  async function toggleSave() {
    setIsPending(true);
    try {
      // TODO: запит збереження/видалення з FE-07
      void articleId;
      setIsSaved(prev => !prev);
    } finally {
      setIsPending(false);
    }
  }

  return { isAuthorized, isSaved, isPending, toggleSave };
}
