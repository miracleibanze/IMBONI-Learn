"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: (Error & { digest?: string }) | { message: string };
  reset: () => void;
}) {
  useEffect(() => {
    // console.log("error : ", error);
  }, [error]);
  return (
    <div>
      <h2>Something went wrong!</h2>
      <p>{error.message}</p>
      <button onClick={reset}>Try again</button>
    </div>
  );
}
