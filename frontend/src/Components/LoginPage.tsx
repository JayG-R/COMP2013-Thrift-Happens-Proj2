import FormComponent from "./FormComponent";
import useAuthForm from "../hooks/useAuthForm";

export default function LoginPage() {
  const auth = useAuthForm("login");
  return (
    <div>
      <FormComponent {...auth} currentPage="login" nextPage="register" />
    </div>
  );
}
