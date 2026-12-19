import React from "react";
import { Link } from "react-router-dom";
import { fashionLinkedPagesMockData } from "../../../mocks/fashionLinkedPagesMockData";

interface LinkedInfoPageProps {
  pageKey: keyof typeof fashionLinkedPagesMockData;
}

const policyLinks = [
  { to: "/privacy-policy", label: "Bảo mật" },
  { to: "/shipping", label: "Giao hàng" },
  { to: "/returns", label: "Đổi hàng" },
  { to: "/refund-policy", label: "Hoàn tiền" },
  { to: "/payment-policy", label: "Thanh toán" },
];

const LinkedInfoPage: React.FC<LinkedInfoPageProps> = ({ pageKey }) => {
  const pageData = fashionLinkedPagesMockData[pageKey];

  return (
    <div className="bg-background py-10 text-foreground">
      <div className="container mx-auto max-w-4xl px-4">
        <div className="rounded-xl border border-border bg-card p-6 text-card-foreground shadow-sm md:p-8">
          <h1 className="text-3xl font-bold">{pageData.title}</h1>
          <p className="mt-2 text-muted-foreground">{pageData.subtitle}</p>

          <div className="mt-6 flex flex-wrap gap-2">
            {policyLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="rounded-full border border-border px-3 py-1 text-sm text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {pageData.relatedLinks?.length ? (
            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm">
              {pageData.relatedLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="text-foreground underline underline-offset-2"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          ) : null}

          <div className="mt-8 space-y-6">
            {pageData.sections.map((section) => (
              <section key={section.title}>
                <h2 className="mb-2 text-xl font-semibold">{section.title}</h2>
                {section.paragraphs?.map((paragraph) => (
                  <p
                    key={paragraph}
                    className="mb-2 leading-relaxed text-muted-foreground"
                  >
                    {paragraph}
                  </p>
                ))}
                {section.content ? (
                  <p className="leading-relaxed text-muted-foreground">
                    {section.content}
                  </p>
                ) : null}
                {section.items ? (
                  <ul className="mt-2 list-disc space-y-1 pl-5 leading-relaxed text-muted-foreground">
                    {section.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
          </div>

          <div className="mt-8 flex items-center justify-between border-t border-border pt-6">
            <span className="text-sm text-muted-foreground">
              Cập nhật lần cuối: {pageData.lastUpdated}
            </span>
            <Link
              to="/"
              className="inline-flex items-center rounded-md bg-foreground px-4 py-2 text-background transition-opacity hover:opacity-90"
            >
              Quay lại trang chủ
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LinkedInfoPage;
