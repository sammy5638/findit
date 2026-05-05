import { redirect } from "next/navigation";

// Root → redirect to demo store (or admin)
export default function RootPage() {
  redirect("/s/demo-supermarket?source=entrance");
}
