import { Outlet } from "react-router-dom";
import ShipperSidebar from "../../components/Sidebar/ShipperSidebar";
import ShipperNavbar from "../../components/Navbar/ShipperNavbar";

const ShipperLayout = () => {
  return (
    <div className="flex min-h-screen min-w-0 flex-row bg-background text-foreground">
      <div className="shrink-0">
        <ShipperSidebar />
      </div>
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <ShipperNavbar />
        <div className="min-w-0 flex-1 p-4">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default ShipperLayout;
