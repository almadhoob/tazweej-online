<!--
Copyright (C) 2026 Tazweej Online Team
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1>Your Dashboard</h1>
        <p class="text-sm text-[color:var(--ink-1)]">Review proposals and manage your profile.</p>
      </div>
      <a href="/app/profile" class="btn btn-ghost">Edit profile</a>
    </div>

    <div v-if="!isAuthed" class="alert alert-warning">
      <span>Please sign in to view your dashboard.</span>
      <a href="/login" class="btn btn-sm btn-primary ml-auto">Sign in</a>
    </div>

    <div v-else class="card border border-[color:var(--sand-2)] bg-white/80 shadow-sm">
      <div class="card-body">
        <h2 class="text-2xl">Your proposals</h2>
        <div v-if="loading" class="text-sm">Loading proposals...</div>
        <div v-else-if="proposals.length === 0" class="text-sm text-[color:var(--ink-1)]">
          No proposals yet. Your matchmaker will reach out when there is a match.
        </div>
        <div v-else class="overflow-x-auto">
          <table class="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Status</th>
                <th>Marriage type</th>
                <th>Counterparty</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="proposal in proposals" :key="proposal.id">
                <td>#{{ proposal.id }}</td>
                <td>
                  <span class="badge badge-outline">{{ proposal.status }}</span>
                </td>
                <td>{{ proposal.marriageType }}</td>
                <td>{{ proposal.counterpartyLabel }}</td>
                <td>
                  <a class="btn btn-ghost btn-sm" :href="`/app/proposals/${proposal.id}`">View</a>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
    <div v-if="error" class="alert alert-warning text-sm">{{ error }}</div>
  </div>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref } from "vue";
import { usePageContext } from "vike-vue/usePageContext";
import { listMyProposals } from "../../telefunc/seeker.telefunc";
import { getMe } from "../../telefunc/auth.telefunc";

const pageContext = usePageContext();
const isAuthed = computed(() => Boolean(pageContext.session?.user?.id));
const loading = ref(true);
const proposals = ref<
  Array<{
    id: number;
    status: string;
    marriageType: string;
    counterpartyLabel: string;
  }>
>([]);
const error = ref("");

onMounted(async () => {
  if (!isAuthed.value) {
    loading.value = false;
    return;
  }
  try {
    const me = await getMe();
    if (me.user.role !== "seeker") {
      error.value = "You do not have seeker access.";
      loading.value = false;
      return;
    }
    proposals.value = await listMyProposals();
  } catch (err) {
    error.value = err instanceof Error ? err.message : "Unable to load proposals.";
  } finally {
    loading.value = false;
  }
});
</script>
