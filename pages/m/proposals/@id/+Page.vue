<!--
Copyright (C) 2026 Tazweej Online Team
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1>{{ t("proposal_title") }} #{{ proposal?.id ?? "" }}</h1>
        <p class="text-sm text-[color:var(--ink-1)]">{{ t("proposal_desc") }}</p>
      </div>
      <a href="/m/proposals" class="btn btn-ghost">{{ t("back_to_proposals") }}</a>
    </div>

    <div v-if="loading" class="text-sm">{{ t("loading_proposal") }}</div>
    <div v-else-if="error" class="alert alert-warning text-sm">{{ error }}</div>

    <div v-else-if="proposal" class="card border border-[color:var(--sand-2)] bg-white/80 shadow-sm">
      <div class="card-body gap-4">
        <div class="grid gap-4 md:grid-cols-2">
          <div>
            <div class="text-sm text-[color:var(--ink-1)]">{{ t("status") }}</div>
            <div class="badge badge-outline">{{ proposal.status }}</div>
          </div>
          <div>
            <div class="text-sm text-[color:var(--ink-1)]">{{ t("marriage_type") }}</div>
            <div class="font-medium">{{ proposal.marriageType }}</div>
          </div>
          <div>
            <div class="text-sm text-[color:var(--ink-1)]">{{ t("from_seeker") }}</div>
            <div class="font-medium">{{ proposal.fromSeekerLabel }}</div>
          </div>
          <div>
            <div class="text-sm text-[color:var(--ink-1)]">{{ t("to_seeker") }}</div>
            <div class="font-medium">{{ proposal.toSeekerLabel }}</div>
          </div>
          <div v-if="proposal.mahr">
            <div class="text-sm text-[color:var(--ink-1)]">{{ t("mahr") }}</div>
            <div class="font-medium">{{ proposal.mahr }}</div>
          </div>
          <div v-if="proposal.mutahDuration">
            <div class="text-sm text-[color:var(--ink-1)]">{{ t("mutah_duration") }}</div>
            <div class="font-medium">{{ proposal.mutahDuration }}</div>
          </div>
          <div v-if="proposal.mutahConditions">
            <div class="text-sm text-[color:var(--ink-1)]">{{ t("mutah_conditions") }}</div>
            <div class="font-medium">{{ proposal.mutahConditions }}</div>
          </div>
        </div>

        <div class="alert bg-[color:var(--sand-1)] text-sm">
          <span>{{ t("consent_required_notice") }}</span>
        </div>

        <div class="flex flex-wrap gap-3">
          <button class="btn btn-ghost" :disabled="busy" @click="setStatus('under_review')">
            {{ t("mark_under_review") }}
          </button>
          <button class="btn btn-primary" :disabled="busy" @click="requestConsent">{{ t("request_consent") }}</button>
          <button class="btn btn-success" :disabled="busy" @click="handleGrantReveal">{{ t("grant_reveal") }}</button>
          <button class="btn btn-error" :disabled="busy" @click="setStatus('rejected')">
            {{ t("reject_proposal") }}
          </button>
        </div>

        <div v-if="proposal.requiresWali" class="card bg-[color:var(--sand-1)]">
          <div class="card-body">
            <h3 class="text-xl">{{ t("wali_consent") }}</h3>
            <p class="text-sm text-[color:var(--ink-1)]">
              {{ t("wali_consent_desc") }}
            </p>
            <button class="btn btn-ghost" :disabled="busy" @click="handleRecordWaliConsent">
              {{ t("record_wali_consent") }}
            </button>
          </div>
        </div>

        <div>
          <h3 class="text-xl">{{ t("consent_log") }}</h3>
          <div v-if="proposal.consents.length === 0" class="text-sm text-[color:var(--ink-1)]">
            {{ t("no_consent_actions") }}
          </div>
          <ul v-else class="list-disc pl-6 text-sm">
            <li v-for="consent in proposal.consents" :key="consent.id">
              {{ consent.actorType }}: {{ consent.decision }} ({{ consent.createdAtLabel }})
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref } from "vue";
import { usePageContext } from "vike-vue/usePageContext";
import { useI18n } from "vue-i18n";
import {
  getMatchmakerProposal,
  updateProposalStatus,
  requestReveal,
  grantReveal as grantRevealAction,
  recordWaliConsent as recordWaliConsentAction,
} from "../../../../telefunc/matchmaker.telefunc";

const { t } = useI18n();

const pageContext = usePageContext();
const proposalId = computed(() => Number(pageContext.routeParams?.id));
const proposal = ref<{
  id: number;
  status: string;
  marriageType: string;
  fromSeekerLabel: string;
  toSeekerLabel: string;
  mahr: string | null;
  mutahDuration: string | null;
  mutahConditions: string | null;
  requiresWali: boolean;
  consents: Array<{ id: number; actorType: string; decision: string; createdAtLabel: string }>;
} | null>(null);
const loading = ref(true);
const busy = ref(false);
const error = ref("");

const load = async () => {
  if (!proposalId.value) {
    error.value = t("invalid_proposal");
    loading.value = false;
    return;
  }
  try {
    proposal.value = await getMatchmakerProposal(proposalId.value);
  } catch (err) {
    error.value = err instanceof Error ? err.message : t("unable_load_proposal");
  } finally {
    loading.value = false;
  }
};

onMounted(load);

const setStatus = async (status: "under_review" | "rejected") => {
  if (!proposal.value || busy.value) return;
  busy.value = true;
  error.value = "";
  try {
    await updateProposalStatus(proposal.value.id, status);
    await load();
  } catch (err) {
    error.value = err instanceof Error ? err.message : t("unable_update_status");
  } finally {
    busy.value = false;
  }
};

const requestConsent = async () => {
  if (!proposal.value || busy.value) return;
  busy.value = true;
  error.value = "";
  try {
    await requestReveal(proposal.value.id);
    await load();
  } catch (err) {
    error.value = err instanceof Error ? err.message : t("unable_request_consent");
  } finally {
    busy.value = false;
  }
};

const handleRecordWaliConsent = async () => {
  if (!proposal.value || busy.value) return;
  busy.value = true;
  error.value = "";
  try {
    await recordWaliConsentAction(proposal.value.id);
    await load();
  } catch (err) {
    error.value = err instanceof Error ? err.message : t("unable_record_wali");
  } finally {
    busy.value = false;
  }
};

const handleGrantReveal = async () => {
  if (!proposal.value || busy.value) return;
  busy.value = true;
  error.value = "";
  try {
    await grantRevealAction(proposal.value.id);
    await load();
  } catch (err) {
    error.value = err instanceof Error ? err.message : t("unable_grant_reveal");
  } finally {
    busy.value = false;
  }
};
</script>
