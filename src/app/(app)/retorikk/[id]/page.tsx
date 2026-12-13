import { RetorikkOktSide } from "./RetorikkOktSide";

export const metadata = { title: "Retorikkduellen – økt" };

export default async function Side({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <RetorikkOktSide id={id} />;
}
