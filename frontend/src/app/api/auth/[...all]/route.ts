import { auth } from "@/lib/auth-server";
import { toNextJsHandler } from "better-auth/next-js";

// Better Auth catch-all: handles sign-in, OAuth callbacks, sign-out, session, etc.
export const { GET, POST } = toNextJsHandler(auth);
