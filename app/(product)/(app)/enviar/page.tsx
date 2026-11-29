import { redirect } from "next/navigation";

/** Rota antiga: o envio de arquivo agora fica na tela "Nova consulta". */
export default function Page() {
  redirect("/nova");
}
