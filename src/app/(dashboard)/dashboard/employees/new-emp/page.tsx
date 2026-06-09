import Link from "next/link";
import { CreateEmployeeDialog } from "@/components/form/create-emp";

export default function NewEmployeePage() {
  return (
    <main className="px-4 lg:px-6">
      <div className="max-w-2xl">
        <Link
          href="/employees"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          Back to employees
        </Link>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight">
          New employee
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Open the modal to upload an avatar and create an EscuelaJS user.
        </p>
        <div className="mt-6">
          <CreateEmployeeDialog />
        </div>
      </div>
    </main>
  );
}
