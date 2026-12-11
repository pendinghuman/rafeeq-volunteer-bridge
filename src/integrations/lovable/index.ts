type OAuthProvider = "google" | "apple" | (string & {});

type SignInOptions = {
  redirect_uri?: string;
  extraParams?: Record<string, string>;
};

type SignInResult = {
  redirected?: boolean;
  error?: Error;
};

export const lovable = {
  auth: {
    signInWithOAuth: async (
      _provider: OAuthProvider,
      _opts?: SignInOptions,
    ): Promise<SignInResult> => {
      return {
        error: new Error("Google sign-in is disabled."),
      };
    },
  },
};