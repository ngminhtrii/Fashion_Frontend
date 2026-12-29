import { Outlet } from "react-router-dom";
import MainNavbar from "../../components/Navbar/MainNavbar";
import MainFooter from "../../components/Footer/MainFooter";
import AiChatWidget from "../../components/ai/AiChatWidget";
import { AiPageContextProvider } from "../../contexts/AiPageContext";

const MainLayout = () => {
  return (
    <AiPageContextProvider>
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        <MainNavbar />
        <main className="flex-1">
          <Outlet />
        </main>
        <MainFooter />
        <AiChatWidget />
      </div>
    </AiPageContextProvider>
  );
};

export default MainLayout;
