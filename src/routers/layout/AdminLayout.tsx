import { Outlet } from "react-router-dom";
import AdminSidebar from "../../components/Sidebar/AdminSidebar";
import AdminNavbar from "../../components/Navbar/AdminNavbar";
import { ConfirmProvider } from "../../components/Admin/ConfirmDialog";

const AdminLayout = () => {
  return (
    <ConfirmProvider>
      <div className="flex min-h-screen min-w-0 flex-row bg-background text-foreground">
        <div className="shrink-0">
          <AdminSidebar />
        </div>
        <div className="flex min-h-screen min-w-0 flex-1 flex-col">
          <AdminNavbar />
          <div className="min-w-0 flex-1 p-4">
            <Outlet />
          </div>
        </div>
      </div>
    </ConfirmProvider>
  );
};

export default AdminLayout;
