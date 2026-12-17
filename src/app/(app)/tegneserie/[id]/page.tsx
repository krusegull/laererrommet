import { TegneserieOppdragSide } from "./TegneserieOppdragSide";

export const metadata = { title: "Tegneserie-oppdrag – Lærerrommet" };

export default async function Side({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <TegneserieOppdragSide id={id} />;
}
