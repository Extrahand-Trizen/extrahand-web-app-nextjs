import { redirect } from "next/navigation";

export default function HelpCenterPage() {
  redirect(process.env.NEXT_PUBLIC_SUPPORT_URL!);
}
