<!--
Copyright (C) 2026 Tazweej Online Team
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1>{{ t("your_profile") }}</h1>
        <p class="text-sm text-[color:var(--ink-1)]">{{ t("profile_desc") }}</p>
      </div>
      <a href="/app" class="btn btn-ghost">{{ t("back_to_dashboard") }}</a>
    </div>

    <div v-if="!isAuthed" class="alert alert-warning">
      <span>{{ t("please_sign_in_profile") }}</span>
      <a href="/login" class="btn btn-sm btn-primary ml-auto">{{ t("sign_in") }}</a>
    </div>

    <div v-else class="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
      <div class="card border border-[color:var(--sand-2)] bg-white/80 shadow-sm">
        <div class="card-body">
          <h2 class="text-2xl">{{ t("profile_details") }}</h2>
          <form class="mt-4 grid gap-4" @submit.prevent="saveProfile">
            <div class="grid gap-4 md:grid-cols-2">
              <label class="form-control">
                <span class="label-text">{{ t("gender") }}</span>
                <select v-model="form.gender" class="select select-bordered" required>
                  <option value="male">{{ t("male") }}</option>
                  <option value="female">{{ t("female") }}</option>
                </select>
              </label>
              <label class="form-control">
                <span class="label-text">{{ t("sect") }}</span>
                <select v-model="form.sect" class="select select-bordered" required>
                  <option value="sunni">{{ t("sunni") }}</option>
                  <option value="shia">{{ t("shia") }}</option>
                </select>
              </label>
            </div>
            <div class="grid gap-4 md:grid-cols-2">
              <label class="form-control">
                <span class="label-text">{{ t("birth_year") }}</span>
                <input v-model.number="form.birthYear" type="number" class="input input-bordered" required />
              </label>
              <label class="form-control">
                <span class="label-text">{{ t("location") }}</span>
                <input v-model="form.location" class="input input-bordered" required />
              </label>
            </div>
            <label class="form-control">
              <span class="label-text">{{ t("preferences_summary") }}</span>
              <textarea v-model="form.preferences" class="textarea textarea-bordered" rows="3"></textarea>
            </label>
            <label class="form-control">
              <span class="label-text">{{ t("private_notes") }}</span>
              <textarea v-model="form.privateNotes" class="textarea textarea-bordered" rows="3"></textarea>
            </label>
            <div class="form-control">
              <label class="label cursor-pointer justify-start gap-3">
                <input v-model="form.waliRequired" type="checkbox" class="checkbox" />
                <span class="label-text">{{ t("wali_involvement") }}</span>
              </label>
            </div>
            <div v-if="form.waliRequired" class="grid gap-4 md:grid-cols-2">
              <label class="form-control">
                <span class="label-text">{{ t("wali_name") }}</span>
                <input v-model="form.waliName" class="input input-bordered" />
              </label>
              <label class="form-control">
                <span class="label-text">{{ t("wali_contact") }}</span>
                <input v-model="form.waliContact" class="input input-bordered" />
              </label>
            </div>
            <button class="btn btn-primary" type="submit" :disabled="busy">
              {{ busy ? t("saving") : t("save_profile") }}
            </button>
          </form>
        </div>
      </div>

      <div class="card border border-[color:var(--sand-2)] bg-white/80 shadow-sm">
        <div class="card-body">
          <h2 class="text-2xl">{{ t("matchmaker") }}</h2>
          <p class="text-sm text-[color:var(--ink-1)]">
            {{ t("matchmaker_desc") }}
          </p>
          <div v-if="currentMatchmaker" class="mt-3">
            <div class="badge badge-outline">{{ t("current") }}: {{ currentMatchmaker.displayName }}</div>
          </div>
          <div v-if="pendingMatchmaker" class="alert alert-info mt-3 text-sm">
            <span>{{ t("pending_request") }}: {{ pendingMatchmaker.displayName }}</span>
          </div>
          <div class="mt-4">
            <label class="form-control">
              <span class="label-text">{{ t("request_change") }}</span>
              <select v-model.number="matchmakerId" class="select select-bordered">
                <option :value="0">{{ t("select_matchmaker") }}</option>
                <option v-for="matchmaker in matchmakers" :key="matchmaker.id" :value="matchmaker.id">
                  {{ matchmaker.displayName }} ({{ matchmaker.location }})
                </option>
              </select>
            </label>
            <button class="btn btn-ghost mt-3" :disabled="busy || !matchmakerId" @click="requestChange">
              {{ t("request_change") }}
            </button>
          </div>
          <div class="alert bg-[color:var(--sand-1)] mt-4 text-sm">
            <span>{{ t("matchmaker_change_notice") }}</span>
          </div>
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
import { getMySeekerProfile } from "../../../telefunc/seeker.telefunc";
import {
  createOrUpdateSeekerProfile,
  listMatchmakersPublic,
  chooseMatchmaker,
} from "../../../telefunc/onboarding.telefunc";
import { getMe } from "../../../telefunc/auth.telefunc";

const { t } = useI18n();

const pageContext = usePageContext();
const isAuthed = computed(() => Boolean(pageContext.session?.user?.id));
const busy = ref(false);
const error = ref("");
const matchmakers = ref<Array<{ id: number; displayName: string; location: string }>>([]);
const matchmakerId = ref(0);
const currentMatchmaker = ref<{ id: number; displayName: string } | null>(null);
const pendingMatchmaker = ref<{ id: number; displayName: string } | null>(null);

const form = ref({
  gender: "male",
  sect: "sunni",
  birthYear: new Date().getFullYear() - 25,
  location: "",
  waliRequired: false,
  waliName: "",
  waliContact: "",
  preferences: "",
  privateNotes: "",
});

onMounted(async () => {
  if (!isAuthed.value) return;
  try {
    const me = await getMe();
    if (me.user.role !== "seeker") {
      error.value = t("not_seeker_access");
      return;
    }
    const profile = await getMySeekerProfile();
    form.value.gender = profile.gender;
    form.value.sect = profile.sect;
    form.value.birthYear = profile.birthYear;
    form.value.location = profile.location;
    form.value.waliRequired = profile.waliRequired;
    form.value.waliName = profile.waliName ?? "";
    form.value.waliContact = profile.waliContact ?? "";
    form.value.privateNotes = profile.privateNotes ?? "";
    form.value.preferences = profile.preferencesSummary ?? "";
    currentMatchmaker.value = profile.matchmaker ?? null;
    pendingMatchmaker.value = profile.pendingMatchmaker ?? null;
  } catch (err) {
    error.value = err instanceof Error ? err.message : t("unable_load_profile");
  }

  try {
    matchmakers.value = await listMatchmakersPublic();
  } catch (err) {
    error.value = err instanceof Error ? err.message : t("unable_load_matchmakers");
  }
});

const saveProfile = async () => {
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
  } catch (err) {
    error.value = err instanceof Error ? err.message : t("unable_save_profile");
  } finally {
    busy.value = false;
  }
};

const requestChange = async () => {
  if (busy.value || !matchmakerId.value) return;
  busy.value = true;
  error.value = "";
  try {
    await chooseMatchmaker(matchmakerId.value);
    const selected = matchmakers.value.find((m) => m.id === matchmakerId.value) ?? null;
    pendingMatchmaker.value = selected;
    matchmakerId.value = 0;
  } catch (err) {
    error.value = err instanceof Error ? err.message : t("unable_request_change");
  } finally {
    busy.value = false;
  }
};
</script>
