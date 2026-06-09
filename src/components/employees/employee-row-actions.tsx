"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { PencilIcon, Trash2Icon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { deleteUser, updateUser } from "@/lib/userActions";
import type { User } from "@/lib/fetchAllUsers";

type EmployeeRowActionsProps = {
  user: User;
};

type EditState = {
  name: string;
  email: string;
  role: "admin" | "customer";
  avatar: string;
};

function getRole(role: string | undefined): "admin" | "customer" {
  return role === "admin" ? "admin" : "customer";
}

export function EmployeeRowActions({ user }: EmployeeRowActionsProps) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [isDeleting, setIsDeleting] = React.useState(false);
  const [isUpdating, setIsUpdating] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [form, setForm] = React.useState<EditState>({
    name: user.name ?? "",
    email: user.email,
    role: getRole(user.role),
    avatar: user.avatar ?? "https://picsum.photos/200",
  });

  function updateField<Key extends keyof EditState>(
    key: Key,
    value: EditState[Key]
  ) {
    setForm((currentForm) => ({
      ...currentForm,
      [key]: value,
    }));
  }

  async function handleUpdate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsUpdating(true);
    setError(null);
    setMessage(null);

    try {
      await updateUser(user.id, form);
      setMessage("User updated.");
      router.refresh();
      setOpen(false);
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Failed to update user."
      );
    } finally {
      setIsUpdating(false);
    }
  }

  async function handleDelete() {
    const confirmed = window.confirm(`Delete ${user.name ?? user.email}?`);

    if (!confirmed) {
      return;
    }

    setIsDeleting(true);
    setError(null);
    setMessage(null);

    try {
      await deleteUser(user.id);
      setMessage("User deleted.");
      router.refresh();
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Failed to delete user."
      );
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="flex items-center justify-end gap-2">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="outline" size="sm">
            <PencilIcon />
            Edit
          </Button>
        </SheetTrigger>
        <SheetContent className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader>
            <SheetTitle>Edit user</SheetTitle>
            <SheetDescription>
              Update this employee through the EscuelaJS users API.
            </SheetDescription>
          </SheetHeader>

          <form onSubmit={handleUpdate} className="flex flex-col gap-5 px-4">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor={`name-${user.id}`}>Name</FieldLabel>
                <Input
                  id={`name-${user.id}`}
                  value={form.name}
                  onChange={(event) => updateField("name", event.target.value)}
                  required
                />
              </Field>
              <Field>
                <FieldLabel htmlFor={`email-${user.id}`}>Email</FieldLabel>
                <Input
                  id={`email-${user.id}`}
                  type="email"
                  value={form.email}
                  onChange={(event) => updateField("email", event.target.value)}
                  required
                />
              </Field>
              <Field>
                <FieldLabel>Role</FieldLabel>
                <Select
                  value={form.role}
                  onValueChange={(value) =>
                    updateField("role", getRole(value))
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="customer">Customer</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field>
                <FieldLabel htmlFor={`avatar-${user.id}`}>
                  Avatar URL
                </FieldLabel>
                <Input
                  id={`avatar-${user.id}`}
                  type="url"
                  value={form.avatar}
                  onChange={(event) =>
                    updateField("avatar", event.target.value)
                  }
                  required
                />
              </Field>
            </FieldGroup>

            {error && <FieldError>{error}</FieldError>}
            {message && (
              <p className="rounded-lg border border-primary/20 bg-primary/5 px-3 py-2 text-sm text-primary">
                {message}
              </p>
            )}

            <SheetFooter className="px-0">
              <Button type="submit" disabled={isUpdating}>
                {isUpdating ? "Saving..." : "Save changes"}
              </Button>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>

      <Button
        type="button"
        variant="destructive"
        size="sm"
        onClick={handleDelete}
        disabled={isDeleting}
      >
        <Trash2Icon />
        {isDeleting ? "Deleting..." : "Delete"}
      </Button>
      {error && !open && <span className="sr-only">{error}</span>}
    </div>
  );
}
