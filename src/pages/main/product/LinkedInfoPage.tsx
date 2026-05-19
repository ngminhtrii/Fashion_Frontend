import React from "react";
import { Link } from "react-router-dom";
import { fashionLinkedPagesMockData } from "../../../mocks/fashionLinkedPagesMockData";

interface LinkedInfoPageProps {
  pageKey: keyof typeof fashionLinkedPagesMockData;
}

const LinkedInfoPage: React.FC<LinkedInfoPageProps> = ({ pageKey }) => {
  const pageData = fashionLinkedPagesMockData[pageKey];

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="bg-white rounded-xl shadow-sm p-6 md:p-8">
          <h1 className="text-3xl font-bold text-gray-900">{pageData.title}</h1>
          <p className="text-gray-600 mt-2">{pageData.subtitle}</p>

          <div className="mt-8 space-y-6">
            {pageData.sections.map((section) => (
              <section key={section.title}>
                <h2 className="text-xl font-semibold text-gray-800 mb-2">
                  {section.title}
                </h2>
                <p className="text-gray-700 leading-relaxed">
                  {section.content}
                </p>
              </section>
            ))}
          </div>

          <div className="mt-8 pt-6 border-t border-gray-100 flex items-center justify-between">
            <span className="text-sm text-gray-500">
              Cap nhat lan cuoi: {pageData.lastUpdated}
            </span>
            <Link
              to="/"
              className="inline-flex items-center px-4 py-2 rounded-md bg-gray-800 text-white hover:bg-black transition-colors"
            >
              Quay lai trang chu
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LinkedInfoPage;
