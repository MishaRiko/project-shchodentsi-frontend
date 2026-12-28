'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

import HabbitsArticles from '@/components/HabbitsArticles/HabbitsArticles';

import styles from './articles.module.css';

interface Category {
  _id: string;
  name: string;
}

export default function ArticlesPageClient() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [perPage, setPerPage] = useState(8);

  // Адаптивна кількість статей
  useEffect(() => {
    const updatePerPage = () => {
      const isDesktop = window.innerWidth >= 1440;

      setPerPage(isDesktop ? 9 : 8);
    };

    updatePerPage();

    window.addEventListener('resize', updatePerPage);

    return () => {
      window.removeEventListener('resize', updatePerPage);
    };
  }, []);

  // Отримання категорій з API
  useEffect(() => {
    const controller = new AbortController();

    const fetchCategories = async () => {
      setIsLoadingCategories(true);

      try {
        const response = await fetch('/api/categories', {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error('Не вдалося завантажити категорії');
        }

        const data = await response.json();

        const categoriesList = Array.isArray(data)
          ? data
          : data.data ?? [];

        setCategories(categoriesList);
      } catch (error) {
        if (controller.signal.aborted) return;

        toast.error(
          error instanceof Error
            ? error.message
            : 'Помилка завантаження категорій',
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingCategories(false);
        }
      }
    };

    void fetchCategories();

    return () => controller.abort();
  }, []);

  // Зміна категорії
  const handleCategoryChange = (categoryId: string) => {
    setSelectedCategory(categoryId);
  };

  return (
    <section className={styles.section}>
      <div className={styles.container}>
        <h1 className={styles.title}>Статті</h1>

        {/* Mobile: select */}
        <div className={styles.mobileCategories}>
          <label
            htmlFor="article-category"
            className={styles.categoryLabel}
          >
            Категорії
          </label>

          <select
            id="article-category"
            className={styles.categorySelect}
            value={selectedCategory}
            onChange={(event) =>
              handleCategoryChange(event.target.value)
            }
            disabled={isLoadingCategories}
          >
            <option value="">Всі статті</option>

            {categories.map((category) => (
              <option
                key={category._id}
                value={category._id}
              >
                {category.name}
              </option>
            ))}
          </select>
        </div>

        {/* Tablet/Desktop: buttons */}
        <div
          className={styles.categories}
          role="group"
          aria-label="Фільтрація статей за категоріями"
        >
          <button
            type="button"
            className={`${styles.categoryButton} ${
              selectedCategory === ''
                ? styles.active
                : ''
            }`}
            onClick={() => handleCategoryChange('')}
            aria-pressed={selectedCategory === ''}
          >
            Всі статті
          </button>

          {categories.map((category) => (
            <button
              key={category._id}
              type="button"
              className={`${styles.categoryButton} ${
                selectedCategory === category._id
                  ? styles.active
                  : ''
              }`}
              onClick={() =>
                handleCategoryChange(category._id)
              }
              aria-pressed={
                selectedCategory === category._id
              }
            >
              {category.name}
            </button>
          ))}
        </div>

        {/* Список статей */}
        <HabbitsArticles
          category={selectedCategory || undefined}
          perPage={perPage}
          showPagination
        />
      </div>
    </section>
  );
}