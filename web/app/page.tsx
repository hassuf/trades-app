import Client from "@/views/home-client";

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  return <Client searchParams={await searchParams} />;
}
