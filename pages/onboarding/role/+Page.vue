<!--
Copyright (C) 2026 Tazweej Online Team
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
  <div class="card border border-[color:var(--sand-2)] bg-white/80 shadow-sm">
    <div class="card-body">
      <h1>Choose Your Role</h1>
      <p>Select how you want to participate on Tazweej. You can only set this once.</p>

      <div v-if="!isAuthed" class="alert alert-warning mt-4">
        <span>Please sign in to continue.</span>
        <a href="/login" class="btn btn-sm btn-primary ml-auto">Sign in</a>
      </div>

      <div v-else class="mt-6 grid gap-6 md:grid-cols-2">
        <div class="card border border-[color:var(--sand-2)] bg-[color:var(--sand-1)]">
          <div class="card-body">
            <h2 class="text-2xl">Seeker</h2>
            <p>Create your private profile, select a matchmaker, and review proposals.</p>
            <button class="btn btn-primary mt-2" :disabled="busy" @click="chooseRole('seeker')">
              Continue as seeker
            </button>
          </div>
        </div>
        <div class="card border border-[color:var(--sand-2)] bg-[color:var(--sand-1)]">
          <div class="card-body">
            <h2 class="text-2xl">Matchmaker</h2>
            <p>Create a public card, manage seekers, and mediate proposals.</p>
            <button class="btn btn-primary mt-2" :disabled="busy" @click="chooseRole('matchmaker')">
              Continue as matchmaker
            </button>
          </div>
        </div>
      </div>

      <div v-if="error" class="alert alert-warning mt-4 text-sm">{{ error }}</div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref } from "vue";
import { usePageContext } from "vike-vue/usePageContext";
import { getMe, setRole } from "../../../telefunc/auth.telefunc";

const pageContext = usePageContext();
const isAuthed = computed(() => Boolean(pageContext.session?.user?.id));
const busy = ref(false);
const error = ref("");

onMounted(async () => {
  if (!isAuthed.value) return;
  try {
    const me = await getMe();
    if (me.user.role === "seeker") {
      window.location.href = me.seekerProfile ? "/app" : "/onboarding/seeker";
      return;
    }
    if (me.user.role === "matchmaker") {
      window.location.href = me.matchmakerProfile ? "/m" : "/onboarding/matchmaker";
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : "Unable to load profile.";
  }
});

const chooseRole = async (role: "seeker" | "matchmaker") => {
  if (busy.value) return;
  busy.value = true;
  error.value = "";
  try {
    await setRole(role);
    window.location.href = role === "seeker" ? "/onboarding/seeker" : "/onboarding/matchmaker";
  } catch (err) {
    error.value = err instanceof Error ? err.message : "Unable to set role.";
  } finally {
    busy.value = false;
  }
};
</script>
