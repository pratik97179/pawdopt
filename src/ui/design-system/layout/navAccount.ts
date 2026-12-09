export type NavAccount = Readonly<{
  name: string;
  role: "adopter" | "shelter_staff" | "admin" | null;
  signOutAction: () => Promise<void>;
}>;
