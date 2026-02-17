<!--
Copyright (C) 2026 Tazweej Online Team
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1>Matchmaker Dashboard</h1>
        <p class="text-sm text-[color:var(--ink-1)]">Manage seekers and proposals.</p>
      </div>
      <div class="flex gap-2">
        <a href="/m/seekers" class="btn btn-ghost">Seekers</a>
        <a href="/m/proposals" class="btn btn-primary">Proposals</a>
      </div>
    </div>

    <div v-if="!isAuthed" class="alert alert-warning">
      <span>Please sign in to view your dashboard.</span>
      <a href="/login" class="btn btn-sm btn-primary ml-auto">Sign in</a>
    </div>

    <div v-else class="grid gap-4 md:grid-cols-3">
      <div class="card border border-[color:var(--sand-2)] bg-white/80 shadow-sm">
        <div class="card-body">
          <div class="text-sm text-[color:var(--ink-1)]">Assigned seekers</div>
          <div class="text-3xl font-semibold">{{ assignedCount }}</div>
        </div>
      </div>
      <div class="card border border-[color:var(--sand-2)] bg-white/80 shadow-sm">
        <div class="card-body">
          <div class="text-sm text-[color:var(--ink-1)]">Pending transfer requests</div>
          <div class="text-3xl font-semibold">{{ pendingCount }}</div>
        </div>
      </div>
      <div class="card border border-[color:var(--sand-2)] bg-white/80 shadow-sm">
        <div class="card-body">
          <div class="text-sm text-[color:var(--ink-1)]">Active proposals</div>
          <div class="text-3xl font-semibold">{{ proposalCount }}</div>
        </div>
      </div>
    </div>

    <div v-if="error" class="alert alert-warning text-sm">{{ error }}</div>
  </div>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref } from "vue";
import { usePageContext } from "vike-vue/usePageContext";
import { getMe } from "../../telefunc/auth.telefunc";
import { listAssignedSeekers } from "../../telefunc/matchmaker.telefunc";
import { listProposalsInboxOutbox } from "../../telefunc/matchmaker.telefunc";

const pageContext = usePageContext();
const isAuthed = computed(() => Boolean(pageContext.session?.user?.id));
const assignedCount = ref(0);
const pendingCount = ref(0);
const proposalCount = ref(0);
const error = ref("");

onMounted(async () => {
  if (!isAuthed.value) return;
  try {
    const me = await getMe();
    if (me.user.role !== "matchmaker") {
      error.value = "You do not have matchmaker access.";
      return;
    }
    const seekers = await listAssignedSeekers();
    assignedCount.value = seekers.assigned.length;
    pendingCount.value = seekers.pendingRequests.length;
    const proposals = await listProposalsInboxOutbox();
    proposalCount.value = proposals.inbox.length + proposals.outbox.length;
  } catch (err) {
    error.value = err instanceof Error ? err.message : "Unable to load dashboard.";
  }
});
</script>
