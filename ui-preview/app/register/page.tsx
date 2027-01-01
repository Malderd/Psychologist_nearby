import type { Metadata } from "next";
import { AuthLayout } from "@/components/auth/auth-layout";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Регистрация",
  description: "Создайте аккаунт, чтобы пройти диагностику и записаться на сессию.",
};

export default function RegisterPage() {
  return (
    <AuthLayout
      title="Создать аккаунт"
      lead="Аккаунт нужен, чтобы пройти диагностику и сохранить её результаты в личном кабинете."
    >
      <RegisterForm />
    </AuthLayout>
  );
}
