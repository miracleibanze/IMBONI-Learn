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
} from "lucide-react";
import { usePathname } from "next/navigation";

const getLinks = ({ role, username }: { role?: string; username?: string }) => {
  interface ILink {
    name: string;
    icon: any;
    path: string;
    subLinks?: {
      name: string;
      path: string;
    }[];
  }
  const pathname = usePathname();
  const commonLinks: ILink[] = [
    { name: "Dashboard", icon: Home, path: "/iLearn" },
    { name: "Explore", icon: Search, path: "/iLearn/search" },
  ];

  const studentLinks: ILink[] = [
    { name: "My Courses", icon: BookOpen, path: "/iLearn/my-courses" },
    { name: "Enroll", icon: GraduationCap, path: "/iLearn/enroll" },
    { name: "Rankings", icon: Users, path: "/iLearn/rankings" },
    {
      name: "Assignments",
      icon: ClipboardList,
      path: "/iLearn/assignments",
    },
    {
      name: "Discussions",
      icon: MessageSquare,
      path: "/iLearn/discussions",
    },
  ];

  const instructorLinks: ILink[] = [
    {
      name: "My Courses",
      icon: BookOpen,
      path: "/iLearn/instructor/courses",
    },
    {
      name: "Create Content",
      icon: PlusSquare,
      path: "/iLearn/create",
    },
    {
      name: "Assignments",
      icon: BookOpenCheck,
      path: "/iLearn/instructor/assignments",
    },
    {
      name: "Grading",
      icon: ClipboardList,
      path: "/iLearn/instructor/grading",
    },
    {
      name: "Discussions",
      icon: MessageSquare,
      path: "/iLearn/instructor/discussions",
    },
  ];

  const adminLinks: ILink[] = [
    {
      name: "My Courses",
      icon: BookOpen,
      path: "/iLearn/admin/courses",
    },
    {
      name: "Create Content",
      icon: PlusSquare,
      path: "/iLearn/create",
    },
    {
      name: "User Management",
      icon: Users,
      path: "/iLearn/admin/management/users",
    },
    {
      name: "Course Management",
      icon: BookLock,
      path: "/iLearn/admin/management/courses",
    },
    {
      name: "Analytics",
      icon: ChartNoAxesCombined,
      path: "/iLearn/admin/analytics",
    },
    {
      name: "Subscriptions",
      icon: DollarSign,
      path: "/iLearn/admin/subscriptions",
    },
    {
      name: "Requests",
      icon: UserPlus,
      path: "/iLearn/admin/requests",
    },
  ];

  const premiumLinks: ILink[] = [
    { name: "Chatbot", icon: MessageSquare, path: "/iLearn/chatbot" },
  ];

  const backLink: ILink = {
    name: "Back",
    icon: ArrowLeft,
    path: `/iLearn`,
  };
  const menuLinks: ILink[] = [
    {
      name: "View Profile",
      icon: UserIcon,
      path: `/iLearn/profile/${username}`,
    },
    {
      name: "Security & Privacy",
      icon: Shield,
      path: "/iLearn/security",
    },
    {
      name: "Terms & Conditions",
      icon: PenTool,
      path: "/iLearn/terms&conditions",
    },
    {
      name: "General Setting",
      icon: Settings,
      path: "/iLearn/setting",
      subLinks: [
        {
          name: "Profile",
          path: "/iLearn/setting/profile",
        },
        {
          name: "Account setting",
          path: "/iLearn/setting/account",
        },
        {
          name: "Appearance & Accessibility",
          path: "/iLearn/setting/appearance&accessibility",
        },
        {
          name: "Preferences",
          path: "/iLearn/setting/preferences",
        },
      ],
    },
  ];

  if (
    menuLinks.some(
      (item) =>
        pathname.startsWith(item.path) ||
        pathname.startsWith("/iLearn/profile/")
    )
  )
    return [backLink, ...menuLinks];
  if (role === "admin") return [...commonLinks, ...adminLinks];
  if (role === "instructor") return [...commonLinks, ...instructorLinks];
  if (role === "student") return [...commonLinks, ...studentLinks];
  return commonLinks;
};

export default getLinks;
