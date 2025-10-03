import type { StudentInput, ValidationError } from './types';

export function validateStudent(input: Partial<StudentInput>, isUpdate = false): ValidationError[] {
  const errors: ValidationError[] = [];

  if (!isUpdate || input.first_name !== undefined) {
    if (!input.first_name || input.first_name.trim() === '') {
      errors.push({ field: 'first_name', message: 'First name is required' });
    } else if (input.first_name.length > 100) {
      errors.push({ field: 'first_name', message: 'First name must be less than 100 characters' });
    }
  }

  if (!isUpdate || input.last_name !== undefined) {
    if (!input.last_name || input.last_name.trim() === '') {
      errors.push({ field: 'last_name', message: 'Last name is required' });
    } else if (input.last_name.length > 100) {
      errors.push({ field: 'last_name', message: 'Last name must be less than 100 characters' });
    }
  }

  if (!isUpdate || input.email !== undefined) {
    if (!input.email || input.email.trim() === '') {
      errors.push({ field: 'email', message: 'Email is required' });
    } else if (!isValidEmail(input.email)) {
      errors.push({ field: 'email', message: 'Invalid email format' });
    }
  }

  if (input.phone !== undefined && input.phone !== null && input.phone !== '') {
    if (input.phone.length > 20) {
      errors.push({ field: 'phone', message: 'Phone number must be less than 20 characters' });
    }
  }

  if (input.date_of_birth !== undefined && input.date_of_birth !== null && input.date_of_birth !== '') {
    if (!isValidDate(input.date_of_birth)) {
      errors.push({ field: 'date_of_birth', message: 'Invalid date format (use YYYY-MM-DD)' });
    } else {
      const birthDate = new Date(input.date_of_birth);
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      if (age < 10 || age > 100) {
        errors.push({ field: 'date_of_birth', message: 'Student age must be between 10 and 100 years' });
      }
    }
  }

  if (input.course !== undefined && input.course !== null && input.course !== '') {
    if (input.course.length > 200) {
      errors.push({ field: 'course', message: 'Course name must be less than 200 characters' });
    }
  }

  if (input.year !== undefined && input.year !== null) {
    const year = Number(input.year);
    if (isNaN(year) || year < 1 || year > 4) {
      errors.push({ field: 'year', message: 'Year must be between 1 and 4' });
    }
  }

  if (input.address !== undefined && input.address !== null && input.address !== '') {
    if (input.address.length > 500) {
      errors.push({ field: 'address', message: 'Address must be less than 500 characters' });
    }
  }

  if (input.notes !== undefined && input.notes !== null && input.notes !== '') {
    if (input.notes.length > 1000) {
      errors.push({ field: 'notes', message: 'Notes must be less than 1000 characters' });
    }
  }

  return errors;
}

function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function isValidDate(dateString: string): boolean {
  const date = new Date(dateString);
  return !isNaN(date.getTime()) && dateString.match(/^\d{4}-\d{2}-\d{2}$/);
}
