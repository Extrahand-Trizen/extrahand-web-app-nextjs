import { redirect } from "next/navigation";

export default function ContactPage() {
  redirect(process.env.NEXT_PUBLIC_SUPPORT_URL!);
}

