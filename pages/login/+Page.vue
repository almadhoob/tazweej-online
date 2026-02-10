<!--
Copyright (C) 2026 Tazweej Team
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
  <div class="grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-start">
    <div class="card border border-[color:var(--sand-2)] bg-white/80 shadow-sm">
      <div class="card-body">
        <h1>Sign In</h1>
        <p>Use your credentials to access Tazweej. For MVP, any non-empty username works.</p>
        <form class="mt-4 grid gap-4" method="post" action="/api/auth/callback/credentials">
          <input type="hidden" name="csrfToken" :value="csrfToken" />
          <input type="hidden" name="callbackUrl" value="/onboarding/role" />
          <label class="form-control">
            <span class="label-text">Username</span>
            <input v-model="username" name="username" class="input input-bordered" required />
          </label>
          <label class="form-control">
            <span class="label-text">Password</span>
            <input v-model="password" type="password" name="password" class="input input-bordered" required />
          </label>
          <button class="btn btn-primary" type="submit" :disabled="!csrfToken">
            {{ csrfToken ? "Sign in" : "Loading..." }}
          </button>
          <div v-if="error" class="alert alert-warning text-sm">{{ error }}</div>
        </form>
      </div>
    </div>
    <div class="card border border-[color:var(--sand-2)] bg-white/80 shadow-sm">
      <div class="card-body">
        <h2 class="text-3xl">What to expect</h2>
        <p>
          After login, you will select a role (seeker or matchmaker). Seekers build a private profile and select a
          matchmaker. Matchmakers create public cards and manage proposals.
        </p>
        <div class="alert bg-[color:var(--sand-1)] text-sm">
          <span>
            This MVP uses a simplified credential flow. Replace with a production-ready provider before launch.
          </span>
        </div>
        <div class="mt-4 flex flex-wrap gap-3">
          <a href="/compliance" class="btn btn-ghost">Compliance</a>
          <a href="/disclaimer" class="btn btn-ghost">Disclaimer</a>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, ref } from "vue";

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
