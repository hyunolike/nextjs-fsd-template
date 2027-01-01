import { httpClient } from "@/shared/api";
import { userSchema } from "../model/types";
export const userApi = {
  async fetchCurrentUser(signal?: AbortSignal) {
    const { data } = await httpClient.get("/auth/me", { signal });
    return userSchema.parse(data);
  },
};
