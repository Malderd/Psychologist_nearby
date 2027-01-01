import type { Metadata } from "next";
import { AuthLayout } from "@/components/auth/auth-layout";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Вход",
  description: "Вход в личный кабинет: диагностика, результаты и записи на сессии.",
};

export default function LoginPage() {
  return (
    <AuthLayout
      title="С возвращением"
      lead="Войдите, чтобы посмотреть результаты диагностики и записи на сессии."
    >
      <LoginForm />
    </AuthLayout>
  );
}
