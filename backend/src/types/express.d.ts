import type { PermissionKey, RoleKey } from "@shared/constants/permissions";

export interface AuthContext {
  userId: string;
  email: string;
  roles: RoleKey[];
  permissions: Set<PermissionKey>;
  /** The signed-in user's own employee record, if any. Used for all "me" scoping. */
  employeeId: string | null;
  mustChangePassword: boolean;
}

declare global {
  namespace Express {
    interface Request {
      auth?: AuthContext;
    }
  }
}
