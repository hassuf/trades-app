"use client";

import DemoRender from "@/components/demo-render";
import View from "./trade-costs-view";

export default function Client(props: { params?: Record<string, string>; searchParams?: Record<string, string> }) {
  return <DemoRender render={View} {...props} />;
}
