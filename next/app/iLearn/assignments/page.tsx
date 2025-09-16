// app/iLearn/assignments/page.tsx
"use client";

import { useEffect, useState } from "react";
import PendingAssignmentsPage from "@components/dashboard/PendingAssignmentsPage";
import { LoadingCircle } from "@app/loading";

const Page = () => {
  const [referenceId, setReferenceId] = useState<string | null>(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    // Get search params on client side only after component mounts
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      setReferenceId(params.get("ref"));
    }
  }, []);

  // Show loading until client-side rendering is ready
  if (!isClient || referenceId === null) {
    return <LoadingCircle />;
  }

  return <PendingAssignmentsPage referenceId={referenceId} />;
};

export default Page;
