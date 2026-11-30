import { NettverketOktSide } from "./NettverketOktSide";

export const metadata = { title: "Nettverket – økt" };

export default async function Side({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <NettverketOktSide id={id} />;
}
