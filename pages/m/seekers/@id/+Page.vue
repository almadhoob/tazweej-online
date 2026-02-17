<!--
Copyright (C) 2026 Tazweej Online Team
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1>{{ t("seeker_detail") }} {{ seeker?.publicCode ?? "" }}</h1>
        <p class="text-sm text-[color:var(--ink-1)]">{{ t("seeker_detail_desc") }}</p>
      </div>
      <a href="/m/seekers" class="btn btn-ghost">{{ t("back_to_seekers") }}</a>
    </div>

    <div v-if="loading" class="text-sm">{{ t("loading_seeker") }}</div>
    <div v-else-if="error" class="alert alert-warning text-sm">{{ error }}</div>

    <div v-else-if="seeker" class="card border border-[color:var(--sand-2)] bg-white/80 shadow-sm">
      <div class="card-body grid gap-4 md:grid-cols-2">
        <div>
          <div class="text-sm text-[color:var(--ink-1)]">{{ t("gender") }}</div>
          <div class="font-medium">{{ seeker.gender }}</div>
        </div>
        <div>
          <div class="text-sm text-[color:var(--ink-1)]">{{ t("sect") }}</div>
          <div class="font-medium">{{ seeker.sect }}</div>
        </div>
        <div>
          <div class="text-sm text-[color:var(--ink-1)]">{{ t("birth_year") }}</div>
          <div class="font-medium">{{ seeker.birthYear }}</div>
        </div>
        <div>
          <div class="text-sm text-[color:var(--ink-1)]">{{ t("location") }}</div>
          <div class="font-medium">{{ seeker.location }}</div>
        </div>
        <div>
          <div class="text-sm text-[color:var(--ink-1)]">{{ t("wali_required") }}</div>
          <div class="font-medium">{{ seeker.waliRequired ? t("yes") : t("no") }}</div>
        </div>
        <div v-if="seeker.waliName">
          <div class="text-sm text-[color:var(--ink-1)]">{{ t("wali_name") }}</div>
          <div class="font-medium">{{ seeker.waliName }}</div>
        </div>
        <div v-if="seeker.waliContact">
          <div class="text-sm text-[color:var(--ink-1)]">{{ t("wali_contact") }}</div>
          <div class="font-medium">{{ seeker.waliContact }}</div>
        </div>
        <div class="md:col-span-2">
          <div class="text-sm text-[color:var(--ink-1)]">{{ t("preferences") }}</div>
          <div class="font-medium">{{ seeker.preferencesSummary || "—" }}</div>
        </div>
        <div class="md:col-span-2">
          <div class="text-sm text-[color:var(--ink-1)]">{{ t("private_notes") }}</div>
          <div class="font-medium">{{ seeker.privateNotes || "—" }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref } from "vue";
import { usePageContext } from "vike-vue/usePageContext";
import { useI18n } from "vue-i18n";
import { getAssignedSeeker } from "../../../../telefunc/matchmaker.telefunc";

const { t } = useI18n();

const pageContext = usePageContext();
const seekerId = computed(() => Number(pageContext.routeParams?.id));
const seeker = ref<{
  id: number;
  publicCode: string;
  gender: string;
  sect: string;
  birthYear: number;
  location: string;
  waliRequired: boolean;
  waliName: string | null;
  waliContact: string | null;
  preferencesSummary: string | null;
  privateNotes: string | null;
} | null>(null);
const loading = ref(true);
const error = ref("");

onMounted(async () => {
  if (!seekerId.value) {
    error.value = t("invalid_seeker");
    loading.value = false;
    return;
  }
  try {
    seeker.value = await getAssignedSeeker(seekerId.value);
  } catch (err) {
    error.value = err instanceof Error ? err.message : t("unable_load_seeker");
  } finally {
    loading.value = false;
  }
});
</script>
