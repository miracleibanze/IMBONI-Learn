// components/AssignmentsClient.tsx
"use client";

import { useSearchParams } from "next/navigation";
import PendingAssignmentsPage from "./PendingAssignmentsPage";

const AssignmentsClient = () => {
  const searchParams = useSearchParams();
  return <PendingAssignmentsPage searchParams={searchParams} />;
};

export default AssignmentsClient;
