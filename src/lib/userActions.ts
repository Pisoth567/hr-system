import { z } from "zod";

const USERS_API_URL = "https://api.escuelajs.co/api/v1/users";

const userSchema = z
  .object({
    id: z.number(),
    email: z.string(),
    name: z.string(),
    role: z.string(),
    avatar: z.string().optional(),
  })
  .passthrough();

const deleteResponseSchema = z.union([
  z.boolean(),
  z.object({}).passthrough(),
]);

export type UpdateUserPayload = {
  name: string;
  email: string;
  role: "admin" | "customer";
  avatar: string;
};

export async function updateUser(
  userId: number,
  payload: UpdateUserPayload
) {
  const response = await fetch(`${USERS_API_URL}/${userId}`, {
    method: "PUT",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error("Unable to update user.");
  }

  const result = userSchema.safeParse(await response.json());

  if (!result.success) {
    throw new Error("The user service returned invalid updated user data.");
  }

  return result.data;
}

export async function deleteUser(userId: number) {
  const response = await fetch(`${USERS_API_URL}/${userId}`, {
    method: "DELETE",
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Unable to delete user.");
  }

  const result = deleteResponseSchema.safeParse(await response.json());

  if (!result.success) {
    throw new Error("The user service returned invalid delete data.");
  }

  return true;
}
