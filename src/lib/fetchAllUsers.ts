import { z } from "zod";

const userSchema = z
  .object({
    id: z.number(),
    email: z.string(),
    name: z.string().optional(),
    role: z.string().optional(),
    avatar: z.string().optional(),
  })
  .passthrough();

const usersSchema = z.array(userSchema);

export type User = z.infer<typeof userSchema>;

export async function getAllUsers(): Promise<User[]> {
  try {
    const response = await fetch("https://api.escuelajs.co/api/v1/users/", {
      next: {
        revalidate: 60,
      },
    });

    if (!response.ok) {
      return [];
    }

    const result = usersSchema.safeParse(await response.json());

    return result.success ? result.data : [];
  } catch {
    return [];
  }
}
