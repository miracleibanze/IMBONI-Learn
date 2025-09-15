// app/iLearn/assignments/page.tsx
"use client";

import { useEffect, useState } from "react";
import PendingAssignmentsPage from "@components/dashboard/PendingAssignmentsPage";
import { LoadingCircle } from "@app/loading";

export default function Page() {
  const [referenceId, setReferenceId] = useState<string | null>(null);

  useEffect(() => {
    // Get search params on client side only
    const params = new URLSearchParams(window.location.search);
    setReferenceId(params.get("ref"));
  }, []);

  if (referenceId === null) {
    return <LoadingCircle />;
  }

  return <PendingAssignmentsPage referenceId={referenceId} />;
}
