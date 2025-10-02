"use client";

import Container from "@/components/designs/Container";
import PageUnavailable from "@/components/PageUnavailable";
import { FC } from "react";

export default function Page() {
  return (
    <Container>
      <PageUnavailable name="Announcements" />
    </Container>
  );
}
