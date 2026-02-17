<!--
Copyright (C) 2026 Tazweej Online Team
SPDX-License-Identifier: AGPL-3.0-only
-->

<script lang="ts" setup>
import { onMounted, ref } from "vue";
import { useI18n } from "vue-i18n";

const { t } = useI18n();
const csrfToken = ref("");
const error = ref("");
const username = ref("");
const password = ref("");

onMounted(async () => {
  try {
    const response = await fetch("/api/auth/csrf");
    if (!response.ok) throw new Error("Failed to load CSRF token.");
    const data = (await response.json()) as { csrfToken?: string };
    csrfToken.value = data.csrfToken ?? "";
  } catch (err) {
    error.value = err instanceof Error ? err.message : "Unable to initialize sign-in.";
  }
});
</script>

<template>
  <div class="grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-start animate-fade-in-up max-w-5xl mx-auto py-12 px-4">
    <!-- Login Card -->
    <div class="card bg-white shadow-xl border border-[color:var(--sand-2)]">
      <div class="card-body p-8">
        <div class="mb-6">
          <h1 class="text-3xl font-bold text-[color:var(--ink-0)] mb-2">{{ t("sign_in_title") }}</h1>
          <p class="text-[color:var(--ink-1)] text-opacity-80">{{ t("sign_in_desc") }}</p>
        </div>

        <form class="flex flex-col gap-5" method="post" action="/api/auth/callback/credentials">
          <input type="hidden" name="csrfToken" :value="csrfToken" />
          <input type="hidden" name="callbackUrl" value="/onboarding/role" />

          <div class="form-control w-full">
            <label class="label">
              <span class="label-text font-medium text-[color:var(--ink-0)]">{{ t("username") }}</span>
            </label>
            <input
              v-model="username"
              name="username"
              class="input input-bordered w-full h-12 bg-[color:var(--sand-0)] focus:border-[color:var(--accent-1)] focus:outline-none"
              :class="{ 'input-error': error }"
              required
            />
          </div>

          <div class="form-control w-full">
            <label class="label">
              <span class="label-text font-medium text-[color:var(--ink-0)]">{{ t("password") }}</span>
            </label>
            <input
              v-model="password"
              type="password"
              name="password"
              class="input input-bordered w-full h-12 bg-[color:var(--sand-0)] focus:border-[color:var(--accent-1)] focus:outline-none"
              :class="{ 'input-error': error }"
              required
            />
          </div>

          <button
            class="btn btn-primary w-full h-12 text-lg font-medium mt-2 shadow-md hover:shadow-lg transition-all"
            type="submit"
            :disabled="!csrfToken"
          >
            <span v-if="!csrfToken" class="loading loading-spinner loading-sm"></span>
            {{ csrfToken ? t("sign_in") : t("loading") }}
          </button>

          <div v-if="error" class="alert alert-error text-sm mt-2 shadow-sm rounded-lg flex items-center gap-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="stroke-current shrink-0 h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span>{{ error }}</span>
          </div>
        </form>
      </div>
    </div>

    <!-- Info Card -->
    <div class="card bg-white/60 shadow-lg border border-[color:var(--sand-2)] backdrop-blur-sm">
      <div class="card-body p-8">
        <h2 class="card-title text-2xl font-serif text-[color:var(--ink-0)] mb-4">{{ t("what_to_expect") }}</h2>
        <p class="text-[color:var(--ink-1)] leading-relaxed mb-6">
          {{ t("what_to_expect_desc") }}
        </p>

        <div
          class="alert bg-[color:var(--sand-1)] text-[color:var(--ink-1)] border border-[color:var(--sand-2)] text-sm mb-6 rounded-lg p-4"
        >
          <div class="flex gap-3">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              class="stroke-[color:var(--accent-1)] shrink-0 w-6 h-6"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              ></path>
            </svg>
            <span class="font-medium">{{ t("mvp_notice") }}</span>
          </div>
        </div>

        <div class="divider my-2 opacity-50"></div>

        <div class="flex flex-wrap gap-2 pt-2">
          <a href="/compliance" class="btn btn-ghost hover:bg-[color:var(--sand-1)]">{{ t("compliance") }}</a>
          <a href="/disclaimer" class="btn btn-ghost hover:bg-[color:var(--sand-1)]">{{ t("disclaimer") }}</a>
        </div>
      </div>
    </div>
  </div>
</template>
