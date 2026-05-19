import { Outlet } from "react-router-dom";
import MainNavbar from "../../components/navbar/MainNavbar";
import AiChatWidget from "../../components/ai/AiChatWidget";

const MainLayout = () => {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <MainNavbar />
      <Outlet />
      <AiChatWidget />
    </div>
  );
};

export default MainLayout;
