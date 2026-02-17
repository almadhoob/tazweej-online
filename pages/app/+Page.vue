<!--
Copyright (C) 2026 Tazweej Online Team
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1>{{ t("dashboard_title") }}</h1>
        <p class="text-sm text-[color:var(--ink-1)]">{{ t("dashboard_desc") }}</p>
      </div>
      <a href="/app/profile" class="btn btn-ghost">{{ t("edit_profile") }}</a>
    </div>

    <div v-if="!isAuthed" class="alert alert-warning">
      <span>{{ t("please_sign_in") }}</span>
      <a href="/login" class="btn btn-sm btn-primary ml-auto">{{ t("sign_in") }}</a>
    </div>

    <div v-else class="card border border-[color:var(--sand-2)] bg-white/80 shadow-sm">
      <div class="card-body">
        <h2 class="text-2xl">{{ t("your_proposals") }}</h2>
        <div v-if="loading" class="text-sm">{{ t("loading_proposals") }}</div>
        <div v-else-if="proposals.length === 0" class="text-sm text-[color:var(--ink-1)]">
          {{ t("no_proposals") }}
        </div>
        <div v-else class="overflow-x-auto">
          <table class="table">
            <thead>
              <tr>
                <th>{{ t("table_id") }}</th>
                <th>{{ t("table_status") }}</th>
                <th>{{ t("table_marriage_type") }}</th>
                <th>{{ t("table_counterparty") }}</th>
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
                  <a class="btn btn-ghost btn-sm" :href="`/app/proposals/${proposal.id}`">{{ t("view") }}</a>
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
import { useI18n } from "vue-i18n";
import { listMyProposals } from "../../telefunc/seeker.telefunc";
import { getMe } from "../../telefunc/auth.telefunc";

const { t } = useI18n();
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
      error.value = t("not_seeker_access");
      loading.value = false;
      return;
    }
    proposals.value = await listMyProposals();
  } catch (err) {
    error.value = err instanceof Error ? err.message : t("unable_load_proposals");
  } finally {
    loading.value = false;
  }
});
</script>
