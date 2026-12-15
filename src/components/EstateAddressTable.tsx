"use client";

import { useState } from "react";

type Row = {
  phase: string;
  building: string;
  street: string;
  numbers: string;
  address: string;
  net: string | null;
};

type Labels = Record<"phase" | "building" | "address" | "net" | "search" | "sample" | "unmatched" | "unverified", string>;

function normalize(value: string) {
  return value.normalize("NFKC").toUpperCase().replace(/[–—]/g, "-").replace(/\s+/g, "");
}

function matches(row: Row, query: string) {
  const terms = [row.phase, row.building, row.street, row.address];
  const block = query.match(/^第?([A-Z0-9]+)座$/);
  if (block) {
    return new RegExp(`(?:^|[^0-9A-Z])${block[1]}座`).test(normalize(row.building));
  }
  const houseNumber = query.match(/^(.*?)(\d+[A-Z]?)(?:號|号)?$/);
  if (houseNumber) {
    const [, street, number] = houseNumber;
    const verifiedNumbers = normalize(row.numbers).split(/[、-]/).filter(Boolean);
    if (!street || normalize(row.street).includes(street)) {
      return verifiedNumbers.includes(number) ||
        (!street && [row.phase, row.building].some(value => new RegExp(`(?<![0-9])${number}(?![0-9A-Z])`).test(normalize(value))));
    }
  }
  return terms.some(value => normalize(value).includes(query));
}

export default function EstateAddressTable({ rows, labels }: { rows: Row[]; labels: Labels }) {
  const [input, setInput] = useState("");
  const query = normalize(input);
  const results = query ? rows.filter(row => matches(row, query)) : rows;

  return (
    <>
      <div className="mt-4">
        <label className="block text-sm font-semibold" htmlFor="estate-address-filter">{labels.search}</label>
        <input id="estate-address-filter" value={input} onChange={event => setInput(event.target.value)}
          type="search" placeholder={labels.sample}
          className="mt-1 w-full max-w-md rounded-lg border border-[var(--p-gray-300)] bg-[var(--p-card)] px-3 py-2.5 text-base" />
      </div>
      {results.length === 0 ? (
        <p className="mt-4 text-sm" role="status">{labels.unmatched}</p>
      ) : (
        <div className="mt-4 rounded-xl border border-[var(--p-gray-300)]">
          <table aria-labelledby="address-heading" className="w-full table-fixed border-collapse text-left text-sm">
            <thead className="bg-[var(--p-card)]">
              <tr>
                {[labels.phase, labels.building, labels.address, labels.net].map((label, index) => (
                  <th key={label} scope="col" className={`px-2 py-3 sm:px-4 ${index === 3 ? "w-14 sm:w-24" : ""}`}>{label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {results.map(({ phase, building, address, net }) => (
                <tr key={JSON.stringify([phase, building, address, net])} className="border-t border-[var(--p-gray-300)] align-top">
                  <td className="break-words px-2 py-2.5 sm:px-4">{phase}</td>
                  <td className="break-words px-2 py-2.5 sm:px-4">{building}</td>
                  <td className="break-words px-2 py-2.5 sm:px-4">{address}</td>
                  <td className="px-2 py-2.5 font-semibold sm:px-4">{net ?? labels.unverified}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
