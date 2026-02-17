<!--
Copyright (C) 2026 Tazweej Online Team
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1>{{ t("proposals_title") }}</h1>
        <p class="text-sm text-[color:var(--ink-1)]">{{ t("proposals_desc") }}</p>
      </div>
      <a href="/m" class="btn btn-ghost">{{ t("back_to_dashboard") }}</a>
    </div>

    <div v-if="error" class="alert alert-warning text-sm">{{ error }}</div>

    <div class="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
      <div class="card border border-[color:var(--sand-2)] bg-white/80 shadow-sm">
        <div class="card-body">
          <h2 class="text-2xl">{{ t("create_proposal") }}</h2>
          <form class="mt-4 grid gap-4" @submit.prevent="submit">
            <label class="form-control">
              <span class="label-text">{{ t("from_seeker") }}</span>
              <select v-model.number="form.fromSeekerId" class="select select-bordered" required>
                <option :value="0">{{ t("select_seeker") }}</option>
                <option v-for="seeker in assignedSeekers" :key="seeker.id" :value="seeker.id">
                  {{ seeker.publicCode }} ({{ seeker.gender }}, {{ seeker.sect }})
                </option>
              </select>
            </label>
            <label class="form-control">
              <span class="label-text">{{ t("to_seeker_public_code") }}</span>
              <input v-model="form.toSeekerPublicCode" class="input input-bordered" required />
            </label>
            <div class="grid gap-4 md:grid-cols-2">
              <label class="form-control">
                <span class="label-text">{{ t("marriage_type") }}</span>
                <select v-model="form.marriageType" class="select select-bordered">
                  <option value="standard">{{ t("standard") }}</option>
                  <option value="misyar">{{ t("misyar") }}</option>
                  <option value="mutah">{{ t("mutah") }}</option>
                </select>
              </label>
              <label class="form-control">
                <span class="label-text">{{ t("mahr_optional") }}</span>
                <input v-model="form.mahr" class="input input-bordered" />
              </label>
            </div>
            <div v-if="form.marriageType === 'mutah'" class="grid gap-4 md:grid-cols-2">
              <label class="form-control">
                <span class="label-text">{{ t("mutah_duration") }}</span>
                <input v-model="form.mutahDuration" class="input input-bordered" required />
              </label>
              <label class="form-control">
                <span class="label-text">{{ t("mutah_conditions") }}</span>
                <input v-model="form.mutahConditions" class="input input-bordered" required />
              </label>
            </div>
            <button class="btn btn-primary" type="submit" :disabled="busy">
              {{ busy ? t("creating") : t("create_send") }}
            </button>
          </form>
        </div>
      </div>

      <div class="card border border-[color:var(--sand-2)] bg-white/80 shadow-sm">
        <div class="card-body">
          <h2 class="text-2xl">{{ t("inbox") }}</h2>
          <div v-if="loading" class="text-sm">{{ t("loading_proposals_text") }}</div>
          <div v-else-if="inbox.length === 0" class="text-sm text-[color:var(--ink-1)]">{{ t("no_inbox_items") }}</div>
          <div v-else class="space-y-3">
            <div v-for="proposal in inbox" :key="proposal.id" class="card bg-[color:var(--sand-1)]">
              <div class="card-body">
                <div class="flex items-center justify-between">
                  <div class="font-semibold">#{{ proposal.id }} · {{ proposal.marriageType }}</div>
                  <span class="badge badge-outline">{{ proposal.status }}</span>
                </div>
                <div class="text-sm text-[color:var(--ink-1)]">
                  {{ t("from") }} {{ proposal.fromSeekerLabel }} → {{ proposal.toSeekerLabel }}
                </div>
                <a class="btn btn-ghost btn-sm" :href="`/m/proposals/${proposal.id}`">{{ t("view") }}</a>
              </div>
            </div>
          </div>

          <h2 class="text-2xl mt-6">{{ t("outbox") }}</h2>
          <div v-if="loading" class="text-sm">{{ t("loading_proposals_text") }}</div>
          <div v-else-if="outbox.length === 0" class="text-sm text-[color:var(--ink-1)]">
            {{ t("no_outbox_items") }}
          </div>
          <div v-else class="space-y-3">
            <div v-for="proposal in outbox" :key="proposal.id" class="card bg-[color:var(--sand-1)]">
              <div class="card-body">
                <div class="flex items-center justify-between">
                  <div class="font-semibold">#{{ proposal.id }} · {{ proposal.marriageType }}</div>
                  <span class="badge badge-outline">{{ proposal.status }}</span>
                </div>
                <div class="text-sm text-[color:var(--ink-1)]">
                  {{ t("from") }} {{ proposal.fromSeekerLabel }} → {{ proposal.toSeekerLabel }}
                </div>
                <a class="btn btn-ghost btn-sm" :href="`/m/proposals/${proposal.id}`">{{ t("view") }}</a>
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
import { useI18n } from "vue-i18n";
import { listAssignedSeekers } from "../../../telefunc/matchmaker.telefunc";
import { listProposalsInboxOutbox, createProposal } from "../../../telefunc/matchmaker.telefunc";

const { t } = useI18n();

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
    error.value = err instanceof Error ? err.message : t("unable_load_proposals");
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
    error.value = err instanceof Error ? err.message : t("unable_create_proposal");
  } finally {
    busy.value = false;
  }
};
</script>
