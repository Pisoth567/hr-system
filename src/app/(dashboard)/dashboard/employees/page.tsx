import { CreateEmployeeDialog } from "@/components/form/create-emp";
import { EmployeeRowActions } from "@/components/employees/employee-row-actions";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getAllUsers } from "@/lib/fetchAllUsers";

export default async function EmployeesPage() {
  const users = await getAllUsers();

  return (
    <main className="px-4 lg:px-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Employees</h1>
        </div>
        <CreateEmployeeDialog />
      </div>
      <section className="mt-6 space-y-4">
        <p className="text-sm text-muted-foreground">
          Employee data will be displayed here.
        </p>

        <div className="rounded-lg border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-right">ID</TableHead>
                <TableHead>Employee</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.length > 0 ? (
                users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="text-right font-mono text-xs">
                      {user.id}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="flex size-9 overflow-hidden rounded-full bg-muted">
                          {user.avatar ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={user.avatar}
                              alt={user.name ?? user.email}
                              className="size-full object-cover"
                            />
                          ) : (
                            <span className="m-auto text-xs font-medium text-muted-foreground">
                              {(user.name ?? user.email).slice(0, 2).toUpperCase()}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-medium">
                            {user.name ?? "Unnamed employee"}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Employee profile
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                      <span className="inline-flex rounded-md bg-muted px-2 py-1 text-xs font-medium capitalize text-muted-foreground">
                        {user.role ?? "unknown"}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <EmployeeRowActions user={user} />
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="h-24 text-center text-muted-foreground"
                  >
                    No users found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </section>
    </main>
  );
}
