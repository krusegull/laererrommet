import { ForhandlingOktSide } from "./ForhandlingOktSide";

export const metadata = { title: "Forhandlingsbordet – økt" };

export default async function Side({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ForhandlingOktSide id={id} />;
}
