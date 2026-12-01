import { useQuery } from "@tanstack/react-query";
import { getUser } from "../api/users.api";
import { usersKeys } from "../api/users.keys";

export function useUser(institutionId: string, userId: string) { return useQuery({ queryKey: usersKeys.detail(institutionId, userId), queryFn: () => getUser(institutionId, userId), enabled: Boolean(institutionId && userId) }); }
