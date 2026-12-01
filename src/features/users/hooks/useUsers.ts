import { useQuery } from "@tanstack/react-query";
import { getUsers } from "../api/users.api";
import { usersKeys } from "../api/users.keys";
import type { UserListParams } from "../types";

export function useUsers(institutionId: string, filters: UserListParams) { return useQuery({ queryKey: usersKeys.list(institutionId, filters), queryFn: () => getUsers(institutionId, filters), enabled: Boolean(institutionId) }); }
