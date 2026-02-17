<!--
Copyright (C) 2026 Tazweej Online Team
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
  <div class="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
    <div class="card border border-[color:var(--sand-2)] bg-white/80 shadow-sm">
      <div class="card-body">
        <h1>Create Your Seeker Profile</h1>
        <p>Your profile is private and only shared with your selected matchmaker.</p>

        <form class="mt-4 grid gap-4" @submit.prevent="submit">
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
              <span class="label-text">Sect</span>
              <select v-model="form.sect" class="select select-bordered" required>
                <option value="">Select</option>
                <option value="sunni">Sunni</option>
                <option value="shia">Shia</option>
              </select>
            </label>
          </div>
          <div class="grid gap-4 md:grid-cols-2">
            <label class="form-control">
              <span class="label-text">Birth year</span>
              <input v-model.number="form.birthYear" type="number" class="input input-bordered" required />
            </label>
            <label class="form-control">
              <span class="label-text">Location</span>
              <input v-model="form.location" class="input input-bordered" required />
            </label>
          </div>
          <label class="form-control">
            <span class="label-text">Preferences summary</span>
            <textarea v-model="form.preferences" class="textarea textarea-bordered" rows="3"></textarea>
          </label>
          <label class="form-control">
            <span class="label-text">Private notes to matchmaker</span>
            <textarea v-model="form.privateNotes" class="textarea textarea-bordered" rows="3"></textarea>
          </label>
          <div class="form-control">
            <label class="label cursor-pointer justify-start gap-3">
              <input v-model="form.waliRequired" type="checkbox" class="checkbox" />
              <span class="label-text">Wali involvement required</span>
            </label>
          </div>
          <div v-if="form.waliRequired" class="grid gap-4 md:grid-cols-2">
            <label class="form-control">
              <span class="label-text">Wali name</span>
              <input v-model="form.waliName" class="input input-bordered" />
            </label>
            <label class="form-control">
              <span class="label-text">Wali contact</span>
              <input v-model="form.waliContact" class="input input-bordered" />
            </label>
          </div>

          <div class="mt-4">
            <h3 class="text-2xl">Choose a matchmaker</h3>
            <p class="text-sm text-[color:var(--ink-1)]">Only public cards are shown.</p>
            <div v-if="loadingMatchmakers" class="mt-3 text-sm">Loading matchmakers...</div>
            <div v-else class="mt-4 grid gap-4 md:grid-cols-2">
              <label
                v-for="matchmaker in matchmakers"
                :key="matchmaker.id"
                class="card border border-[color:var(--sand-2)] bg-[color:var(--sand-1)]"
              >
                <div class="card-body">
                  <div class="flex items-center justify-between">
                    <h4 class="text-xl">{{ matchmaker.displayName }}</h4>
                    <input v-model.number="form.matchmakerId" type="radio" class="radio" :value="matchmaker.id" />
                  </div>
                  <p class="text-sm">{{ matchmaker.location }}</p>
                  <div class="flex flex-wrap gap-2 text-xs">
                    <span class="badge badge-outline">{{ matchmaker.gender }}</span>
                    <span class="badge badge-outline">{{ matchmaker.sectFocus || "all" }}</span>
                    <span v-if="matchmaker.isVerified" class="badge badge-success">Verified</span>
                  </div>
                  <p v-if="matchmaker.bio" class="text-sm">{{ matchmaker.bio }}</p>
                </div>
              </label>
            </div>
          </div>

          <button class="btn btn-primary mt-4" type="submit" :disabled="busy">
            {{ busy ? "Saving..." : "Create profile" }}
          </button>
          <div v-if="error" class="alert alert-warning text-sm">{{ error }}</div>
        </form>
      </div>
    </div>
    <div class="card border border-[color:var(--sand-2)] bg-white/80 shadow-sm">
      <div class="card-body">
        <h2 class="text-2xl">Privacy safeguards</h2>
        <p>Your profile is not publicly listed. Matchmakers will only see your details after you select them.</p>
        <div class="alert bg-[color:var(--sand-1)] text-sm">
          <span>Misyar and Mutah proposals are validated by sect before sending.</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, ref } from "vue";
import { usePageContext } from "vike-vue/usePageContext";
import {
  createOrUpdateSeekerProfile,
  listMatchmakersPublic,
  chooseMatchmaker,
} from "../../../telefunc/onboarding.telefunc";
import { getMe } from "../../../telefunc/auth.telefunc";

const pageContext = usePageContext();
const busy = ref(false);
const error = ref("");
const loadingMatchmakers = ref(true);
const matchmakers = ref<
  Array<{
    id: number;
    displayName: string;
    gender: string;
    sectFocus: string | null;
    location: string;
    bio: string | null;
    isVerified: boolean;
  }>
>([]);

const form = ref({
  gender: "",
  sect: "",
  birthYear: new Date().getFullYear() - 25,
  location: "",
  waliRequired: false,
  waliName: "",
  waliContact: "",
  preferences: "",
  privateNotes: "",
  matchmakerId: 0,
});

onMounted(async () => {
  if (!pageContext.session?.user?.id) return;
  try {
    const me = await getMe();
    if (me.user.role !== "seeker") {
      error.value = "Your account is not set as a seeker.";
      return;
    }
    if (me.seekerProfile && me.seekerProfile.matchmakerId) {
      window.location.href = "/app";
      return;
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : "Unable to load profile.";
  }

  try {
    matchmakers.value = await listMatchmakersPublic();
  } catch (err) {
    error.value = err instanceof Error ? err.message : "Unable to load matchmakers.";
  } finally {
    loadingMatchmakers.value = false;
  }
});

const submit = async () => {
  if (busy.value) return;
  busy.value = true;
  error.value = "";
  try {
    await createOrUpdateSeekerProfile({
      gender: form.value.gender as "male" | "female",
      sect: form.value.sect as "sunni" | "shia",
      birthYear: form.value.birthYear,
      location: form.value.location,
      waliRequired: form.value.waliRequired,
      waliName: form.value.waliName || null,
      waliContact: form.value.waliContact || null,
      preferencesJson: JSON.stringify({ summary: form.value.preferences || "" }),
      privateNotes: form.value.privateNotes || null,
    });
    if (!form.value.matchmakerId) {
      throw new Error("Please select a matchmaker.");
    }
    await chooseMatchmaker(form.value.matchmakerId);
    window.location.href = "/app";
  } catch (err) {
    error.value = err instanceof Error ? err.message : "Unable to save profile.";
  } finally {
    busy.value = false;
  }
};
</script>
