import { NextResponse } from "next/server";
import { products } from "@freshcery/core";

export function GET() {
  return NextResponse.json(products);
}
