"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ImageIcon,
  Loader2Icon,
  MailIcon,
  PlusIcon,
  UserIcon,
} from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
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

const USERS_API_URL = "https://api.escuelajs.co/api/v1/users/";
const FILE_UPLOAD_API_URL = "https://api.escuelajs.co/api/v1/files/upload";

const DEFAULT_EMPLOYEE = {
  email: "tara_17332386366400@example.com",
  password: "Pass1234",
  name: "tara",
  role: "customer",
  avatar: "https://picsum.photos/200",
  creationAt: "2026-06-09T03:53:44.000Z",
} as const;

const createEmployeeSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required.")
    .email("Enter a valid email."),
  password: z
    .string()
    .min(1, "Password is required.")
    .min(8, "Password must be at least 8 characters."),
  name: z.string().trim().min(1, "Name is required."),
  role: z.enum(["admin", "customer"]),
  avatar: z.string().trim().url("Avatar must be a valid URL."),
  creationAt: z.string().min(1, "Creation date is required."),
});

const uploadedFileSchema = z
  .object({
    location: z.string().url().optional(),
  })
  .passthrough();

const createdEmployeeSchema = z
  .object({
    id: z.number(),
    email: z.string(),
    name: z.string(),
    role: z.string(),
    avatar: z.string().optional(),
    creationAt: z.string().optional(),
  })
  .passthrough();

type CreateEmployeeValues = z.infer<typeof createEmployeeSchema>;
type CreatedEmployee = z.infer<typeof createdEmployeeSchema>;

function storeCreatedEmployee(employee: CreatedEmployee) {
  const storedEmployees = localStorage.getItem("hr-services-created-employees");
  const employees = storedEmployees
    ? (JSON.parse(storedEmployees) as CreatedEmployee[])
    : [];

  localStorage.setItem(
    "hr-services-created-employees",
    JSON.stringify([employee, ...employees].slice(0, 20))
  );
}

export function CreateEmployeeDialog() {
  const [open, setOpen] = React.useState(false);
  const [avatarFile, setAvatarFile] = React.useState<File | null>(null);
  const [avatarPreviewUrl, setAvatarPreviewUrl] = React.useState<string | null>(
    null
  );
  const [createdEmployee, setCreatedEmployee] =
    React.useState<CreatedEmployee | null>(null);

  const form = useForm<CreateEmployeeValues>({
    resolver: zodResolver(createEmployeeSchema),
    defaultValues: DEFAULT_EMPLOYEE,
    mode: "onBlur",
  });

  const avatarUrl = useWatch({
    control: form.control,
    name: "avatar",
  });
  const displayAvatarUrl = avatarPreviewUrl ?? avatarUrl;

  async function uploadAvatarImage() {
    if (!avatarFile) {
      return null;
    }

    const formData = new FormData();
    formData.append("file", avatarFile);

    const response = await fetch(FILE_UPLOAD_API_URL, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error("Unable to upload avatar image.");
    }

    const result = uploadedFileSchema.safeParse(await response.json());

    if (!result.success || !result.data.location) {
      throw new Error("The image upload did not return a usable URL.");
    }

    return result.data.location;
  }

  async function onSubmit(values: CreateEmployeeValues) {
    setCreatedEmployee(null);
    form.clearErrors("root");

    try {
      const uploadedAvatarUrl = await uploadAvatarImage();
      const payload = {
        ...values,
        avatar: uploadedAvatarUrl ?? values.avatar,
      };

      const response = await fetch(USERS_API_URL, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        let message = "Unable to create employee.";

        try {
          const errorBody = (await response.json()) as {
            message?: string | string[];
          };

          if (Array.isArray(errorBody.message)) {
            message = errorBody.message.join(" ");
          } else if (errorBody.message) {
            message = errorBody.message;
          }
        } catch {
          // Keep default message when the API response is not JSON.
        }

        throw new Error(message);
      }

      const result = createdEmployeeSchema.safeParse(await response.json());

      if (!result.success) {
        throw new Error("The user service returned invalid employee data.");
      }

      storeCreatedEmployee(result.data);
      setCreatedEmployee(result.data);
      setAvatarFile(null);
      setAvatarPreviewUrl(null);
      form.reset(DEFAULT_EMPLOYEE);
    } catch (error) {
      form.setError("root", {
        message:
          error instanceof Error
            ? error.message
            : "Employee creation failed. Please try again.",
      });
    }
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button>
          <PlusIcon />
          New employee
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full overflow-y-auto sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>Create employee</SheetTitle>
          <SheetDescription>
            Upload an avatar image, store its URL, then create the EscuelaJS
            user record.
          </SheetDescription>
        </SheetHeader>

        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex flex-1 flex-col gap-5 px-4"
          noValidate
        >
          <div className="flex items-center gap-4 rounded-lg border bg-muted/30 p-3">
            <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-background">
              {displayAvatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={displayAvatarUrl}
                  alt="Employee avatar preview"
                  className="size-full object-cover"
                />
              ) : (
                <ImageIcon className="size-5 text-muted-foreground" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium">Avatar preview</p>
              <p className="mt-1 truncate text-xs text-muted-foreground">
                {avatarFile?.name ?? avatarUrl}
              </p>
            </div>
          </div>

          <FieldGroup>
            <Controller
              control={form.control}
              name="name"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="employee-name">Name</FieldLabel>
                  <InputGroup>
                    <InputGroupAddon align="inline-start">
                      <UserIcon className="size-4" />
                    </InputGroupAddon>
                    <InputGroupInput
                      id="employee-name"
                      placeholder="tara"
                      autoComplete="name"
                      aria-invalid={fieldState.invalid}
                      {...field}
                    />
                  </InputGroup>
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />

            <Controller
              control={form.control}
              name="email"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="employee-email">Email</FieldLabel>
                  <InputGroup>
                    <InputGroupAddon align="inline-start">
                      <MailIcon className="size-4" />
                    </InputGroupAddon>
                    <InputGroupInput
                      id="employee-email"
                      type="email"
                      placeholder="tara_17332386366400@example.com"
                      autoComplete="email"
                      aria-invalid={fieldState.invalid}
                      {...field}
                    />
                  </InputGroup>
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />

            <Controller
              control={form.control}
              name="password"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="employee-password">Password</FieldLabel>
                  <Input
                    id="employee-password"
                    type="text"
                    autoComplete="new-password"
                    aria-invalid={fieldState.invalid}
                    {...field}
                  />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />

            <Controller
              control={form.control}
              name="role"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Role</FieldLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger
                      className="w-full"
                      aria-invalid={fieldState.invalid}
                    >
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="customer">Customer</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />

            <Controller
              control={form.control}
              name="avatar"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="employee-avatar">Avatar URL</FieldLabel>
                  <Input
                    id="employee-avatar"
                    type="url"
                    placeholder="https://picsum.photos/200"
                    aria-invalid={fieldState.invalid}
                    {...field}
                  />
                  <FieldDescription>
                    This will be replaced by the uploaded image URL when you
                    choose a file.
                  </FieldDescription>
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />

            <Field>
              <FieldLabel htmlFor="employee-avatar-file">
                Upload avatar image
              </FieldLabel>
              <Input
                id="employee-avatar-file"
                type="file"
                accept="image/*"
                onChange={(event) => {
                  const file = event.target.files?.[0] ?? null;
                  setAvatarFile(file);

                  if (file) {
                    setAvatarPreviewUrl(URL.createObjectURL(file));
                  } else {
                    setAvatarPreviewUrl(null);
                  }
                }}
              />
              <FieldDescription>
                The image is posted to EscuelaJS files/upload and its returned
                URL is stored as the employee avatar.
              </FieldDescription>
            </Field>

            <Controller
              control={form.control}
              name="creationAt"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="employee-created-at">
                    Creation date
                  </FieldLabel>
                  <Input
                    id="employee-created-at"
                    aria-invalid={fieldState.invalid}
                    {...field}
                  />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
          </FieldGroup>

          {createdEmployee && (
            <p className="rounded-lg border border-primary/20 bg-primary/5 px-3 py-2 text-sm text-primary">
              Created {createdEmployee.name} and stored avatar URL.
            </p>
          )}
          {form.formState.errors.root?.message && (
            <p className="rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2 text-sm text-destructive">
              {form.formState.errors.root.message}
            </p>
          )}

          <SheetFooter className="px-0">
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting && (
                <Loader2Icon className="animate-spin" />
              )}
              {form.formState.isSubmitting ? "Creating..." : "Create employee"}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
