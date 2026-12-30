'use client';

import { ErrorMessage, Field, Form, Formik } from 'formik';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import toast from 'react-hot-toast';
import * as Yup from 'yup';
import { useAuthStore } from '@/store/authStore';
import type { SessionResponse } from '@/types/user';
import styles from './LoginForm.module.css';

const loginSchema = Yup.object({
  email: Yup.string()
    .trim()
    .required('Введіть пошту')
    .email('Введіть коректну пошту')
    .matches(/@[^@.]+(?:\.[^@.]+)+$/, {
      message: 'Введіть коректну пошту',
      excludeEmptyString: true,
    })
    .max(64, 'Максимум 64 символи'),

  password: Yup.string()
    .required('Введіть пароль')
    .min(8, 'Мінімум 8 символів')
    .max(128, 'Максимум 128 символів'),
});

const fields = [
  {
    name: 'email',
    label: 'Пошта',
    type: 'email',
    autoComplete: 'email',
    placeholder: 'hello@podorozhnyky.ua',
  },
  {
    name: 'password',
    label: 'Пароль',
    type: 'password',
    autoComplete: 'current-password',
    placeholder: '********',
  },
] as const;

export default function LoginForm() {
  const router = useRouter();
  const setUser = useAuthStore(state => state.setUser);
  const [isNavigating, startTransition] = useTransition();

  return (
    <section className={styles.section} aria-labelledby="login-title">
      <div className={styles.content}>
        <div className={styles.intro}>
          <h1 id="login-title" className={styles.title}>
            Вхід
          </h1>
          <p className={styles.subtitle}>Раді знову бачити ефективну людину!</p>
        </div>

        <Formik
          initialValues={{ email: '', password: '' }}
          validationSchema={loginSchema}
          onSubmit={async (
            { email, password },
            { setFieldError, resetForm }
          ) => {
            const fallbackMessage = 'Не вдалося увійти. Спробуйте ще раз.';

            try {
              const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ email: email.trim(), password }),
              });

              if (!response.ok) {
                const error = await response.json().catch(() => null);
                const message =
                  typeof error?.message === 'string'
                    ? error.message
                    : fallbackMessage;

                if (error?.field === 'email' || error?.field === 'password') {
                  setFieldError(error.field, message);
                }

                toast.error(message);
                return;
              }

              const { user }: SessionResponse = await response.json();
              if (!user?._id) {
                toast.error(fallbackMessage);
                return;
              }

              setUser(user);
              resetForm();
              startTransition(() => router.replace('/profile'));
            } catch {
              toast.error(fallbackMessage);
            }
          }}
        >
          {({ isSubmitting, errors, touched }) => {
            const isBusy = isSubmitting || isNavigating;

            return (
              <Form className={styles.form} noValidate>
                {fields.map(
                  ({ name, label, type, autoComplete, placeholder }) => {
                    const fieldId = `login-${name}`;
                    const errorId = `${fieldId}-error`;
                    const hasError = Boolean(touched[name] && errors[name]);

                    return (
                      <div className={styles.field} key={name}>
                        <label htmlFor={fieldId}>{label}*</label>
                        <Field
                          className={styles.input}
                          id={fieldId}
                          name={name}
                          type={type}
                          autoComplete={autoComplete}
                          placeholder={placeholder}
                          aria-invalid={hasError}
                          aria-describedby={hasError ? errorId : undefined}
                          disabled={isBusy}
                          required
                        />
                        <ErrorMessage
                          name={name}
                          id={errorId}
                          component="p"
                          className={styles.error}
                        />
                      </div>
                    );
                  }
                )}

                <button
                  className={styles.submit}
                  type="submit"
                  disabled={isBusy}
                  aria-busy={isBusy}
                >
                  {isBusy && (
                    <span className={styles.spinner} aria-hidden="true" />
                  )}
                  {isBusy ? 'Входимо…' : 'Увійти'}
                </button>
              </Form>
            );
          }}
        </Formik>

        <p className={styles.registerPrompt}>
          Немає акаунту?{' '}
          <Link className={styles.link} href="/auth/register">
            Зареєструватись
          </Link>
        </p>
      </div>
    </section>
  );
}
