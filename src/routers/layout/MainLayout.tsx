import { Outlet } from "react-router-dom";
import MainNavbar from "../../components/navbar/MainNavbar";
import MainFooter from "../../components/Footer/MainFooter";
import AiChatWidget from "../../components/ai/AiChatWidget";

const MainLayout = () => {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <MainNavbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <MainFooter />
      <AiChatWidget />
    </div>
  );
};

export default MainLayout;
