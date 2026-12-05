import { GestionUsuarios } from "@/components/admin/GestionUsuarios";

export const metadata = {
  title: "Usuarios",
  description: "Administra las cuentas, roles y estados de los usuarios.",
};

export default function UsuariosPage() {
  return <GestionUsuarios />;
}
