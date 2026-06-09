"use client";

import * as React from "react";

import { NavMain } from "@/src/components/nav-main";
import { NavUser } from "@/src/components/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/src/components/ui/sidebar";
import {
  BanknoteIcon,
  CalendarCheckIcon,
  ChartBarIcon,
  ClipboardListIcon,
  LayoutDashboardIcon,
  UserPlusIcon,
  UsersIcon,
} from "lucide-react";

const data = {
  user: {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
  navMain: [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: <LayoutDashboardIcon />,
    },
    {
      title: "Employees",
      url: "/dashboard/employees",
      icon: <UsersIcon />,
    },
    {
      title: "Recruitment",
      url: "#recruitment",
      icon: <UserPlusIcon />,
    },
    {
      title: "Leave Requests",
      url: "#leave-requests",
      icon: <CalendarCheckIcon />,
    },
    {
      title: "Payroll",
      url: "#payroll",
      icon: <BanknoteIcon />,
    },
    {
      title: "Performance",
      url: "#performance",
      icon: <ClipboardListIcon />,
    },
    {
      title: "Reports",
      url: "#reports",
      icon: <ChartBarIcon />,
    },
  ],
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:p-1.5!"
            >
              <a href="#" className="gap-2.5">
                <span className="flex min-w-0 flex-col leading-none">
                  <span className="text-[1.25rem] font-bold tracking-wide text-sidebar-foreground">
                    HR Services
                  </span>
                  <span className="mt-0.5 text-[0.65rem] font-medium uppercase tracking-[0.18em] text-sidebar-foreground/55">
                    People Ops
                  </span>
                </span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
    </Sidebar>
  );
}
