import Client from "@/views/trade-costs-client";

export default async function Page({ params }: { params: Promise<Record<string, string>> }) {
  return <Client params={await params} />;
}
