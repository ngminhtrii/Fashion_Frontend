
import { Outlet } from 'react-router-dom'
import AdminSidebar from '../../components/Sidebar/AdminSidebar'
import AdminNavbar from '../../components/Navbar/AdminNavbar'

const AdminLayout = () => {
    return (
        <>
            <div className='flex min-h-screen min-w-0 flex-row bg-gray-100'>
                <div className='shrink-0'>
                    <AdminSidebar />
                </div>
                <div className='flex min-h-screen min-w-0 flex-1 flex-col'>
                    <AdminNavbar />
                    <div className='min-w-0 flex-1 p-4'>
                        <Outlet />
                    </div>
                </div>
            </div>
        </>
    )
}

export default AdminLayout