<!--
Copyright (C) 2026 Tazweej Online Team
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1>Proposals</h1>
        <p class="text-sm text-[color:var(--ink-1)]">Manage inbox, outbox, and new proposals.</p>
      </div>
      <a href="/m" class="btn btn-ghost">Back to dashboard</a>
    </div>

    <div v-if="error" class="alert alert-warning text-sm">{{ error }}</div>

    <div class="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
      <div class="card border border-[color:var(--sand-2)] bg-white/80 shadow-sm">
        <div class="card-body">
          <h2 class="text-2xl">Create proposal</h2>
          <form class="mt-4 grid gap-4" @submit.prevent="submit">
            <label class="form-control">
              <span class="label-text">From seeker</span>
              <select v-model.number="form.fromSeekerId" class="select select-bordered" required>
                <option :value="0">Select seeker</option>
                <option v-for="seeker in assignedSeekers" :key="seeker.id" :value="seeker.id">
                  {{ seeker.publicCode }} ({{ seeker.gender }}, {{ seeker.sect }})
                </option>
              </select>
            </label>
            <label class="form-control">
              <span class="label-text">To seeker public code</span>
              <input v-model="form.toSeekerPublicCode" class="input input-bordered" required />
            </label>
            <div class="grid gap-4 md:grid-cols-2">
              <label class="form-control">
                <span class="label-text">Marriage type</span>
                <select v-model="form.marriageType" class="select select-bordered">
                  <option value="standard">Standard</option>
                  <option value="misyar">Misyar</option>
                  <option value="mutah">Mutah</option>
                </select>
              </label>
              <label class="form-control">
                <span class="label-text">Mahr (optional)</span>
                <input v-model="form.mahr" class="input input-bordered" />
              </label>
            </div>
            <div v-if="form.marriageType === 'mutah'" class="grid gap-4 md:grid-cols-2">
              <label class="form-control">
                <span class="label-text">Mutah duration</span>
                <input v-model="form.mutahDuration" class="input input-bordered" required />
              </label>
              <label class="form-control">
                <span class="label-text">Mutah conditions</span>
                <input v-model="form.mutahConditions" class="input input-bordered" required />
              </label>
            </div>
            <button class="btn btn-primary" type="submit" :disabled="busy">
              {{ busy ? "Creating..." : "Create & send" }}
            </button>
          </form>
        </div>
      </div>

      <div class="card border border-[color:var(--sand-2)] bg-white/80 shadow-sm">
        <div class="card-body">
          <h2 class="text-2xl">Inbox</h2>
          <div v-if="loading" class="text-sm">Loading proposals...</div>
          <div v-else-if="inbox.length === 0" class="text-sm text-[color:var(--ink-1)]">No inbox items.</div>
          <div v-else class="space-y-3">
            <div v-for="proposal in inbox" :key="proposal.id" class="card bg-[color:var(--sand-1)]">
              <div class="card-body">
                <div class="flex items-center justify-between">
                  <div class="font-semibold">#{{ proposal.id }} · {{ proposal.marriageType }}</div>
                  <span class="badge badge-outline">{{ proposal.status }}</span>
                </div>
                <div class="text-sm text-[color:var(--ink-1)]">
                  From {{ proposal.fromSeekerLabel }} → {{ proposal.toSeekerLabel }}
                </div>
                <a class="btn btn-ghost btn-sm" :href="`/m/proposals/${proposal.id}`">View</a>
              </div>
            </div>
          </div>

          <h2 class="text-2xl mt-6">Outbox</h2>
          <div v-if="loading" class="text-sm">Loading proposals...</div>
          <div v-else-if="outbox.length === 0" class="text-sm text-[color:var(--ink-1)]">No outbox items.</div>
          <div v-else class="space-y-3">
            <div v-for="proposal in outbox" :key="proposal.id" class="card bg-[color:var(--sand-1)]">
              <div class="card-body">
                <div class="flex items-center justify-between">
                  <div class="font-semibold">#{{ proposal.id }} · {{ proposal.marriageType }}</div>
                  <span class="badge badge-outline">{{ proposal.status }}</span>
                </div>
                <div class="text-sm text-[color:var(--ink-1)]">
                  From {{ proposal.fromSeekerLabel }} → {{ proposal.toSeekerLabel }}
                </div>
                <a class="btn btn-ghost btn-sm" :href="`/m/proposals/${proposal.id}`">View</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, ref } from "vue";
import { listAssignedSeekers } from "../../../telefunc/matchmaker.telefunc";
import { listProposalsInboxOutbox, createProposal } from "../../../telefunc/matchmaker.telefunc";

const busy = ref(false);
const loading = ref(true);
const error = ref("");
const assignedSeekers = ref<Array<{ id: number; publicCode: string; gender: string; sect: string }>>([]);
const inbox = ref<
  Array<{
    id: number;
    status: string;
    marriageType: string;
    fromSeekerLabel: string;
    toSeekerLabel: string;
  }>
>([]);
const outbox = ref<
  Array<{
    id: number;
    status: string;
    marriageType: string;
    fromSeekerLabel: string;
    toSeekerLabel: string;
  }>
>([]);

const form = ref({
  fromSeekerId: 0,
  toSeekerPublicCode: "",
  marriageType: "standard",
  mahr: "",
  mutahDuration: "",
  mutahConditions: "",
});

const load = async () => {
  try {
    const seekersData = await listAssignedSeekers();
    assignedSeekers.value = seekersData.assigned;
    const proposals = await listProposalsInboxOutbox();
    inbox.value = proposals.inbox;
    outbox.value = proposals.outbox;
  } catch (err) {
    error.value = err instanceof Error ? err.message : "Unable to load proposals.";
  } finally {
    loading.value = false;
  }
};

onMounted(load);

const submit = async () => {
  if (busy.value) return;
  busy.value = true;
  error.value = "";
  try {
    await createProposal({
      fromSeekerId: form.value.fromSeekerId,
      toSeekerPublicCode: form.value.toSeekerPublicCode.trim(),
      marriageType: form.value.marriageType as "standard" | "misyar" | "mutah",
      mahr: form.value.mahr || null,
      mutahDuration: form.value.marriageType === "mutah" ? form.value.mutahDuration : null,
      mutahConditions: form.value.marriageType === "mutah" ? form.value.mutahConditions : null,
    });
    form.value.toSeekerPublicCode = "";
    form.value.mahr = "";
    form.value.mutahDuration = "";
    form.value.mutahConditions = "";
    await load();
  } catch (err) {
    error.value = err instanceof Error ? err.message : "Unable to create proposal.";
  } finally {
    busy.value = false;
  }
};
</script>
