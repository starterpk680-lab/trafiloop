import { z } from 'zod';
import { COUNTRY_CODES, LANGUAGES, isCurrency, isTimeZone } from './locale.js';
import { checkSlug, SLUG_PROBLEM_MESSAGES } from './slugs.js';
import { INSTITUTE_TYPES } from './statuses.js';

/** Versions of the documents an applicant accepts. Bump when the text changes. */
export const TERMS_VERSION = '2026-12-14';
export const PRIVACY_VERSION = '2026-12-14';

export const PASSWORD_MIN_LENGTH = 10;

const text = (max: number) => z.string().trim().min(1, 'Required').max(max, `At most ${max} characters`);
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `At most ${max} characters`)
    .transform((v) => (v === '' ? undefined : v))
    .optional();
const email = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email('Enter a valid email address').max(254));
const phone = z
  .string()
  .trim()
  .regex(/^\+?[0-9 ()-]{6,24}$/, 'Enter a phone number with digits, spaces or dashes');

export const passwordSchema = z
  .string()
  .min(PASSWORD_MIN_LENGTH, `Use at least ${PASSWORD_MIN_LENGTH} characters`)
  .max(200, 'At most 200 characters')
  .refine((v) => /[A-Za-z]/.test(v) && /[0-9]/.test(v), 'Use letters and at least one digit');

export const registrationSchema = z
  .object({
    // School
    schoolName: text(200),
    displayName: text(120),
    type: z.enum(INSTITUTE_TYPES),
    registrationNumber: optionalText(100),
    country: z.enum(COUNTRY_CODES as [string, ...string[]], 'Choose a country'),
    stateProvince: text(120),
    city: text(120),
    addressLine: text(500),
    postalCode: optionalText(20),
    schoolPhone: phone,
    schoolEmail: email,
    website: optionalText(500).pipe(z.url('Enter a full web address, like https://…').optional()),
    // Administrator
    adminName: text(120),
    adminEmail: email,
    adminMobile: phone,
    designation: text(120),
    password: passwordSchema,
    confirmPassword: z.string(),
    // Workspace
    slug: z.string().transform((value, ctx) => {
      const check = checkSlug(value);
      if (!check.ok) {
        ctx.addIssue({ code: 'custom', message: SLUG_PROBLEM_MESSAGES[check.problem] });
        return z.NEVER;
      }
      return check.slug;
    }),
    studentCount: z.coerce.number().int('Whole number').min(1, 'At least 1').max(1_000_000),
    campusCount: z.coerce.number().int('Whole number').min(1, 'At least 1').max(1000),
    language: z.enum(Object.keys(LANGUAGES) as [string, ...string[]]),
    currency: z.string().trim().toUpperCase().refine(isCurrency, 'Choose a currency'),
    timezone: z.string().refine(isTimeZone, 'Choose a time zone'),
    acceptTerms: z.literal(true, 'Accept the terms and conditions to continue'),
    acceptPrivacy: z.literal(true, 'Accept the privacy policy to continue'),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ['confirmPassword'],
    message: 'The passwords do not match',
  });

export type RegistrationInput = z.input<typeof registrationSchema>;
export type Registration = z.output<typeof registrationSchema>;

/** The fields each step of the registration form owns, for step-by-step checks. */
export const REGISTRATION_STEPS = {
  school: [
    'schoolName',
    'displayName',
    'type',
    'registrationNumber',
    'country',
    'stateProvince',
    'city',
    'addressLine',
    'postalCode',
    'schoolPhone',
    'schoolEmail',
    'website',
  ],
  admin: ['adminName', 'adminEmail', 'adminMobile', 'designation', 'password', 'confirmPassword'],
  workspace: ['slug', 'studentCount', 'campusCount', 'language', 'currency', 'timezone'],
  confirm: ['acceptTerms', 'acceptPrivacy'],
} as const satisfies Record<string, readonly (keyof RegistrationInput)[]>;
