import { ScreenPlaceholder } from "@/components/app/screen-placeholder";

export default function Page() {
  return <ScreenPlaceholder screen="14" title="Gravar consulta" description="Gravação no navegador (MediaRecorder), pausar, continuar, apagar e concluir. Envio igual ao upload: POST /consultations, PUT na URL SAS e finalize." />;
}
