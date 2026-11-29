import type { ReactNode } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function AuthCard({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <Card className="border-border gap-5 rounded-2xl py-6 shadow-[0_1px_2px_rgba(23,32,51,0.06)]">
      <CardHeader className="space-y-1.5 px-6">
        <CardTitle className="text-2xl font-semibold tracking-tight">
          {title}
        </CardTitle>
        <CardDescription className="text-sm leading-relaxed">
          {description}
        </CardDescription>
      </CardHeader>
      <CardContent className="px-6">{children}</CardContent>
      {footer ? (
        <div className="border-border text-text-secondary border-t px-6 pt-4 text-xs">
          {footer}
        </div>
      ) : null}
    </Card>
  );
}
