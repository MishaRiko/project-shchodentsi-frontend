'use client';

import styles from './RegistrationForm.module.css';
import { ErrorMessage, Field, Form, Formik } from 'formik';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import toast from 'react-hot-toast';
import * as Yup from 'yup';

const registrationSchema = Yup.object({
  name: Yup.string()
    .trim()
    .required('Введіть ім’я та прізвище')
    .max(32, 'Максимум 32 символи'),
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
    name: 'name',
    label: 'Ім’я та Прізвище',
    type: 'text',
    autoComplete: 'name',
    placeholder: 'Ваше ім’я та прізвище',
  },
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
    autoComplete: 'new-password',
    placeholder: '********',
  },
] as const;

export default function RegistrationForm() {
  const router = useRouter();
  const [isNavigating, startTransition] = useTransition();

  return (
    <section className={styles.section}>
      <div className={styles.content}>
        <div className={styles.intro}>
          <h1 className={styles.title}>Реєстрація</h1>
          <p className={styles.subtitle}>Покращуємо своє життя разом!</p>
        </div>

        <Formik
          initialValues={{ name: '', email: '', password: '' }}
          validationSchema={registrationSchema}
          onSubmit={async ({ name, email, password }) => {
            const fallbackMessage = 'Не вдалося зареєструватися. Спробуйте ще раз.';

            try {
              const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  name: name.trim(),
                  email: email.trim(),
                  password,
                }),
              });

              if (!response.ok) {
                const error = await response.json().catch(() => null);
                toast.error(typeof error?.message === 'string' ? error.message : fallbackMessage);
                return;
              }

              startTransition(() => router.replace('/profile'));
            } catch {
              toast.error(fallbackMessage);
            }
          }}
        >
          {({ isSubmitting, errors, touched }) => (
            <Form className={styles.form} noValidate>
              {fields.map(
                ({ name, label, type, autoComplete, placeholder }) => {
                  const fieldId = `register-${name}`;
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
                disabled={isSubmitting || isNavigating}
                aria-busy={isSubmitting || isNavigating}
              >
                {(isSubmitting || isNavigating) && (
                  <span className={styles.spinner} aria-hidden="true" />
                )}
                {isSubmitting || isNavigating ? 'Реєструємо…' : 'Зареєструватись'}
              </button>
            </Form>
          )}
        </Formik>

        <p className={styles.loginPrompt}>
          Вже є акаунт?{' '}
          <Link className={styles.link} href="/auth/login">
            Авторизуватись
          </Link>
        </p>
      </div>
    </section>
  );
}
