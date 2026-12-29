'use client';

import s from './RegistrationForm.module.css';
import { ErrorMessage, Field, Form, Formik, useFormikContext } from 'formik';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useTransition, type ChangeEvent } from 'react';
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

type RegistrationValues = Yup.InferType<typeof registrationSchema>;
type RegistrationDraft = Pick<RegistrationValues, 'name' | 'email'>;

const registrationDraftKey = 'shchodentsi.registrationDraft';

function writeRegistrationDraft(draft?: RegistrationDraft) {
  try {
    if (draft?.name || draft?.email) {
      window.sessionStorage.setItem(
        registrationDraftKey,
        JSON.stringify({ name: draft.name, email: draft.email })
      );
    } else {
      window.sessionStorage.removeItem(registrationDraftKey);
    }
  } catch {
    // Registration still works when browser storage is unavailable.
  }
}

function handleDraftChange(event: ChangeEvent<HTMLFormElement>) {
  if (event.target.name !== 'name' && event.target.name !== 'email') {
    return;
  }

  const name = event.currentTarget.elements.namedItem('name');
  const email = event.currentTarget.elements.namedItem('email');

  if (name instanceof HTMLInputElement && email instanceof HTMLInputElement) {
    writeRegistrationDraft({ name: name.value, email: email.value });
  }
}

function RestoreRegistrationDraft() {
  const { setValues } = useFormikContext<RegistrationValues>();

  useEffect(() => {
    try {
      const stored = window.sessionStorage.getItem(registrationDraftKey);
      if (!stored) return;

      const draft: Partial<RegistrationDraft> | null = JSON.parse(stored);
      const name = typeof draft?.name === 'string' ? draft.name : '';
      const email = typeof draft?.email === 'string' ? draft.email : '';

      void setValues(
        values => ({
          ...values,
          name: values.name || name,
          email: values.email || email,
        }),
        false
      );
    } catch {
      // A draft can be unavailable or contain invalid data.
    }
  }, [setValues]);

  return null;
}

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
    <section className={s.section}>
      <div className={s.content}>
        <div className={s.intro}>
          <h1 className={s.title}>Реєстрація</h1>
          <p className={s.subtitle}>Покращуємо своє життя разом!</p>
        </div>

        <Formik
          initialValues={{ name: '', email: '', password: '' }}
          validationSchema={registrationSchema}
          onSubmit={async ({ name, email, password }, { setFieldError }) => {
            const fallbackMessage =
              'Не вдалося зареєструватися. Спробуйте ще раз.';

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
                const message =
                  typeof error?.message === 'string'
                    ? error.message
                    : fallbackMessage;

                if (error?.field === 'email') {
                  setFieldError('email', message);
                }

                toast.error(message);
                return;
              }

              writeRegistrationDraft();
              startTransition(() => router.replace('/profile'));
            } catch {
              toast.error(fallbackMessage);
            }
          }}
        >
          {({ isSubmitting, errors, touched }) => (
            <Form className={s.form} noValidate onChange={handleDraftChange}>
              <RestoreRegistrationDraft />
              {fields.map(
                ({ name, label, type, autoComplete, placeholder }) => {
                  const fieldId = `register-${name}`;
                  const errorId = `${fieldId}-error`;
                  const hasError = Boolean(touched[name] && errors[name]);

                  return (
                    <div className={s.field} key={name}>
                      <label htmlFor={fieldId}>{label}*</label>
                      <Field
                        className={s.input}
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
                        className={s.error}
                      />
                    </div>
                  );
                }
              )}

              <button
                className={s.submit}
                type="submit"
                disabled={isSubmitting || isNavigating}
                aria-busy={isSubmitting || isNavigating}
              >
                {(isSubmitting || isNavigating) && (
                  <span className={s.spinner} aria-hidden="true" />
                )}
                {isSubmitting || isNavigating
                  ? 'Реєструємо…'
                  : 'Зареєструватись'}
              </button>
            </Form>
          )}
        </Formik>

        <p className={s.loginPrompt}>
          Вже є акаунт?{' '}
          <Link className={s.link} href="/auth/login">
            Авторизуватись
          </Link>
        </p>
      </div>
    </section>
  );
}
