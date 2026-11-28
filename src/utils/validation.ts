import {
  CheckoutFormData,
  ContactFormData,
  PaymentMethod,
  ValidationErrors,
} from '../types/store';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_DIGITS_REGEX = /^\+?[\d\s\-().]{7,20}$/;
const POSTAL_REGEX = /^[A-Za-z0-9\s-]{3,10}$/;
const CARD_EXPIRY_REGEX = /^(0[1-9]|1[0-2])\/\d{2}$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

export function validatePhoneNumber(phone: string): string | null {
  const trimmed = phone.trim();
  if (!trimmed) {
    return 'Phone number is required.';
  }
  if (!PHONE_DIGITS_REGEX.test(trimmed)) {
    return 'Enter a valid phone number (digits, spaces, +, or -).';
  }
  const digitsOnly = trimmed.replace(/\D/g, '');
  if (digitsOnly.length < 7 || digitsOnly.length > 15) {
    return 'Phone number must contain between 7 and 15 digits.';
  }
  return null;
}

export function validatePositiveInteger(
  value: number,
  min = 1,
  max = 20,
  label = 'Quantity'
): string | null {
  if (!Number.isFinite(value) || !Number.isInteger(value)) {
    return `${label} must be a whole number.`;
  }
  if (value < min || value > max) {
    return `${label} must be between ${min} and ${max}.`;
  }
  return null;
}

export function formatCardNumberInput(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function formatExpiryInput(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  if (digits.length >= 3) {
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }
  return digits;
}

export function validateCheckoutForm(
  data: CheckoutFormData
): ValidationErrors<CheckoutFormData> {
  const errors: ValidationErrors<CheckoutFormData> = {};

  if (!data.fullName.trim() || data.fullName.trim().length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.';
  }

  if (!data.email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!isValidEmail(data.email)) {
    errors.email = 'Enter a valid email address.';
  }

  const phoneErr = validatePhoneNumber(data.phone);
  if (phoneErr) {
    errors.phone = phoneErr;
  }

  if (!data.address.trim() || data.address.trim().length < 5) {
    errors.address = 'Street address must be at least 5 characters.';
  }

  if (!data.city.trim() || data.city.trim().length < 2) {
    errors.city = 'City is required.';
  }

  if (!data.postalCode.trim()) {
    errors.postalCode = 'Postal code is required.';
  } else if (!POSTAL_REGEX.test(data.postalCode.trim())) {
    errors.postalCode = 'Enter a valid postal/ZIP code (3-10 characters).';
  }

  if (!data.country.trim()) {
    errors.country = 'Country is required.';
  }

  if (data.paymentMethod === PaymentMethod.CARD) {
    const cardDigits = data.cardNumber.replace(/\D/g, '');
    if (cardDigits.length < 13 || cardDigits.length > 16) {
      errors.cardNumber = 'Card number must contain 13 to 16 digits.';
    }

    if (!CARD_EXPIRY_REGEX.test(data.cardExpiry.trim())) {
      errors.cardExpiry = 'Use MM/YY format.';
    } else {
      const [mm, yy] = data.cardExpiry.trim().split('/').map(Number);
      const now = new Date();
      const currentYear = now.getFullYear() % 100;
      const currentMonth = now.getMonth() + 1;
      if (yy < currentYear || (yy === currentYear && mm < currentMonth)) {
        errors.cardExpiry = 'Card has expired.';
      }
    }

    const cvvDigits = data.cardCvv.replace(/\D/g, '');
    if (cvvDigits.length < 3 || cvvDigits.length > 4) {
      errors.cardCvv = 'CVV must be 3 or 4 numeric digits.';
    }
  }

  return errors;
}

export function validateContactForm(
  data: ContactFormData
): ValidationErrors<ContactFormData> {
  const errors: ValidationErrors<ContactFormData> = {};

  if (!data.name.trim() || data.name.trim().length < 2) {
    errors.name = 'Name must be at least 2 characters.';
  }

  if (!data.email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!isValidEmail(data.email)) {
    errors.email = 'Enter a valid email address.';
  }

  if (data.phone.trim()) {
    const phoneErr = validatePhoneNumber(data.phone);
    if (phoneErr) {
      errors.phone = phoneErr;
    }
  }

  if (!data.subject.trim() || data.subject.trim().length < 3) {
    errors.subject = 'Please provide a brief subject.';
  }

  if (!data.message.trim() || data.message.trim().length < 10) {
    errors.message = 'Message must be at least 10 characters.';
  }

  return errors;
}

export function validateOrderNumber(orderNumber: string): string | null {
  const trimmed = orderNumber.trim().toUpperCase();
  if (!trimmed) {
    return 'Please enter your order number.';
  }
  if (!/^ICS-\d{4,8}$/.test(trimmed)) {
    return 'Format must match ICS-1001 (e.g. ICS-1042).';
  }
  return null;
}
