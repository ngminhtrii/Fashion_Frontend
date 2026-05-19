import React from "react";
import Sidebar from "./components/Sidebar";
import UserForm from "./components/UserForm";

const UserInformation: React.FC = () => {
  return (
    <div className="flex min-h-screen flex-col bg-gray-100">
      <div className="flex flex-1">
        <Sidebar />
        <div className="flex-1 p-6 sm:p-8">
          <div className="mx-auto max-w-4xl">
            <header className="mb-6">
              <h1 className="flex items-center gap-2 text-2xl font-bold text-gray-900 sm:text-3xl">
                Thông tin tài khoản
              </h1>
              {/* <p className="mt-1 text-sm text-gray-600 sm:text-base">
                Quản lý ảnh đại diện, tên hiển thị và địa chỉ giao hàng của bạn.
              </p> */}
            </header>
            <UserForm />
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserInformation;
