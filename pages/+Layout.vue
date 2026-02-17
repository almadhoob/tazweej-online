<!--
Copyright (C) 2026 Tazweej Online Team
SPDX-License-Identifier: AGPL-3.0-only
-->

<!-- https://vike.dev/Layout -->

<template>
  <div data-theme="light" class="relative min-h-screen bg-[color:var(--sand-0)] text-[color:var(--ink-0)]">
    <div
      class="pointer-events-none absolute -top-32 right-[-6rem] h-72 w-72 rounded-full bg-gradient-to-br from-[color:var(--accent-1)]/30 via-transparent to-transparent blur-3xl"
    ></div>
    <div
      class="pointer-events-none absolute left-[-4rem] top-40 h-72 w-72 rounded-full bg-gradient-to-br from-[color:var(--accent-2)]/25 via-transparent to-transparent blur-3xl"
    ></div>
    <div class="relative">
      <header class="border-b border-[color:var(--sand-2)]/70 bg-white/70 backdrop-blur">
        <div class="mx-auto flex w-full max-w-6xl items-center justify-between gap-6 px-6 py-4">
          <a href="/" class="flex items-center gap-3">
            <img src="../assets/logo.svg" alt="Tazweej" class="h-10 w-10" />
            <div class="leading-tight">
              <div class="text-lg font-semibold tracking-tight">Tazweej Online</div>
              <div class="text-xs text-[color:var(--ink-1)]">
                {{ t("privacy_first") }}
              </div>
            </div>
          </a>
          <nav class="hidden items-center gap-4 md:flex">
            <a :class="navClass('/')" href="/">{{ t("home") }}</a>
            <a :class="navClass('/compliance')" href="/compliance">{{ t("compliance") }}</a>
            <a :class="navClass('/disclaimer')" href="/disclaimer">{{ t("disclaimer") }}</a>
            <a v-if="!isAuthed" :class="navClass('/login')" href="/login">{{ t("login") }}</a>
            <a v-else :class="navClass('/onboarding/role')" href="/onboarding/role">{{ t("dashboard") }}</a>
          </nav>
          <div class="hidden items-center gap-3 md:flex">
            <span v-if="roleLabel" class="badge badge-outline text-xs">{{ roleLabel }}</span>
            <span v-if="profileHint" class="badge badge-ghost text-xs">{{ profileHint }}</span>
            <button class="btn btn-ghost btn-sm text-lg font-serif" @click="toggleLocale">
              {{ currentLocale === "ar" ? "En" : "ع" }}
            </button>
          </div>
        </div>
      </header>

      <div id="page-content" class="mx-auto w-full max-w-6xl px-6 pb-16 pt-8">
        <div class="md:hidden mb-6 flex flex-wrap gap-2">
          <a :class="mobileNavClass('/')" href="/">{{ t("home") }}</a>
          <a :class="mobileNavClass('/compliance')" href="/compliance">{{ t("compliance") }}</a>
          <a :class="mobileNavClass('/disclaimer')" href="/disclaimer">{{ t("disclaimer") }}</a>
          <a v-if="!isAuthed" :class="mobileNavClass('/login')" href="/login">{{ t("login") }}</a>
          <a v-else :class="mobileNavClass('/onboarding/role')" href="/onboarding/role">{{ t("dashboard") }}</a>
          <button class="btn btn-ghost btn-sm text-lg font-serif" @click="toggleLocale">
            {{ currentLocale === "ar" ? "En" : "ع" }}
          </button>
        </div>

        <slot />
      </div>

      <footer class="border-t border-[color:var(--sand-2)]/70 bg-white/60 py-8 text-sm text-[color:var(--ink-1)]">
        <div class="mx-auto flex w-full max-w-6xl flex-col gap-2 px-6 md:flex-row md:items-center md:justify-between">
          <div>{{ t("rights_reserved") }}</div>
          <div class="flex flex-wrap gap-4">
            <a href="/compliance">{{ t("footer_compliance") }}</a>
            <a href="/disclaimer">{{ t("disclaimer") }}</a>
            <a href="https://www.gnu.org/licenses/">AGPL-3.0</a>
          </div>
        </div>
      </footer>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref, watch } from "vue";
import { usePageContext } from "vike-vue/usePageContext";
import { useI18n } from "vue-i18n";
import { getMe } from "../telefunc/auth.telefunc";

const pageContext = usePageContext();
const { t, locale: currentLocale } = useI18n();
const me = ref<Awaited<ReturnType<typeof getMe>> | null>(null);

// const changeLocale = (newLocale: string) => {
//   currentLocale.value = newLocale;
// };

const toggleLocale = () => {
  currentLocale.value = currentLocale.value === "ar" ? "en" : "ar";
};

watch(
  currentLocale,
  (newLocale) => {
    if (typeof document !== "undefined") {
      const dir = newLocale === "ar" ? "rtl" : "ltr";
      document.documentElement.setAttribute("dir", dir);
      document.documentElement.setAttribute("lang", newLocale);
    }
  },
  { immediate: true },
);

const isAuthed = computed(() => Boolean(pageContext.session?.user?.id));
const roleLabel = computed(() => {
  const role = me.value?.user?.role;
  if (!role) return null;
  const map = { seeker: "Seeker", matchmaker: "Matchmaker", admin: "Admin" } as const;
  return map[role as keyof typeof map] ?? null;
});
const profileHint = computed(() => {
  if (!me.value?.user?.role) return null;
  if (me.value.user.role === "seeker" && !me.value.seekerProfile) return "Profile incomplete";
  if (me.value.user.role === "matchmaker" && !me.value.matchmakerProfile) return "Card incomplete";
  return null;
});

const navClass = (href: string) =>
  [
    "text-sm font-medium transition",
    isActive(href) ? "text-[color:var(--accent-2)]" : "text-[color:var(--ink-1)] hover:text-[color:var(--accent-1)]",
  ].join(" ");

const mobileNavClass = (href: string) =>
  ["btn btn-sm btn-ghost", isActive(href) ? "text-[color:var(--accent-2)]" : "text-[color:var(--ink-1)]"].join(" ");

const isActive = (href: string) => {
  const current = pageContext.urlPathname || "/";
  if (href === "/") return current === "/";
  return current.startsWith(href);
};

onMounted(async () => {
  if (!isAuthed.value) return;
  try {
    me.value = await getMe();
  } catch {
    me.value = null;
  }
});
</script>
