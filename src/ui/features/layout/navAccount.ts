export type NavAccount = Readonly<{
  name: string;
  photo?: string;
  signOutAction: () => Promise<void>;
}>;
