import * as yup from 'yup';

export const loginSchema = yup.object({
  email: yup.string().email('Enter a valid email').required('Email is required'),
  password: yup.string().min(8, 'Password must be at least 8 characters').required('Password is required'),
  remember: yup.boolean().required(),
});

export const userSchema = yup.object({
  name: yup.string().required('Name is required'),
  email: yup.string().email('Enter a valid email').required('Email is required'),
  password: yup.string().min(8, 'Password must be at least 8 characters'),
  role: yup.string().required('Role is required'),
});

export const categorySchema = yup.object({
  categoryName: yup.string().required('Category name is required'),
  categoryCode: yup.string().max(20).required('Category code is required'),
  numberingFormat: yup.string().required('Numbering format is required'),
});
