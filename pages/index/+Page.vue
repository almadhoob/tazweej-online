<!--
Copyright (C) 2026 Tazweej Online Team
SPDX-License-Identifier: AGPL-3.0-only
-->

<script lang="ts" setup>
import { useI18n } from "vue-i18n";
const { t } = useI18n();
</script>

<template>
  <section class="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center animate-fade-in-up">
    <div>
      <div class="badge badge-outline mb-4">{{ t("index_badge") }}</div>
      <h1
        class="text-5xl leading-tight md:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-[color:var(--ink-0)] to-[color:var(--accent-1)]"
      >
        {{ t("index_title") }}
      </h1>
      <p class="text-lg text-[color:var(--ink-1)] mt-4 mb-8">
        {{ t("index_description") }}
      </p>
      <div class="mt-6 flex flex-wrap gap-3">
        <a class="btn btn-primary btn-lg shadow-lg hover:shadow-xl transition-all" href="/login">{{
          t("sign_in_start")
        }}</a>
        <a class="btn btn-ghost btn-lg" href="/compliance">{{ t("read_compliance") }}</a>
      </div>
      <div class="mt-8 flex flex-wrap gap-4 text-sm text-[color:var(--ink-1)]">
        <div class="flex items-center gap-2">
          <span class="badge badge-xs badge-success indicator-item"></span>
          <span>{{ t("no_public_directory") }}</span>
        </div>
        <div class="flex items-center gap-2">
          <span class="badge badge-xs badge-success"></span>
          <span>{{ t("wali_first_support") }}</span>
        </div>
        <div class="flex items-center gap-2">
          <span class="badge badge-xs badge-success"></span>
          <span>{{ t("consent_audit_trail") }}</span>
        </div>
      </div>
    </div>
    <div
      class="card border border-[color:var(--sand-2)] bg-white/80 shadow-xl hover:shadow-2xl transition-all duration-300"
    >
      <div class="card-body gap-4">
        <h2 class="text-3xl font-serif">{{ t("how_it_works") }}</h2>
        <ul class="steps steps-vertical">
          <li class="step step-primary">{{ t("step_1") }}</li>
          <li class="step step-primary">{{ t("step_2") }}</li>
          <li class="step">{{ t("step_3") }}</li>
          <li class="step">{{ t("step_4") }}</li>
        </ul>
        <div class="alert bg-[color:var(--sand-1)] text-sm shadow-inner">
          <span>
            {{ t("disclaimer_text") }}
          </span>
        </div>
      </div>
    </div>
  </section>

  <section class="mt-12 grid gap-6 md:grid-cols-3 animate-fade-in-up delay-100">
    <div
      class="card border border-[color:var(--sand-2)] bg-white/80 shadow-sm hover:-translate-y-1 transition-transform duration-300"
    >
      <div class="card-body">
        <h3 class="text-xl font-bold mb-2">{{ t("guarded_privacy") }}</h3>
        <p>
          {{ t("guarded_privacy_desc") }}
        </p>
      </div>
    </div>
    <div
      class="card border border-[color:var(--sand-2)] bg-white/80 shadow-sm hover:-translate-y-1 transition-transform duration-300"
    >
      <div class="card-body">
        <h3 class="text-xl font-bold mb-2">{{ t("mediated_communication") }}</h3>
        <p>{{ t("mediated_communication_desc") }}</p>
      </div>
    </div>
    <div
      class="card border border-[color:var(--sand-2)] bg-white/80 shadow-sm hover:-translate-y-1 transition-transform duration-300"
    >
      <div class="card-body">
        <h3 class="text-xl font-bold mb-2">{{ t("Shariahh_aware") }}</h3>
        <p>
          {{ t("Shariahh_aware_desc") }}
        </p>
      </div>
    </div>
  </section>
</template>
