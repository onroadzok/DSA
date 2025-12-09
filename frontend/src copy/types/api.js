// ============================================
// ENUMS
// ============================================

export const Role = {
  CLIENT: 'CLIENT',
  DESIGNER: 'DESIGNER',
  ADMIN: 'ADMIN',
};

export const DesignStatus = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
};

export const ReviewStatus = {
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
};

// ============================================
// CONSTANTS
// ============================================

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export const DESIGN_STATUSES = {
  PENDING: 'Pendiente',
  APPROVED: 'Aprobado',
  REJECTED: 'Rechazado',
};

export const USER_ROLES = {
  CLIENT: 'Cliente',
  DESIGNER: 'Diseñador',
  ADMIN: 'Administrador',
};

export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
export const ALLOWED_FILE_TYPES = ['image/png', 'image/jpeg', 'image/jpg'];

export const PRODUCT_CATEGORIES = [
  'camisetas',
  'hoodies',
  'polos',
  'tank-tops',
  'sudaderas',
];
