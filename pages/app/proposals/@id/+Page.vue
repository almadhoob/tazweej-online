<!--
Copyright (C) 2026 Tazweej Online Team
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1>Proposal #{{ proposal?.id ?? "" }}</h1>
        <p class="text-sm text-[color:var(--ink-1)]">Review and record your consent.</p>
      </div>
      <a href="/app" class="btn btn-ghost">Back to dashboard</a>
    </div>

    <div v-if="loading" class="text-sm">Loading proposal...</div>
    <div v-else-if="error" class="alert alert-warning text-sm">{{ error }}</div>

    <div v-else-if="proposal" class="card border border-[color:var(--sand-2)] bg-white/80 shadow-sm">
      <div class="card-body gap-4">
        <div class="grid gap-4 md:grid-cols-2">
          <div>
            <div class="text-sm text-[color:var(--ink-1)]">Status</div>
            <div class="badge badge-outline">{{ proposal.status }}</div>
          </div>
          <div>
            <div class="text-sm text-[color:var(--ink-1)]">Marriage type</div>
            <div class="font-medium">{{ proposal.marriageType }}</div>
          </div>
          <div>
            <div class="text-sm text-[color:var(--ink-1)]">Counterparty</div>
            <div class="font-medium">{{ proposal.counterpartyLabel }}</div>
          </div>
          <div v-if="proposal.mahr">
            <div class="text-sm text-[color:var(--ink-1)]">Mahr</div>
            <div class="font-medium">{{ proposal.mahr }}</div>
          </div>
          <div v-if="proposal.mutahDuration">
            <div class="text-sm text-[color:var(--ink-1)]">Mutah duration</div>
            <div class="font-medium">{{ proposal.mutahDuration }}</div>
          </div>
          <div v-if="proposal.mutahConditions">
            <div class="text-sm text-[color:var(--ink-1)]">Mutah conditions</div>
            <div class="font-medium">{{ proposal.mutahConditions }}</div>
          </div>
        </div>

        <div class="alert bg-[color:var(--sand-1)] text-sm">
          <span>All consent actions are recorded and visible to your matchmaker.</span>
        </div>

        <div v-if="proposal.canDecide" class="flex flex-wrap gap-3">
          <button class="btn btn-success" :disabled="busy" @click="decide('accepted')">Accept</button>
          <button class="btn btn-error" :disabled="busy" @click="decide('rejected')">Reject</button>
        </div>
        <div v-else class="text-sm text-[color:var(--ink-1)]">You cannot take action on this proposal right now.</div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref } from "vue";
import { usePageContext } from "vike-vue/usePageContext";
import { getMyProposal, decideProposal } from "../../../../telefunc/seeker.telefunc";

const pageContext = usePageContext();
const proposalId = computed(() => Number(pageContext.routeParams?.id));
const proposal = ref<{
  id: number;
  status: string;
  marriageType: string;
  counterpartyLabel: string;
  mahr: string | null;
  mutahDuration: string | null;
  mutahConditions: string | null;
  canDecide: boolean;
} | null>(null);
const loading = ref(true);
const error = ref("");
const busy = ref(false);

onMounted(async () => {
  if (!proposalId.value) {
    error.value = "Invalid proposal.";
    loading.value = false;
    return;
  }
  try {
    proposal.value = await getMyProposal(proposalId.value);
  } catch (err) {
    error.value = err instanceof Error ? err.message : "Unable to load proposal.";
  } finally {
    loading.value = false;
  }
});

const decide = async (decision: "accepted" | "rejected") => {
  if (!proposal.value || busy.value) return;
  busy.value = true;
  error.value = "";
  try {
    await decideProposal(proposal.value.id, decision);
    proposal.value = await getMyProposal(proposal.value.id);
  } catch (err) {
    error.value = err instanceof Error ? err.message : "Unable to update proposal.";
  } finally {
    busy.value = false;
  }
};
</script>
