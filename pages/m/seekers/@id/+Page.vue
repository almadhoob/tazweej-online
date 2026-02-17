<!--
Copyright (C) 2026 Tazweej Online Team
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1>Seeker {{ seeker?.publicCode ?? "" }}</h1>
        <p class="text-sm text-[color:var(--ink-1)]">Private profile details.</p>
      </div>
      <a href="/m/seekers" class="btn btn-ghost">Back to seekers</a>
    </div>

    <div v-if="loading" class="text-sm">Loading seeker...</div>
    <div v-else-if="error" class="alert alert-warning text-sm">{{ error }}</div>

    <div v-else-if="seeker" class="card border border-[color:var(--sand-2)] bg-white/80 shadow-sm">
      <div class="card-body grid gap-4 md:grid-cols-2">
        <div>
          <div class="text-sm text-[color:var(--ink-1)]">Gender</div>
          <div class="font-medium">{{ seeker.gender }}</div>
        </div>
        <div>
          <div class="text-sm text-[color:var(--ink-1)]">Sect</div>
          <div class="font-medium">{{ seeker.sect }}</div>
        </div>
        <div>
          <div class="text-sm text-[color:var(--ink-1)]">Birth year</div>
          <div class="font-medium">{{ seeker.birthYear }}</div>
        </div>
        <div>
          <div class="text-sm text-[color:var(--ink-1)]">Location</div>
          <div class="font-medium">{{ seeker.location }}</div>
        </div>
        <div>
          <div class="text-sm text-[color:var(--ink-1)]">Wali required</div>
          <div class="font-medium">{{ seeker.waliRequired ? "Yes" : "No" }}</div>
        </div>
        <div v-if="seeker.waliName">
          <div class="text-sm text-[color:var(--ink-1)]">Wali name</div>
          <div class="font-medium">{{ seeker.waliName }}</div>
        </div>
        <div v-if="seeker.waliContact">
          <div class="text-sm text-[color:var(--ink-1)]">Wali contact</div>
          <div class="font-medium">{{ seeker.waliContact }}</div>
        </div>
        <div class="md:col-span-2">
          <div class="text-sm text-[color:var(--ink-1)]">Preferences</div>
          <div class="font-medium">{{ seeker.preferencesSummary || "—" }}</div>
        </div>
        <div class="md:col-span-2">
          <div class="text-sm text-[color:var(--ink-1)]">Private notes</div>
          <div class="font-medium">{{ seeker.privateNotes || "—" }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref } from "vue";
import { usePageContext } from "vike-vue/usePageContext";
import { getAssignedSeeker } from "../../../../telefunc/matchmaker.telefunc";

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
    error.value = "Invalid seeker.";
    loading.value = false;
    return;
  }
  try {
    seeker.value = await getAssignedSeeker(seekerId.value);
  } catch (err) {
    error.value = err instanceof Error ? err.message : "Unable to load seeker.";
  } finally {
    loading.value = false;
  }
});
</script>
