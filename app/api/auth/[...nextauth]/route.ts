import NextAuth from "next-auth";
import { authOptions } from "@/lib/authOptions";

// @ts-ignore - next-auth v4 is not fully typed for Next.js 15 App Router (moduleResolution: bundler)
const nextAuth = NextAuth(authOptions);

export { nextAuth as GET, nextAuth as POST };
