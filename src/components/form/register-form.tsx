"use client";

import * as React from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  BriefcaseBusinessIcon,
  EyeIcon,
  EyeOffIcon,
  LockKeyholeIcon,
  MailIcon,
  ShieldPlusIcon,
  UserIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";

const registerFormSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(1, "Full name is required.")
      .min(2, "Full name must be at least 2 characters."),
    email: z
      .string()
      .trim()
      .min(1, "Email is required.")
      .email("Enter a valid work email."),
    role: z
      .string()
      .trim()
      .min(1, "Role or department is required.")
      .min(2, "Role or department must be at least 2 characters."),
    password: z
      .string()
      .min(1, "Password is required.")
      .min(4, "Password must be at least 4 characters.")
      .regex(/[A-Z]/, "Use at least one uppercase letter.")
      .regex(/[0-9]/, "Use at least one number."),
    confirmPassword: z.string().min(1, "Confirm your password."),
    terms: z.boolean().refine((value) => value, {
      message: "Accept the terms to create an account.",
    }),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

type RegisterFormValues = z.infer<typeof registerFormSchema>;
type CreatedUser = z.infer<typeof createdUserSchema>;

const USERS_API_URL = "https://api.escuelajs.co/api/v1/users/";

const createdUserSchema = z
  .object({
    id: z.number(),
    email: z.string(),
    name: z.string().optional(),
    role: z.string().optional(),
    avatar: z.string().optional(),
  })
  .passthrough();

export function RegisterForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const router = useRouter();
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);
  const [registeredEmail, setRegisteredEmail] = React.useState<string | null>(
    null
  );

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: {
      fullName: "",
      email: "",
      role: "",
      password: "",
      confirmPassword: "",
      terms: false,
    },
    mode: "onBlur",
  });

  function saveRegisteredUser(user: CreatedUser) {
    sessionStorage.setItem(
      "hr-services-user",
      JSON.stringify({
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatar: user.avatar,
      })
    );
  }

  async function createSession(user: CreatedUser) {
    const response = await fetch("/api/auth/session", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userId: user.id,
        remember: false,
      }),
    });

    if (!response.ok) {
      throw new Error("Unable to create a login session.");
    }
  }

  async function onSubmit(values: RegisterFormValues) {
    setRegisteredEmail(null);
    form.clearErrors("root");

    try {
      const apiRole = values.role.toLowerCase().includes("admin")
        ? "admin"
        : "customer";
      const response = await fetch(USERS_API_URL, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: values.fullName,
          email: values.email,
          password: values.password,
          avatar: `https://i.pravatar.cc/150?u=${encodeURIComponent(
            values.email
          )}`,
          role: apiRole,
        }),
      });

      if (!response.ok) {
        let message = "Unable to create the account.";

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
          // Keep the default message when the API does not return JSON.
        }

        throw new Error(message);
      }

      const result = createdUserSchema.safeParse(await response.json());

      if (!result.success) {
        throw new Error("The user service returned invalid account data.");
      }

      setRegisteredEmail(result.data.email);
      await createSession(result.data);
      saveRegisteredUser(result.data);
      form.reset();
      router.replace("/dashboard");
    } catch (error) {
      form.setError("root", {
        message:
          error instanceof Error
            ? error.message
            : "Registration failed. Please try again.",
      });
    }
  }

  return (
    <div className={cn("w-full max-w-md", className)} {...props}>
      <Card className="rounded-xl">
        <CardHeader className="gap-3 text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <ShieldPlusIcon className="size-6" />
          </div>
          <div>
            <CardTitle className="text-2xl font-semibold">
              Create your account
            </CardTitle>
            <CardDescription className="mt-1">
              Set up access to HR Services for employee operations.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-5"
            noValidate
          >
            <FieldGroup>
              <Controller
                control={form.control}
                name="fullName"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="fullName">Full name</FieldLabel>
                    <InputGroup>
                      <InputGroupAddon align="inline-start">
                        <UserIcon className="size-4" />
                      </InputGroupAddon>
                      <InputGroupInput
                        id="fullName"
                        type="text"
                        placeholder="Sok Sovan"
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
                    <FieldLabel htmlFor="register-email">Work email</FieldLabel>
                    <InputGroup>
                      <InputGroupAddon align="inline-start">
                        <MailIcon className="size-4" />
                      </InputGroupAddon>
                      <InputGroupInput
                        id="register-email"
                        type="email"
                        placeholder="name@company.com"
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
                name="role"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="role">Role or department</FieldLabel>
                    <InputGroup>
                      <InputGroupAddon align="inline-start">
                        <BriefcaseBusinessIcon className="size-4" />
                      </InputGroupAddon>
                      <InputGroupInput
                        id="role"
                        type="text"
                        placeholder="HR manager"
                        autoComplete="organization-title"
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
                    <FieldLabel htmlFor="register-password">Password</FieldLabel>
                    <InputGroup>
                      <InputGroupAddon align="inline-start">
                        <LockKeyholeIcon className="size-4" />
                      </InputGroupAddon>
                      <InputGroupInput
                        id="register-password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Create a strong password"
                        autoComplete="new-password"
                        aria-invalid={fieldState.invalid}
                        {...field}
                      />
                      <InputGroupAddon align="inline-end">
                        <InputGroupButton
                          type="button"
                          size="icon-xs"
                          aria-label={
                            showPassword ? "Hide password" : "Show password"
                          }
                          onClick={() =>
                            setShowPassword((currentValue) => !currentValue)
                          }
                        >
                          {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                        </InputGroupButton>
                      </InputGroupAddon>
                    </InputGroup>
                    <FieldDescription className="text-xs">
                      Use 8+ characters with an uppercase letter and a number.
                    </FieldDescription>
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />

              <Controller
                control={form.control}
                name="confirmPassword"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="confirmPassword">
                      Confirm password
                    </FieldLabel>
                    <InputGroup>
                      <InputGroupAddon align="inline-start">
                        <LockKeyholeIcon className="size-4" />
                      </InputGroupAddon>
                      <InputGroupInput
                        id="confirmPassword"
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder="Repeat your password"
                        autoComplete="new-password"
                        aria-invalid={fieldState.invalid}
                        {...field}
                      />
                      <InputGroupAddon align="inline-end">
                        <InputGroupButton
                          type="button"
                          size="icon-xs"
                          aria-label={
                            showConfirmPassword
                              ? "Hide confirm password"
                              : "Show confirm password"
                          }
                          onClick={() =>
                            setShowConfirmPassword(
                              (currentValue) => !currentValue
                            )
                          }
                        >
                          {showConfirmPassword ? <EyeOffIcon /> : <EyeIcon />}
                        </InputGroupButton>
                      </InputGroupAddon>
                    </InputGroup>
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />

              <Controller
                control={form.control}
                name="terms"
                render={({ field, fieldState }) => (
                  <Field
                    data-invalid={fieldState.invalid}
                    orientation="horizontal"
                    className="items-start rounded-lg border bg-muted/30 px-3 py-2"
                  >
                    <Checkbox
                      id="terms"
                      className="mt-0.5"
                      checked={field.value}
                      aria-invalid={fieldState.invalid}
                      onCheckedChange={(checked) =>
                        field.onChange(checked === true)
                      }
                    />
                    <div className="flex flex-col gap-1">
                      <FieldLabel htmlFor="terms">
                        I agree to the HR Services terms.
                      </FieldLabel>
                      <FieldDescription className="text-xs">
                        Your account can access employee and company data.
                      </FieldDescription>
                      <FieldError errors={[fieldState.error]} />
                    </div>
                  </Field>
                )}
              />
            </FieldGroup>

            {registeredEmail && (
              <p className="rounded-lg border border-primary/20 bg-primary/5 px-3 py-2 text-sm text-primary">
                Account created for {registeredEmail}. Redirecting to dashboard...
              </p>
            )}
            {form.formState.errors.root?.message && (
              <p className="rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2 text-sm text-destructive">
                {form.formState.errors.root.message}
              </p>
            )}

            <div className="space-y-3">
              <Button
                type="submit"
                className="h-9 w-full"
                disabled={form.formState.isSubmitting}
              >
                {form.formState.isSubmitting
                  ? "Creating account..."
                  : "Create account"}
              </Button>
              <Button type="button" variant="outline" className="h-9 w-full">
                Continue with Google
              </Button>
            </div>

            <p className="text-center text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-medium text-foreground underline-offset-4 hover:underline"
              >
                Sign in
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default RegisterForm;
