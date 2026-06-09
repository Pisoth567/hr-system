import Link from "next/link";

export default async function EditEmployeePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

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
          Edit employee
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Employee #{id} edit form is not connected yet.
        </p>
      </div>
    </main>
  );
}
