import Link from "next/link";
import {
  ArrowUpRightIcon,
  BanknoteIcon,
  CalendarCheckIcon,
  CheckCircle2Icon,
  ClockIcon,
  UserPlusIcon,
  UsersIcon,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getAllUsers } from "@/lib/fetchAllUsers";

const metrics = [
  {
    label: "Active employees",
    value: "248",
    change: "+12 this month",
    icon: UsersIcon,
  },
  {
    label: "Open roles",
    value: "18",
    change: "6 interviews today",
    icon: UserPlusIcon,
  },
  {
    label: "Leave pending",
    value: "9",
    change: "3 need approval",
    icon: CalendarCheckIcon,
  },
  {
    label: "Payroll ready",
    value: "96%",
    change: "4 records missing",
    icon: BanknoteIcon,
  },
];

const hrOptions = [
  {
    title: "Add employee",
    href: "/employees/new-emp",
    description: "Create a staff profile and prepare onboarding.",
    icon: UserPlusIcon,
  },
  {
    title: "Review leave",
    href: "#leave-requests",
    description: "Approve time off, sick leave, and schedule conflicts.",
    icon: CalendarCheckIcon,
  },
  {
    title: "Run payroll check",
    href: "#payroll",
    description: "Validate attendance, benefits, and monthly changes.",
    icon: BanknoteIcon,
  },
  {
    title: "View directory",
    href: "/employees",
    description: "Find employee records, roles, and contact details.",
    icon: UsersIcon,
  },
];

const tasks = [
  "Confirm contracts for 3 new hires",
  "Approve 3 pending leave requests",
  "Check missing bank details before payroll",
  "Schedule performance review reminders",
];

const pipeline = [
  { stage: "Screening", count: 24 },
  { stage: "Interview", count: 11 },
  { stage: "Offer", count: 4 },
  { stage: "Onboarding", count: 7 },
];

export default async function DashboardPage() {
  const users = await getAllUsers();
  const activeEmployees = users.length;
  const adminUsers = users.filter((user) => user.role === "admin").length;
  const customerUsers = users.filter((user) => user.role === "customer").length;
  const dashboardMetrics = metrics.map((metric) => {
    if (metric.label === "Active employees") {
      return {
        ...metric,
        value: String(activeEmployees),
        change: `${adminUsers} admins, ${customerUsers} employees`,
      };
    }

    return metric;
  });
  
  return (
    <main className="px-4 lg:px-6">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight">
              Dashboard
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Review workforce status, approvals, payroll readiness, and hiring
              activity.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/employees/new-emp"
              className="inline-flex h-8 items-center justify-center rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/80"
            >
              Add employee
            </Link>
            <Link
              href="/employees"
              className="inline-flex h-8 items-center justify-center rounded-lg border px-3 text-sm font-medium hover:bg-muted"
            >
              Directory
            </Link>
          </div>
        </div>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {dashboardMetrics.map((metric) => {
            const Icon = metric.icon;

            return (
              <Card key={metric.label} size="sm" className="rounded-lg">
                <CardHeader className="pb-2">
                  <CardDescription>{metric.label}</CardDescription>
                  <div className="flex items-center justify-between gap-3">
                    <CardTitle className="text-2xl font-semibold">
                      {metric.value}
                    </CardTitle>
                    <span className="inline-flex size-8 items-center justify-center rounded-md bg-muted text-muted-foreground">
                      <Icon className="size-4" />
                    </span>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-muted-foreground">
                    {metric.change}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </section>

        <section className="grid gap-4 xl:grid-cols-[1.35fr_0.65fr]">
          <Card className="rounded-lg">
            <CardHeader>
              <CardTitle>HR options</CardTitle>
              <CardDescription>
                Common actions for daily people operations.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 sm:grid-cols-2">
                {hrOptions.map((option) => {
                  const Icon = option.icon;

                  return (
                    <Link
                      key={option.title}
                      href={option.href}
                      className="group rounded-lg border p-4 transition-colors hover:bg-muted/60"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <span className="inline-flex size-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
                          <Icon className="size-4" />
                        </span>
                        <ArrowUpRightIcon className="size-4 text-muted-foreground transition-colors group-hover:text-foreground" />
                      </div>
                      <h2 className="mt-4 text-sm font-semibold">
                        {option.title}
                      </h2>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {option.description}
                      </p>
                    </Link>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-lg">
            <CardHeader>
              <CardTitle>Today</CardTitle>
              <CardDescription>Items waiting for HR review.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-3">
                {tasks.map((task, index) => (
                  <div
                    key={task}
                    className="flex items-start gap-3 rounded-lg border p-3"
                  >
                    <span className="mt-0.5 inline-flex size-6 items-center justify-center rounded-full bg-muted text-xs font-medium text-muted-foreground">
                      {index + 1}
                    </span>
                    <p className="text-sm">{task}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-4 lg:grid-cols-2">
          <Card id="recruitment" className="rounded-lg">
            <CardHeader>
              <CardTitle>Recruitment pipeline</CardTitle>
              <CardDescription>Candidate movement by stage.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {pipeline.map((item) => (
                  <div key={item.stage}>
                    <div className="mb-2 flex items-center justify-between text-sm">
                      <span>{item.stage}</span>
                      <span className="font-medium">{item.count}</span>
                    </div>
                    <div className="h-2 rounded-full bg-muted">
                      <div
                        className="h-2 rounded-full bg-primary"
                        style={{ width: `${Math.min(item.count * 4, 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card id="leave-requests" className="rounded-lg">
            <CardHeader>
              <CardTitle>Approvals</CardTitle>
              <CardDescription>Leave and payroll checkpoints.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border p-4">
                  <ClockIcon className="size-5 text-muted-foreground" />
                  <p className="mt-4 text-2xl font-semibold">9</p>
                  <p className="text-sm text-muted-foreground">
                    Leave requests pending
                  </p>
                </div>
                <div id="payroll" className="rounded-lg border p-4">
                  <CheckCircle2Icon className="size-5 text-muted-foreground" />
                  <p className="mt-4 text-2xl font-semibold">42</p>
                  <p className="text-sm text-muted-foreground">
                    Attendance records verified
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </main>
  );
}
