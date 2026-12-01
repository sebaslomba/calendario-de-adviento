import Editor from "@/components/Editor";
import { useBlob } from "@/lib/storage";

export const dynamic = "force-dynamic";
export const metadata = { title: "Editar calendario 💝", robots: { index: false } };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <Editor id={id} blob={useBlob} />;
}
