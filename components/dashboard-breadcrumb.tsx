"use client";

import { Home } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment } from "react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { buildBreadcrumbTrail } from "@/lib/routes";

interface DashboardBreadcrumbProps {
  /** 動的ページのラベルを上書き（例: 請求書#123） */
  currentPageLabel?: string;
}

export function DashboardBreadcrumb({
  currentPageLabel,
}: DashboardBreadcrumbProps) {
  const pathname = usePathname();
  const trail = buildBreadcrumbTrail(pathname);

  // ダッシュボードルートではパンくずを表示しない
  if (trail.length <= 1) {
    return null;
  }

  return (
    <Breadcrumb className="mb-4">
      <BreadcrumbList>
        {trail.map((route, index) => {
          const isLast = index === trail.length - 1;
          const label =
            isLast && currentPageLabel ? currentPageLabel : route.label;

          return (
            <Fragment key={route.path}>
              {index > 0 && <BreadcrumbSeparator />}
              <BreadcrumbItem>
                {isLast ? (
                  <BreadcrumbPage>{label}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink asChild>
                    <Link href={route.path}>
                      {index === 0 ? (
                        <span className="flex items-center gap-1">
                          <Home className="h-3.5 w-3.5" />
                          <span className="hidden sm:inline">{label}</span>
                        </span>
                      ) : (
                        label
                      )}
                    </Link>
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
            </Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
