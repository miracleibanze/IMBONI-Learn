import NextAuth, { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import User from "@/lib/models/User";

// NextAuth Options
export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "email", type: "text" },
        password: { label: "password", type: "password" },
      },
      async authorize(credentials) {
        try {
          if (!credentials?.email || !credentials?.password) {
            throw new Error("Email & password required");
          }
          await connectDB();
          const user: any = await User.findOne({
            email: credentials.email.trim().toLowerCase(),
          })
            .select("+password")
            .lean()
            .exec();

          if (!user) {
            throw new Error("User not found");
          }

          const isValid = await bcrypt.compare(
            credentials.password,
            user.password
          );

          if (!isValid) {
            throw new Error("Wrong password");
          }

          return {
            _id: user._id.toString(),
            id: user._id.toString(),
            name: user.name,
            username: user.username,
            about: user.about,
            email: user.email,
            role: user.role,
            picture: user.picture,
            subscriptionPlan: user.subscriptionPlan,
            fees: user.fees,
            lastActive: user.lastActive,
            preferredTheme: user.preferredTheme,
            preferredColorScheme: user.preferredColorScheme,
            preferredSidebarBg: user.preferredSidebarBg,
            language: user.language,
          };
        } catch (err) {
          console.error("Authorize error:", err);
          return null;
        }
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token._id = user._id;
        token.role = user.role;
        token.name = user.name;
        token.username = user.username;
        token.about = user.about;
        token.email = user.email;
        token.picture = user.picture;
        token.subscriptionPlan = user.subscriptionPlan;
        token.fees = user.fees;
        token.lastActive = user.lastActive;
        token.preferredTheme = user.preferredTheme;
        token.preferredColorScheme = user.preferredColorScheme;
        token.preferredSidebarBg = user.preferredSidebarBg;
        token.language = user.language;
      }
      if (trigger === "update" && session) {
        const preferenceFields = [
          "preferredTheme",
          "preferredColorScheme",
          "preferredSidebarBg",
          "language",
        ] as const;
        for (const field of preferenceFields) {
          if (typeof session[field] === "string") {
            token[field] = session[field];
          }
        }
      }
      return token;
    },

    async session({ session, token }) {
      // console.log("🔄 Updating session...", token);
      return {
        ...session,
        user: {
          ...session.user,
          _id: token._id,
          role: token.role,
          name: token.name,
          username: token.username,
          about: token.about,
          email: token.email,
          picture: token.picture,
          subscriptionPlan: token.subscriptionPlan,
          fees: token.fees,
          lastActive: token.lastActive,
          preferredTheme: token.preferredTheme,
          preferredColorScheme: token.preferredColorScheme,
          preferredSidebarBg: token.preferredSidebarBg,
          language: token.language,
        },
      };
    },
  },

  pages: {
    signIn: "/login",
    error: "/error",
  },

  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 24 * 365,
    updateAge: 60 * 60 * 24,
  },

  secret: process.env.NEXTAUTH_SECRET,
};
