import type { Metadata } from "next";
import { AccountView } from "@/components/account/account-view";

export const metadata: Metadata = {
  title: "Личный кабинет",
  description:
    "Диагностика, результаты и записи на сессии в одном месте.",
  robots: { index: false, follow: false },
};

export default function AccountPage() {
  return <AccountView />;
}
