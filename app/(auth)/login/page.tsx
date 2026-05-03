import { redirect } from "next/navigation";

export default function LoginPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  // Pass along the "next" param if present so the modal can pick it up
  const next = searchParams?.next;
  if (next && typeof next === "string") {
    redirect(`/?auth=true&next=${encodeURIComponent(next)}`);
  } else {
    redirect("/?auth=true");
  }
}