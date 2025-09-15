// app/iLearn/assignments/page.tsx
import { Suspense } from "react";
import PendingAssignmentsPage from "@components/dashboard/PendingAssignmentsPage";
import { LoadingCircle } from "@app/loading";

interface PageProps {
  searchParams: { [key: string]: string | string[] | undefined };
}

export default function Page({ searchParams }: PageProps) {
  const referenceId = Array.isArray(searchParams.ref)
    ? searchParams.ref[0]
    : searchParams.ref;

  return (
    <Suspense fallback={<LoadingCircle />}>
      <PendingAssignmentsPage referenceId={referenceId} />
    </Suspense>
  );
}
