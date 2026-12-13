import AuthFormComponent from "./AuthFormComponent";
import useAuthForm from "../hooks/useAuthForm";

export default function LoginPage() {
  const auth = useAuthForm("login");
  return (
    <div>
      <AuthFormComponent {...auth} currentPage="login" nextPage="register" />
    </div>
  );
}
