export type RouteConfig = {
  path: string;
  label: string;
  parent?: string;
};

const DASHBOARD_ROUTES: Record<string, RouteConfig> = {
  "/dashboard": {
    path: "/dashboard",
    label: "ダッシュボード",
  },
  "/dashboard/apartments": {
    path: "/dashboard/apartments",
    label: "アパート管理",
    parent: "/dashboard",
  },
  "/dashboard/cleaning": {
    path: "/dashboard/cleaning",
    label: "清掃記録",
    parent: "/dashboard",
  },
  "/dashboard/invoice": {
    path: "/dashboard/invoice",
    label: "請求書管理",
    parent: "/dashboard",
  },
  "/dashboard/invoice/create": {
    path: "/dashboard/invoice/create",
    label: "新規作成",
    parent: "/dashboard/invoice",
  },
  "/dashboard/invoice/[id]": {
    path: "/dashboard/invoice/[id]",
    label: "請求書詳細",
    parent: "/dashboard/invoice",
  },
  "/dashboard/invoice/[id]/edit": {
    path: "/dashboard/invoice/[id]/edit",
    label: "編集",
    parent: "/dashboard/invoice/[id]",
  },
  "/dashboard/billingInfo": {
    path: "/dashboard/billingInfo",
    label: "請求元情報",
    parent: "/dashboard",
  },
};

/**
 * パス名からルート設定を取得する
 * 動的ルート（[id]）にも対応
 */
function matchRoute(pathname: string): RouteConfig | undefined {
  // 完全一致
  if (DASHBOARD_ROUTES[pathname]) {
    return DASHBOARD_ROUTES[pathname];
  }

  // /dashboard/invoice/123 形式
  const invoiceDetailMatch = pathname.match(/^\/dashboard\/invoice\/(\d+)$/);
  if (invoiceDetailMatch) {
    return { ...DASHBOARD_ROUTES["/dashboard/invoice/[id]"], path: pathname };
  }

  // /dashboard/invoice/123/edit 形式
  const invoiceEditMatch = pathname.match(
    /^\/dashboard\/invoice\/(\d+)\/edit$/,
  );
  if (invoiceEditMatch) {
    return {
      ...DASHBOARD_ROUTES["/dashboard/invoice/[id]/edit"],
      path: pathname,
    };
  }

  return undefined;
}

/**
 * パス名からパンくずリストの配列を構築する
 */
export function buildBreadcrumbTrail(pathname: string): RouteConfig[] {
  const trail: RouteConfig[] = [];
  let current = matchRoute(pathname);

  while (current) {
    trail.unshift(current);

    if (current.parent) {
      // 動的ルートの親パス解決
      if (current.parent === "/dashboard/invoice/[id]") {
        const match = pathname.match(/^\/dashboard\/invoice\/(\d+)/);
        if (match) {
          current = {
            ...DASHBOARD_ROUTES["/dashboard/invoice/[id]"],
            path: `/dashboard/invoice/${match[1]}`,
          };
          continue;
        }
      }
      current = DASHBOARD_ROUTES[current.parent];
    } else {
      break;
    }
  }

  return trail;
}
