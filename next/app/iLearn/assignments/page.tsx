// app/iLearn/assignments/page.tsx

import dynamic from "next/dynamic";

const AssignmentsClient = dynamic(
  () => import("@components/dashboard/AssignmentClient"),
  {
    ssr: false,
  }
);

export default function AssignmentsPage() {
  return <AssignmentsClient />;
}
