export type InstitutionStatus = "active" | "suspended" | "deleted";
export type InstitutionType = "school" | "college";
export type Institution = {
  id: string;
  name: string;
  code: string;
  type: InstitutionType;
  email: string | null;
  phone: string | null;
  address?: unknown;
  status: InstitutionStatus;
  principal?: { id?: string; name: string; email: string; status: string } | null;
  inviteSent?: boolean;
};

export type CreateInstitutionInput = {
  name: string;
  code: string;
  type: InstitutionType;
  email?: string;
  phone?: string;
  principal: { name: string; email: string; phone?: string };
};
export type UpdateInstitutionInput = { name?: string; type?: InstitutionType; email?: string | null; phone?: string | null; address?: unknown | null };
