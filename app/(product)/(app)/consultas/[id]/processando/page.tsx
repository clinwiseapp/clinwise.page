import { ScreenPlaceholder } from "@/components/app/screen-placeholder";

export default function Page() {
  return <ScreenPlaceholder screen="16" title="Processando" description="Polling de GET /consultations/{id}/status a cada 2 s, com as 5 etapas." />;
}
