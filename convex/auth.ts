import { convexAuth } from "@convex-dev/auth/server";
import { Password } from "@convex-dev/auth/providers/Password";
import Google from "@auth/core/providers/google";

export const { auth, signIn, signOut, store } = convexAuth({
  providers: [
    Password({
      validatePasswordRequirements(password) {
        if (password.length < 8) throw new Error("At least 8 characters");
        if (!/[A-Z]/.test(password)) throw new Error("Include an uppercase letter");
        if (!/[a-z]/.test(password)) throw new Error("Include a lowercase letter");
        if (!/[^A-Za-z0-9]/.test(password)) throw new Error("Include a symbol");
      },
    }),
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
  ],
});
