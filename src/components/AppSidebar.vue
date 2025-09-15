<script setup lang="ts">
import type { SidebarProps } from "@/components/ui/sidebar";

import {
  AudioWaveform,
  BookOpen,
  Bot,
  Command,
  Frame,
  GalleryVerticalEnd,
  Home,
  Map,
  PieChart,
  Settings2,
  SquareTerminal,
  User,
} from "lucide-vue-next";
import NavMain from "@/components/NavMain.vue";
import NavProjects from "@/components/NavProjects.vue";
import NavUser from "@/components/NavUser.vue";
import TeamSwitcher from "@/components/TeamSwitcher.vue";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar";

const props = withDefaults(
  defineProps<
    SidebarProps & {
      user?: {
        name: string;
        email: string;
        avatar: string;
      };
    }
  >(),
  {
    collapsible: "icon",
  }
);

// This is sample data.
const data = {
  user: props.user || {
    name: "User",
    email: "user@example.com",
    avatar: "/avatars/user.jpg",
  },
  teams: [
    {
      name: "Dashboard",
      logo: Home,
      plan: "Active",
    },
  ],
  navMain: [
    {
      title: "Dashboard",
      url: "/",
      icon: Home,
      isActive: true,
      is_child: false,
    },
    {
      title: "Projects",
      url: "/projects",
      icon: SquareTerminal,
      is_child: true,
      items: [
        {
          title: "All Projects",
          url: "/projects",
        },
        {
          title: "Active",
          url: "/projects/active",
        },
        {
          title: "Archived",
          url: "/projects/archived",
        },
      ],
    },
    {
      title: "Team",
      url: "/team",
      icon: Bot,
      is_child: true,

      items: [
        {
          title: "Members",
          url: "/team/members",
        },
        {
          title: "Roles",
          url: "/team/roles",
        },
        {
          title: "Permissions",
          url: "/team/permissions",
        },
      ],
    },
    {
      title: "Settings",
      url: "/settings",
      icon: Settings2,
      is_child: true,
      items: [
        {
          title: "General",
          url: "/settings/general",
        },
        {
          title: "Account",
          url: "/settings/account",
        },
        {
          title: "Security",
          url: "/settings/security",
        },
        {
          title: "Notifications",
          url: "/settings/notifications",
        },
      ],
    },
  ],
  projects: [
    {
      name: "Web Development",
      url: "/projects/web-dev",
      icon: Frame,
    },
    {
      name: "Mobile App",
      url: "/projects/mobile",
      icon: PieChart,
    },
    {
      name: "API Services",
      url: "/projects/api",
      icon: Map,
    },
  ],
};
</script>

<template>
  <Sidebar v-bind="props">
    <SidebarHeader>
      <TeamSwitcher :teams="data.teams" />
    </SidebarHeader>
    <SidebarContent>
      <NavMain :items="data.navMain" />
      <NavProjects :projects="data.projects" />
    </SidebarContent>
    <SidebarFooter>
      <NavUser :user="data.user" />
    </SidebarFooter>
    <SidebarRail />
  </Sidebar>
</template>
