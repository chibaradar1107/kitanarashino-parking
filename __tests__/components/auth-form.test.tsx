import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { AuthForm } from "@/components/auth/auth-form";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    refresh: vi.fn(),
  }),
}));

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    auth: {
      signUp: vi.fn(),
      signInWithPassword: vi.fn(),
    },
  }),
}));

describe("AuthForm", () => {
  it("ログインモードで表示される", () => {
    render(<AuthForm mode="login" />);
    expect(screen.getByText("ログイン")).toBeInTheDocument();
    expect(screen.getByLabelText("メールアドレス")).toBeInTheDocument();
    expect(screen.getByLabelText("パスワード")).toBeInTheDocument();
  });

  it("会員登録モードでは名前フィールドも表示される", () => {
    render(<AuthForm mode="signup" />);
    expect(screen.getByText("会員登録")).toBeInTheDocument();
    expect(screen.getByLabelText("お名前")).toBeInTheDocument();
  });
});
