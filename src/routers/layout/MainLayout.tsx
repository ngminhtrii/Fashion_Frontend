import { Outlet } from "react-router-dom";
import MainNavbar from "../../components/navbar/MainNavbar";
import AiChatWidget from "../../components/ai/AiChatWidget";

const MainLayout = () => {
  return (
    <div className="bg-gray-100">
      <MainNavbar />
      <Outlet />
      <AiChatWidget />
    </div>
  );
};

export default MainLayout;
