export const ROLES = {
  ADMIN: 'admin',
  MANAGER: 'manager',
  USER: 'user',
};

export const isAdmin = (user) => user?.role === ROLES.ADMIN;
export const isManager = (user) => user?.role === ROLES.MANAGER;
export const isUser = (user) => user?.role === ROLES.USER;
export const isAdminOrManager = (user) =>
  user?.role === ROLES.ADMIN || user?.role === ROLES.MANAGER;

export const canManageUsers = (user) => isAdmin(user);
export const canViewUsers = (user) => isAdminOrManager(user);
export const canEditUser = (actor, target) => {
  if (!isAdmin(actor)) return false;
  return true;
};
export const canViewUser = (actor, target) => {
  if (isAdmin(actor)) return true;
  if (isManager(actor) && target?.role !== ROLES.ADMIN) return true;
  return false;
};

export const getRoleBadgeClass = (role) => {
  switch (role) {
    case ROLES.ADMIN: return 'badge badge-admin';
    case ROLES.MANAGER: return 'badge badge-manager';
    default: return 'badge badge-user';
  }
};
