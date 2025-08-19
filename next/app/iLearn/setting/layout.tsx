"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { notFound, usePathname } from "next/navigation";
import Link from "next/link";
import { useSelector } from "react-redux";
import { RootState } from "@redux/store";
import Image from "next/image";
import { UserSquare2 } from "lucide-react";

const subPages = [
  { name: "Profile", path: "/iLearn/setting/profile" },
  { name: "Account setting", path: "/iLearn/setting/account" },
  {
    name: "Appearance & Accessibility",
    path: "/iLearn/setting/appearance&accessibility",
  },
  { name: "Preferences", path: "/iLearn/setting/preferences" },
];

export default function SettingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const user = useSelector((state: RootState) => state.user.user);

  // Block students
  // useEffect(() => {
  //   if (session?.user && session.user.role === "student") {
  //     notFound();
  //   }
  // }, [session?.user, pathname]);

  return (
    <main className="flex flex-col py-6 px-4 max-w-5xl mx-auto h-full">
      {/* Header */}
      <h4 className="text-2xl font-semibold text-primary">Settings</h4>
      <p className="text-sm text-muted-foreground mb-4">
        Manage your preferences and account details below.
      </p>

      {/* User Info */}
      <div className="flex items-center gap-4 border rounded-xl p-4 bg-white dark:bg-opacityPrimary shadow-sm mb-6">
        {user && user.picture ? (
          <Image
            src={user.picture}
            width={200}
            height={200}
            alt="profile"
            className="w-[5rem] h-[6rem] object-cover"
          />
        ) : (
          <UserSquare2 className="w-[5rem] h-[6rem] " />
        )}
        <div>
          <h2 className="text-lg font-semibold">
            {user?.name || session?.user?.name || "User"}
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {user?.email || session?.user?.email}
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="border-b flex gap-6 mb-6 overflow-x-auto">
        {subPages.map((page) => {
          const active = pathname === page.path;
          return (
            <Link
              key={page.path}
              href={page.path}
              className={`pb-2 text-sm font-medium transition-colors ${
                active
                  ? "border-b-2 border-primary text-primary"
                  : "text-muted-foreground hover:text-primary"
              }`}
            >
              {page.name}
            </Link>
          );
        })}
      </nav>

      {/* Content */}
      <div className="flex-1">{children}</div>
    </main>
  );
}
