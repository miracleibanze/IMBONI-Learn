import NextAuth from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      _id: string;
      id: string;
      name: string;
      username: string;
      about: string;
      subscriptionPlan: string;
      email: string;
      role: string;
      picture?: string;
      fees: number;
      lastActive: number;
      preferredTheme: string;
      preferredColorScheme: string;
      preferredSidebarBg: string;
      language: string;
    };
  }

  interface User {
    _id: string;
    id: string;
    name: string;
    username: string;
    about: string;
    subscriptionPlan: string;
    email: string;
    role: string;
    picture?: string;
    fees: number;
    lastActive: number;
    preferredTheme: string;
    preferredColorScheme: string;
    preferredSidebarBg: string;
    language: string;
  }

  interface JWT {
    _id: string;
    id: string;
    role: string;
    name: string;
    username: string;
    about: string;
    subscriptionPlan: string;
    email: string;
    fees: number;
    picture?: string;
    lastActive: number;
    preferredTheme: string;
    preferredColorScheme: string;
    preferredSidebarBg: string;
    language: string;
  }
}
