import { Metadata } from "next";
import { ThriftSaleClient } from "./ThriftSaleClient";

export const metadata: Metadata = {
  title: "Thrift Sale | DRS Storefront",
  description: "Browse designer garments converted to thrift sale at 50% MRP after max rentals",
};

export default function ThriftSalePage() {
  return <ThriftSaleClient />;
}