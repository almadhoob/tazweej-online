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
      <h1>{{ t("compliance_title") }}</h1>
      <p>
        {{ t("compliance_intro") }}
      </p>
      <div class="mt-4 grid gap-4 md:grid-cols-2">
        <div class="alert bg-[color:var(--sand-1)]">
          <div>
            <h3 class="mb-2 text-xl">{{ t("core_rules") }}</h3>
            <ul class="list-disc pl-6">
              <li>{{ t("cr_1") }}</li>
              <li>{{ t("cr_2") }}</li>
              <li>{{ t("cr_3") }}</li>
              <li>{{ t("cr_4") }}</li>
            </ul>
          </div>
        </div>
        <div class="alert bg-[color:var(--sand-1)]">
          <div>
            <h3 class="mb-2 text-xl">{{ t("marriage_types") }}</h3>
            <ul class="list-disc pl-6">
              <li>{{ t("mt_1") }}</li>
              <li>{{ t("mt_2") }}</li>
              <li>{{ t("mt_3") }}</li>
            </ul>
          </div>
        </div>
      </div>
      <div class="mt-4">
        <h3 class="text-2xl">{{ t("respectful_conduct") }}</h3>
        <p>
          {{ t("rc_desc") }}
        </p>
      </div>
      <div class="mt-4 flex flex-wrap gap-3">
        <a href="/login" class="btn btn-primary">{{ t("get_started") }}</a>
        <a href="/disclaimer" class="btn btn-ghost">{{ t("read_disclaimer") }}</a>
      </div>
    </div>
  </div>
</template>
