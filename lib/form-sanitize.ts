import { sanitize } from './sanitize';

function safeParseInt(value: any, defaultValue: number | null = null): number | null {
  if (value === null || value === undefined || value === '') return defaultValue;
  const parsed = parseInt(value, 10);
  return isNaN(parsed) ? defaultValue : parsed;
}

function safeParseFloat(value: any, defaultValue: number | null = null): number | null {
  if (value === null || value === undefined || value === '') return defaultValue;
  const parsed = parseFloat(value);
  return isNaN(parsed) ? defaultValue : parsed;
}

export function sanitizeFormData(formData: any): any {
  if (!formData) return formData;

  const sanitized = { ...formData };

  if (sanitized.title) sanitized.title = sanitize(sanitized.title);
  if (sanitized.manufacturer) sanitized.manufacturer = sanitize(sanitized.manufacturer);
  if (sanitized.description) sanitized.description = sanitize(sanitized.description);
  if (sanitized.slug) sanitized.slug = sanitize(sanitized.slug);
  if (sanitized.name) sanitized.name = sanitize(sanitized.name);
  if (sanitized.lastname) sanitized.lastname = sanitize(sanitized.lastname);
  if (sanitized.email) sanitized.email = sanitize(sanitized.email);

  const merchantId = safeParseInt(sanitized.merchantId);
  if (merchantId !== null) sanitized.merchantId = merchantId;

  const categoryId = safeParseInt(sanitized.categoryId);
  if (categoryId !== null) sanitized.categoryId = categoryId;

  const inStock = safeParseInt(sanitized.inStock);
  if (inStock !== null) sanitized.inStock = inStock === 1 ? 1 : 0;

  const price = safeParseFloat(sanitized.price);
  if (price !== null) sanitized.price = Math.max(0, price);

  return sanitized;
}
