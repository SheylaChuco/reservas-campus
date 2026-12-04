import { AppShell } from "@/components/layout/AppShell";

// Layout de todas las pantallas con sesión (el grupo (app) no cambia la URL).
export default function AppLayout({ children }) {
  return <AppShell>{children}</AppShell>;
}
