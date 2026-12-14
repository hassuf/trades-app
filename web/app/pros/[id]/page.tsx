import Client from "@/views/pro-profile-client";

export default async function Page({ params }: { params: Promise<Record<string, string>> }) {
  return <Client params={await params} />;
}
