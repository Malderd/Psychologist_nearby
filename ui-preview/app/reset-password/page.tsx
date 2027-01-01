import type { Metadata } from "next";
import { AuthLayout } from "@/components/auth/auth-layout";
import { ResetForm } from "@/components/auth/reset-form";

export const metadata: Metadata = {
  title: "Восстановление пароля",
  description: "Отправим код на почту, чтобы вы могли задать новый пароль.",
};

export default function ResetPasswordPage() {
  return (
    <AuthLayout
      title="Восстановление пароля"
      lead="Укажите email, с которым вы регистрировались, — пришлём код для смены пароля."
    >
      <ResetForm />
    </AuthLayout>
  );
}
