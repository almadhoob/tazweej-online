<!--
Copyright (C) 2026 Tazweej Online Team
SPDX-License-Identifier: AGPL-3.0-only
-->

<script lang="ts" setup>
import { useI18n } from "vue-i18n";
const { t } = useI18n();
</script>

<template>
  <div class="card border border-[color:var(--sand-2)] bg-white/80 shadow-sm animate-fade-in-up">
    <div class="card-body">
      <h1>{{ t("disclaimer") }}</h1>
      <p>
        {{ t("disclaimer_intro") }}
      </p>
      <div class="mt-4 space-y-3">
        <div class="alert bg-[color:var(--sand-1)]">
          <span>{{ t("d_1") }}</span>
        </div>
        <div class="alert bg-[color:var(--sand-1)]">
          <span>{{ t("d_2") }}</span>
        </div>
        <div class="alert bg-[color:var(--sand-1)]">
          <span>{{ t("d_3") }}</span>
        </div>
      </div>
      <div class="mt-6 flex flex-wrap gap-3">
        <a href="/login" class="btn btn-primary">{{ t("sign_in") }}</a>
        <a href="/compliance" class="btn btn-ghost">{{ t("compliance_rules") }}</a>
      </div>
    </div>
  </div>
</template>
