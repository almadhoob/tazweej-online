<!--
Copyright (C) 2026 Tazweej Online Team
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
  <div class="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
    <div class="card border border-[color:var(--sand-2)] bg-white/80 shadow-sm">
      <div class="card-body">
        <h1>{{ t("create_seeker_profile") }}</h1>
        <p>{{ t("seeker_profile_desc") }}</p>

        <form class="mt-4 grid gap-4" @submit.prevent="submit">
          <div class="grid gap-4 md:grid-cols-2">
            <label class="form-control">
              <span class="label-text">{{ t("gender") }}</span>
              <select v-model="form.gender" class="select select-bordered" required>
                <option value="">{{ t("select") }}</option>
                <option value="male">{{ t("male") }}</option>
                <option value="female">{{ t("female") }}</option>
              </select>
            </label>
            <label class="form-control">
              <span class="label-text">{{ t("sect") }}</span>
              <select v-model="form.sect" class="select select-bordered" required>
                <option value="">{{ t("select") }}</option>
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

          <div class="mt-4">
            <h3 class="text-2xl">{{ t("choose_matchmaker") }}</h3>
            <p class="text-sm text-[color:var(--ink-1)]">{{ t("only_public_cards") }}</p>
            <div v-if="loadingMatchmakers" class="mt-3 text-sm">{{ t("loading_matchmakers") }}</div>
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
                    <span class="badge badge-outline">{{ matchmaker.sectFocus || t("all") }}</span>
                    <span v-if="matchmaker.isVerified" class="badge badge-success">{{ t("verified") }}</span>
                  </div>
                  <p v-if="matchmaker.bio" class="text-sm">{{ matchmaker.bio }}</p>
                </div>
              </label>
            </div>
          </div>

          <button class="btn btn-primary mt-4" type="submit" :disabled="busy">
            {{ busy ? t("saving") : t("create_profile") }}
          </button>
          <div v-if="error" class="alert alert-warning text-sm">{{ error }}</div>
        </form>
      </div>
    </div>
    <div class="card border border-[color:var(--sand-2)] bg-white/80 shadow-sm">
      <div class="card-body">
        <h2 class="text-2xl">{{ t("privacy_safeguards") }}</h2>
        <p>{{ t("privacy_safeguards_desc") }}</p>
        <div class="alert bg-[color:var(--sand-1)] text-sm">
          <span>{{ t("sect_validation_notice") }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, ref } from "vue";
import { usePageContext } from "vike-vue/usePageContext";
import { useI18n } from "vue-i18n";
import {
  createOrUpdateSeekerProfile,
  listMatchmakersPublic,
  chooseMatchmaker,
} from "../../../telefunc/onboarding.telefunc";
import { getMe } from "../../../telefunc/auth.telefunc";

const { t } = useI18n();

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
      error.value = t("not_seeker");
      return;
    }
    if (me.seekerProfile && me.seekerProfile.matchmakerId) {
      window.location.href = "/app";
      return;
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : t("unable_load_profile");
  }

  try {
    matchmakers.value = await listMatchmakersPublic();
  } catch (err) {
    error.value = err instanceof Error ? err.message : t("unable_load_matchmakers");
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
      throw new Error(t("select_matchmaker_error"));
    }
    await chooseMatchmaker(form.value.matchmakerId);
    window.location.href = "/app";
  } catch (err) {
    error.value = err instanceof Error ? err.message : t("unable_save_profile");
  } finally {
    busy.value = false;
  }
};
</script>
