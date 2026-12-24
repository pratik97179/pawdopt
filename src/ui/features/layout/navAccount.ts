export type NavAccount = Readonly<{
  name: string;
  signOutAction: () => Promise<void>;
}>;
