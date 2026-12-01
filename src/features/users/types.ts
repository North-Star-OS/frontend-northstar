export type UserStatus = "invited" | "active" | "disabled" | "deleted";
export type InstitutionUser = {
  id: string; name: string; email: string; phone: string | null;
  role: { id: string; key?: string; name?: string; scope?: "platform" | "institution" };
  institutionId: string; status: UserStatus; isPrincipal: boolean; inviteSent?: boolean;
};
export type UserInput = { name: string; email: string; phone?: string; roleId: string };
export type UserListParams = { page: number; limit: number; q?: string; roleId?: string; status?: UserStatus };
