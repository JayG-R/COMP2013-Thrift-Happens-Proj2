import type { JwtPayload } from "jwt-decode";
import type { ChangeEvent } from "react";

export interface AuthFormData {
  username: string;
  password: string;
}

export type AuthMode = "login" | "register";

export interface AuthResponse {
  message: string;
  token?: string;
}

export interface useAuthFormReturn {
  formData: AuthFormData;
  postResponse: string;
  loading: boolean;
  handleOnChange: (e: ChangeEvent<HTMLInputElement>) => void;
  handleOnSubmit: (e: ChangeEvent<HTMLFormElement>) => void;
}

export interface FormComponentProps extends useAuthFormReturn {
  currentPage: string;
  nextPage: AuthMode;
}

export type UserRole = "admin" | "customer";

export interface AuthToken extends JwtPayload {
  id: string;
  username: string;
  role: UserRole;
}
