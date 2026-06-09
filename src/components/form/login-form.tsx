"use client";

import * as React from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  EyeIcon,
  EyeOffIcon,
  LockKeyholeIcon,
  MailIcon,
  ShieldCheckIcon,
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
import {
  Field,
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

const loginFormSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required.")
    .email("Enter a valid work email."),
  password: z
    .string()
    .min(1, "Password is required.")
    .min(4, "Password must be at least 4 characters."),
  remember: z.boolean(),
});

const escuelaUserSchema = z
  .object({
    id: z.number(),
    email: z.string(),
    password: z.string().optional(),
    name: z.string().optional(),
    role: z.string().optional(),
    avatar: z.string().optional(),
  })
  .passthrough();

const escuelaUsersSchema = z.array(escuelaUserSchema);

type LoginFormValues = z.infer<typeof loginFormSchema>;
type EscuelaUser = z.infer<typeof escuelaUserSchema>;

const USERS_API_URL = "https://api.escuelajs.co/api/v1/users/";

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const router = useRouter();
  const [showPassword, setShowPassword] = React.useState(false);
  const [submittedEmail, setSubmittedEmail] = React.useState<string | null>(
    null
  );

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      email: "",
      password: "",
      remember: true,
    },
    mode: "onBlur",
  });

  function saveAuthenticatedUser(user: EscuelaUser, remember: boolean) {
    const storage = remember ? localStorage : sessionStorage;

    localStorage.removeItem("hr-services-user");
    sessionStorage.removeItem("hr-services-user");
    storage.setItem(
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

  async function createSession(user: EscuelaUser, remember: boolean) {
    const response = await fetch("/api/auth/session", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userId: user.id,
        remember,
      }),
    });

    if (!response.ok) {
      throw new Error("Unable to create a login session.");
    }
  }

  async function onSubmit(values: LoginFormValues) {
    setSubmittedEmail(null);
    form.clearErrors("root");

    try {
      const response = await fetch(USERS_API_URL, {
        headers: {
          Accept: "application/json",
        },
      });

      if (!response.ok) {
        throw new Error("Unable to connect to the user service.");
      }

      const result = escuelaUsersSchema.safeParse(await response.json());

      if (!result.success) {
        throw new Error("The user service returned invalid data.");
      }

      const normalizedEmail = values.email.trim().toLowerCase();
      const matchedUser = result.data.find(
        (user) =>
          user.email.trim().toLowerCase() === normalizedEmail &&
          user.password === values.password
      );

      if (!matchedUser) {
        form.setError("root", {
          message: "Email or password does not match an EscuelaJS user.",
        });
        return;
      }

      await createSession(matchedUser, values.remember);
      saveAuthenticatedUser(matchedUser, values.remember);
      setSubmittedEmail(matchedUser.email);
      router.replace("/dashboard");
    } catch (error) {
      form.setError("root", {
        message:
          error instanceof Error
            ? error.message
            : "Login failed. Please try again.",
      });
    }
  }

  return (
    <div className={cn("w-full max-w-md", className)} {...props}>
      <Card className="rounded-xl">
        <CardHeader className="gap-3 text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <ShieldCheckIcon className="size-6" />
          </div>
          <div>
            <CardTitle className="text-2xl font-semibold">
              Welcome back
            </CardTitle>
            <CardDescription className="mt-1">
              Sign in to manage employees, payroll, and HR approvals.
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
                name="email"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="email">Email</FieldLabel>
                    <InputGroup>
                      <InputGroupAddon align="inline-start">
                        <MailIcon className="size-4" />
                      </InputGroupAddon>
                      <InputGroupInput
                        id="email"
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
                name="password"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <div className="flex items-center gap-3">
                      <FieldLabel htmlFor="password">Password</FieldLabel>
                      <Link
                        href="#"
                        className="ml-auto text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                      >
                        Forgot password?
                      </Link>
                    </div>
                    <InputGroup>
                      <InputGroupAddon align="inline-start">
                        <LockKeyholeIcon className="size-4" />
                      </InputGroupAddon>
                      <InputGroupInput
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Enter your password"
                        autoComplete="current-password"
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
                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />
           
            </FieldGroup>

            {submittedEmail && (
              <p className="rounded-lg border border-primary/20 bg-primary/5 px-3 py-2 text-sm text-primary">
                Signed in as {submittedEmail}. Redirecting to dashboard...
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
                {form.formState.isSubmitting ? "Signing in..." : "Sign in"}
              </Button>
              <Button type="button" variant="outline" className="h-9 w-full">
                Continue with Google
              </Button>
            </div>

            <p className="text-center text-sm text-muted-foreground">
              New to HR Services?{" "}
              <Link
                href="/register"
                className="font-medium text-foreground underline-offset-4 hover:underline"
              >
                Create an account
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default LoginForm;
