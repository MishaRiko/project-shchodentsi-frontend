'use client';

import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import Image from 'next/image';
import { useRef, useState } from 'react';
import styles from './CreateArticleForm.module.css';

const validationSchema = Yup.object({
  img: Yup.mixed<File>()
    .required("Фото обов'язкове")
    .test('fileSize', 'Максимальний розмір 1 МБ', (value) => {
      if (!value) return false;
      return (value as File).size <= 1024 * 1024;
    }),
  title: Yup.string().min(2, 'Мінімум 2 символи').max(40, 'Максимум 40 символів').required("Обов'язкове поле"),
  category: Yup.string().required("Оберіть категорію"),
  article: Yup.string().min(12, 'Мінімум 12 символів').max(3000, 'Максимум 3000 символів').required("Обов'язкове поле"),
});

export default function CreateArticleForm() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const formik = useFormik({
    initialValues: { img: null as File | null, title: '', category: '', article: '' },
    validationSchema,
    onSubmit: async (values) => {
      const formData = new FormData();
      formData.append('img', values.img as File);
      formData.append('title', values.title);
      formData.append('category', values.category);
      formData.append('article', values.article);

      const res = await fetch('/api/articles', { method: 'POST', body: formData });

      if (!res.ok) {
        const data = await res.json();
        toast.error(data.message ?? 'Помилка при створенні статті');
        return;
      }

      const { id } = await res.json();
      router.push(`/articles/${id}`);
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    formik.setFieldValue('img', file);
    setPreview(URL.createObjectURL(file));
  };

  return (
    <form className={styles.form} onSubmit={formik.handleSubmit}>
      <p className={styles.subtitle}>Обкладинка статті</p>

      <div className={styles.photoBlock}>
        <div className={styles.photoPreview}>
          {preview ? (
            <Image src={preview} alt="Обкладинка" fill style={{ objectFit: 'cover', borderRadius: 16 }} />
          ) : (
            <span className={styles.photoPlaceholder}>🖼</span>
          )}
        </div>
        <input ref={fileInputRef} type="file" accept="image/*" hidden onChange={handleFileChange} />
        <button type="button" className={styles.uploadBtn} onClick={() => fileInputRef.current?.click()}>
          Завантажити фото
        </button>
        {formik.touched.img && formik.errors.img && (
          <p className={styles.error}>{formik.errors.img}</p>
        )}
      </div>

      <label className={styles.label}>
        Заголовок
        <input
          className={styles.input}
          name="title"
          placeholder="Введіть заголовок історії"
          value={formik.values.title}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
        />
        {formik.touched.title && formik.errors.title && (
          <p className={styles.error}>{formik.errors.title}</p>
        )}
      </label>

      <label className={styles.label}>
        Категорія
        <select
          className={styles.input}
          name="category"
          value={formik.values.category}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
        >
          <option value="" disabled>Категорія</option>
          <option value="placeholder_id_1">Харчування</option>
          <option value="placeholder_id_2">Спорт</option>
          <option value="placeholder_id_3">Ментальне здоров'я</option>
          <option value="placeholder_id_4">Сон</option>
          <option value="placeholder_id_5">Продуктивність</option>
        </select>
        {formik.touched.category && formik.errors.category && (
          <p className={styles.error}>{formik.errors.category}</p>
        )}
      </label>

      <label className={styles.label}>
        Текст статті
        <textarea
          className={styles.textarea}
          name="article"
          placeholder="Ваша стаття тут"
          value={formik.values.article}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
        />
        {formik.touched.article && formik.errors.article && (
          <p className={styles.error}>{formik.errors.article}</p>
        )}
      </label>

      <div className={styles.buttons}>
        <button type="button" className={styles.cancelBtn} onClick={() => router.back()}>
          Відмінити
        </button>
        <button type="submit" className={styles.submitBtn} disabled={formik.isSubmitting || !formik.isValid || !formik.dirty}>
          {formik.isSubmitting ? 'Збереження...' : 'Зберегти'}
        </button>
      </div>
    </form>
  );
}
