import { redirect } from "next/navigation";

// O DRAUM Private Access foi encerrado: links antigos do grupo levam para a loja.
export const dynamic = "force-dynamic";
export default function VipAccess() {
  redirect("/loja");
}
