import RegisterForm from "./RegisterForm";

const RegisterPage: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground">
      {/* Nội dung chính */}
      <div className="w-full max-w-2xl text-center">
        {/* Tiêu đề */}
        <h2 className="text-2xl mb-4">ĐĂNG KÝ</h2>

        {/* Form đăng ký */}
        <RegisterForm />
      </div>
    </div>
  );
};

export default RegisterPage;
