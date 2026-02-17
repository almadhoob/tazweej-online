<!--
Copyright (C) 2026 Tazweej Online Team
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
  <div class="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
    <div class="card border border-[color:var(--sand-2)] bg-white/80 shadow-sm">
      <div class="card-body">
        <h1>Create Your Matchmaker Card</h1>
        <p>This public card helps seekers choose you without exposing their profiles.</p>
        <form class="mt-4 grid gap-4" @submit.prevent="submit">
          <label class="form-control">
            <span class="label-text">Display name</span>
            <input v-model="form.displayName" class="input input-bordered" required />
          </label>
          <div class="grid gap-4 md:grid-cols-2">
            <label class="form-control">
              <span class="label-text">Gender</span>
              <select v-model="form.gender" class="select select-bordered" required>
                <option value="">Select</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </label>
            <label class="form-control">
              <span class="label-text">Sect focus</span>
              <select v-model="form.sectFocus" class="select select-bordered">
                <option value="">All seekers</option>
                <option value="sunni">Sunni</option>
                <option value="shia">Shia</option>
                <option value="both">Both</option>
              </select>
            </label>
          </div>
          <label class="form-control">
            <span class="label-text">Location</span>
            <input v-model="form.location" class="input input-bordered" required />
          </label>
          <label class="form-control">
            <span class="label-text">Short bio</span>
            <textarea v-model="form.bio" class="textarea textarea-bordered" rows="4"></textarea>
          </label>
          <button class="btn btn-primary" type="submit" :disabled="busy">
            {{ busy ? "Saving..." : "Create card" }}
          </button>
          <div v-if="error" class="alert alert-warning text-sm">{{ error }}</div>
        </form>
      </div>
    </div>
    <div class="card border border-[color:var(--sand-2)] bg-white/80 shadow-sm">
      <div class="card-body">
        <h2 class="text-2xl">Privacy reminder</h2>
        <p>
          Seekers are never publicly listed. Your card is visible so seekers can choose you, but their details are only
          shared through proposals.
        </p>
        <div class="alert bg-[color:var(--sand-1)] text-sm">
          <span>Verification badges are placeholders in MVP and should be manually validated.</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, ref } from "vue";
import { usePageContext } from "vike-vue/usePageContext";
import { createMatchmakerProfile } from "../../../telefunc/onboarding.telefunc";
import { getMe } from "../../../telefunc/auth.telefunc";

const pageContext = usePageContext();
const busy = ref(false);
const error = ref("");
const form = ref({
  displayName: "",
  gender: "",
  sectFocus: "",
  location: "",
  bio: "",
});

onMounted(async () => {
  if (!pageContext.session?.user?.id) return;
  try {
    const me = await getMe();
    if (me.user.role !== "matchmaker") {
      error.value = "Your account is not set as a matchmaker.";
      return;
    }
    if (me.matchmakerProfile) {
      window.location.href = "/m";
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : "Unable to load profile.";
  }
});

const submit = async () => {
  if (busy.value) return;
  busy.value = true;
  error.value = "";
  try {
    await createMatchmakerProfile({
      displayName: form.value.displayName,
      gender: form.value.gender as "male" | "female",
      sectFocus: form.value.sectFocus as "sunni" | "shia" | "both" | "",
      location: form.value.location,
      bio: form.value.bio || null,
    });
    window.location.href = "/m";
  } catch (err) {
    error.value = err instanceof Error ? err.message : "Unable to save card.";
  } finally {
    busy.value = false;
  }
};
</script>
