import React from "react";

const sizes = [
  ["S", "82 - 86", "62 - 66", "86 - 90", "155 - 162 cm", "42 - 48 kg"],
  ["M", "86 - 90", "66 - 70", "90 - 94", "160 - 167 cm", "48 - 54 kg"],
  ["L", "90 - 95", "70 - 76", "94 - 100", "165 - 172 cm", "54 - 62 kg"],
  ["XL", "95 - 100", "76 - 82", "100 - 106", "170 - 178 cm", "62 - 70 kg"],
];

const headers = [
  "Size",
  "Vòng ngực (cm)",
  "Vòng eo (cm)",
  "Vòng mông (cm)",
  "Chiều cao gợi ý",
  "Cân nặng gợi ý",
];

const SizeGuideTable: React.FC = () => (
  <div>
    <h3 className="mb-2 border-b pb-2 text-lg font-semibold">
      Bảng kích thước
    </h3>
    <div className="overflow-x-auto">
      <table className="w-full border-collapse border border-gray-300 text-sm">
        <thead>
          <tr className="bg-gray-100">
            {headers.map((header) => (
              <th
                key={header}
                className="border border-gray-300 px-2 py-2"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sizes.map((size) => (
            <tr key={size[0]}>
              {size.map((value) => (
                <td
                  key={value}
                  className="border border-gray-300 px-2 py-2 text-center"
                >
                  {value}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export default SizeGuideTable;
