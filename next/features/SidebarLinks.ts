"use client";

import { useSession } from "next-auth/react";
import {
  Home,
  Users,
  Settings,
  MessageSquare,
  BookOpen,
  PlusSquare,
  DollarSign,
  GraduationCap,
  ClipboardList,
  ChartNoAxesCombined,
  BookOpenCheck,
  UserPlus,
  Search,
  BookLock,
  UserIcon,
  Shield,
  ArrowLeft,
  PenTool,
  Bell,
} from "lucide-react";
import { usePathname } from "next/navigation";

// Define the type for the translation function
type TranslationFunction = (
  key: string,
  params?: Record<string, string>
) => string;

const getLinks = ({
  role,
  username,
  pathname,
  t, // Add translation function as parameter
}: {
  role?: string;
  username?: string;
  pathname?: string;
  t: TranslationFunction; // Use the defined type
}) => {
  interface ILink {
    name: string;
    icon: any;
    path: string;
    relPath?: string;
    hasPopup?: boolean;
    subLinks?: {
      name: string;
      path: string;
    }[];
  }
  const segments = pathname ? pathname.split("/").filter(Boolean) : [];

  const commonLinks: ILink[] = [
    { name: t("Sidebar.dashboard"), icon: Home, path: "/iLearn" },
    { name: t("Sidebar.explore"), icon: Search, path: "/iLearn/search" },
  ];

  const studentLinks: ILink[] = [
    { name: t("Sidebar.myCourses"), icon: BookOpen, path: "/iLearn/courses" },
    { name: t("Sidebar.enroll"), icon: GraduationCap, path: "/iLearn/enroll" },
    { name: t("Sidebar.rankings"), icon: Users, path: "/iLearn/rankings" },
    {
      name: t("Sidebar.assignments"),
      icon: ClipboardList,
      path: "/iLearn/assignments",
    },
    {
      name: t("Sidebar.discussions"),
      icon: MessageSquare,
      path: "/iLearn/discussions",
    },
  ];

  const instructorLinks: ILink[] = [
    {
      name: t("Sidebar.myCourses"),
      icon: BookOpen,
      path: "/iLearn/instructor/courses",
    },
    {
      name: t("Sidebar.createContent"),
      icon: PlusSquare,
      path: "/iLearn/create",
    },
    {
      name: t("Sidebar.assignments"),
      icon: BookOpenCheck,
      path: "/iLearn/instructor/assignments",
    },
    {
      name: t("Sidebar.grading"),
      icon: ClipboardList,
      path: "/iLearn/instructor/grading",
    },
    {
      name: t("Sidebar.rankings"),
      icon: Users,
      path: "/iLearn/instructor/rankings",
    },
    {
      name: t("Sidebar.discussions"),
      icon: MessageSquare,
      path: "/iLearn/instructor/discussions",
    },
  ];

  const adminLinks: ILink[] = [
    {
      name: t("Sidebar.myCourses"),
      icon: BookOpen,
      path: "/iLearn/admin/courses",
    },
    {
      name: t("Sidebar.createContent"),
      icon: PlusSquare,
      path: "/iLearn/create",
    },
    {
      name: t("Sidebar.userManagement"),
      icon: Users,
      path: "/iLearn/admin/management/users",
    },
    {
      name: t("Sidebar.courseManagement"),
      icon: BookLock,
      path: "/iLearn/admin/management/courses",
    },
    {
      name: t("Sidebar.analytics"),
      icon: ChartNoAxesCombined,
      path: "/iLearn/admin/analytics",
    },
    {
      name: t("Sidebar.rankings"),
      icon: Users,
      path: "/iLearn/admin/rankings",
    },
    {
      name: t("Sidebar.subscriptions"),
      icon: DollarSign,
      path: "/iLearn/admin/subscriptions",
    },
    {
      name: t("Sidebar.requests"),
      icon: UserPlus,
      path: "/iLearn/admin/requests",
    },
  ];

  const premiumLinks: ILink[] = [
    {
      name: t("Sidebar.chatbot"),
      icon: MessageSquare,
      path: "/iLearn/chatbot",
    },
  ];

  const backLink: ILink = {
    name: t("Sidebar.back"),
    icon: ArrowLeft,
    path: `/iLearn`,
  };

  const utilityLinks: ILink[] = [
    {
      name: t("Sidebar.profile"),
      icon: UserIcon,
      path: `/iLearn/profile/${username}`,
      relPath: `/iLearn/profile`,
      hasPopup: true,
      subLinks: pathname?.startsWith("/iLearn/profile")
        ? segments[2] === username
          ? []
          : [
              {
                name: t("Sidebar.myProfile"),
                path: `/iLearn/profile/${username}`,
              },
              {
                name: segments[2], // This will be the dynamic segment (not translated)
                path: pathname,
              },
            ]
        : [],
    },
    {
      name: t("Sidebar.notifications"),
      icon: Bell,
      path: `/iLearn/notifications`,
      hasPopup: true,
    },
    {
      name: t("Sidebar.security"),
      icon: Shield,
      path: "/iLearn/security",
      hasPopup: true,
    },
    {
      name: t("Sidebar.terms"),
      icon: PenTool,
      path: "/iLearn/terms&conditions",
      hasPopup: true,
    },
    {
      name: t("Sidebar.settings"),
      icon: Settings,
      path: "/iLearn/setting",
      hasPopup: true,
      subLinks: pathname?.startsWith("/iLearn/setting")
        ? [
            {
              name: t("Sidebar.profile"),
              path: "/iLearn/setting/profile",
            },
            {
              name: t("Sidebar.account"),
              path: "/iLearn/setting/account",
            },
            {
              name: t("Sidebar.appearance"),
              path: "/iLearn/setting/appearance&accessibility",
            },
            {
              name: t("Sidebar.preferences"),
              path: "/iLearn/setting/preferences",
            },
          ]
        : [],
    },
  ];

  if (role === "admin") return [...commonLinks, ...adminLinks, ...utilityLinks];
  if (role === "instructor")
    return [...commonLinks, ...instructorLinks, ...utilityLinks];
  if (role === "student")
    return [...commonLinks, ...studentLinks, ...utilityLinks];
  return commonLinks;
};

export default getLinks;
