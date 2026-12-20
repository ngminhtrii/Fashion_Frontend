import React from "react";
import Sidebar from "./components/Sidebar";
import UserForm from "./components/UserForm";

const UserInformation: React.FC = () => {
  return (
    <div className="flex min-h-screen flex-col bg-gray-100">
      <div className="flex flex-1">
        <Sidebar />
        <div className="min-w-0 flex-1 p-6 sm:p-8 lg:p-10">
          <div className="w-full">
            <header className="mb-6">
              <h1 className="text-3xl font-bold text-gray-900">
                Thông tin tài khoản
              </h1>
            </header>
            <UserForm />
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserInformation;
