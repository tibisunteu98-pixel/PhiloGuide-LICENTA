export type UserRole = "guest" | "user" | "admin";

export type Permission =
  | "analyze:use"
  | "profile:read"
  | "profile:update"
  | "sources:save"
  | "admin:dashboard:read"
  | "admin:users:manage"
  | "admin:content:manage";

export const rolePermissions: Record<UserRole, Permission[]> = {
  guest: ["analyze:use"],
  user: ["analyze:use", "profile:read", "profile:update", "sources:save"],
  admin: [
    "analyze:use",
    "profile:read",
    "profile:update",
    "sources:save",
    "admin:dashboard:read",
    "admin:users:manage",
    "admin:content:manage",
  ],
};

export function hasPermission(role: UserRole, permission: Permission): boolean {
  return rolePermissions[role].includes(permission);
}
