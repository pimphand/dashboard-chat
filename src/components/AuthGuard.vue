<script setup lang="ts">
import { onMounted, ref } from "vue";
import {
  isAuthenticated,
  getCurrentUser,
  logoutUser,
  type User,
} from "@/lib/auth";
import AppSidebar from "@/components/AppSidebar.vue";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

const isAuth = ref(false);
const user = ref<User | null>(null);
const loading = ref(true);

onMounted(async () => {
  try {
    // Check authentication status (async call to server)
    isAuth.value = await isAuthenticated();
    console.log("isAuth", isAuth.value);

    if (isAuth.value === true) {
      user.value = await getCurrentUser();
      updateSidebarUser();
    } else {
      // Redirect to login if not authenticated
      window.location.href = "/login";
      return;
    }
  } catch (error) {
    console.error("Auth check failed:", error);
    // Redirect to login on error
    window.location.href = "/login";
    return;
  }

  loading.value = false;
});

const logout = async () => {
  try {
    await logoutUser();
  } catch (error) {
    console.error("Logout failed:", error);
    // Force redirect even if logout API fails
    window.location.href = "/login";
  }
};

// Prepare user data for sidebar
const sidebarUser = ref({
  name: "",
  email: "",
  avatar: "",
});

// Update sidebar user data when user changes
const updateSidebarUser = () => {
  if (user.value) {
    sidebarUser.value = {
      name: user.value.name || user.value.email.split("@")[0],
      email: user.value.email,
      avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${
        user.value.name || user.value.email
      }`,
    };
  }
};
</script>

<template>
  <div v-if="loading" class="flex items-center justify-center min-h-screen">
    <div class="text-lg">Loading...</div>
  </div>

  <div v-else-if="isAuth" class="min-h-screen">
    <SidebarProvider>
      <AppSidebar :user="sidebarUser" @logout="logout" />
      <SidebarInset>
        <!-- Header with sidebar trigger -->
        <header
          class="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12"
        >
          <div class="flex items-center gap-2 px-4">
            <SidebarTrigger class="-ml-1" />
            <div class="h-4 w-px bg-sidebar-border" />
            <h1 class="text-lg font-semibold">Dashboard</h1>
          </div>
        </header>

        <!-- Main content -->
        <div class="flex flex-1 flex-col gap-4 p-4 pt-0">
          <slot />
        </div>
      </SidebarInset>
    </SidebarProvider>
  </div>
</template>
