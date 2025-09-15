"use client";

import CoursesPage from "@app/iLearn/enroll/page";
import PeoplePage from "@components/PeoplePage";
import { notFound, useParams } from "next/navigation";

const page = () => {
  const { type }: { type: string } = useParams();
  if (type === "courses") {
    return <CoursesPage />;
  } else if (type === "people") {
    return <PeoplePage />;
  } else {
    notFound();
  }
};

export default page;
