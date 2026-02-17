<!--
Copyright (C) 2026 Tazweej Online Team
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
  <div class="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
    <div class="card border border-[color:var(--sand-2)] bg-white/80 shadow-sm">
      <div class="card-body">
        <h1>{{ t("create_matchmaker_card") }}</h1>
        <p>{{ t("matchmaker_card_desc") }}</p>
        <form class="mt-4 grid gap-4" @submit.prevent="submit">
          <label class="form-control">
            <span class="label-text">{{ t("display_name") }}</span>
            <input v-model="form.displayName" class="input input-bordered" required />
          </label>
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
              <span class="label-text">{{ t("sect_focus") }}</span>
              <select v-model="form.sectFocus" class="select select-bordered">
                <option value="">{{ t("all_seekers") }}</option>
                <option value="sunni">{{ t("sunni") }}</option>
                <option value="shia">{{ t("shia") }}</option>
                <option value="both">{{ t("both") }}</option>
              </select>
            </label>
          </div>
          <label class="form-control">
            <span class="label-text">{{ t("location") }}</span>
            <input v-model="form.location" class="input input-bordered" required />
          </label>
          <label class="form-control">
            <span class="label-text">{{ t("short_bio") }}</span>
            <textarea v-model="form.bio" class="textarea textarea-bordered" rows="4"></textarea>
          </label>
          <button class="btn btn-primary" type="submit" :disabled="busy">
            {{ busy ? t("saving") : t("create_card") }}
          </button>
          <div v-if="error" class="alert alert-warning text-sm">{{ error }}</div>
        </form>
      </div>
    </div>
    <div class="card border border-[color:var(--sand-2)] bg-white/80 shadow-sm">
      <div class="card-body">
        <h2 class="text-2xl">{{ t("privacy_reminder") }}</h2>
        <p>
          {{ t("privacy_reminder_desc") }}
        </p>
        <div class="alert bg-[color:var(--sand-1)] text-sm">
          <span>{{ t("verification_notice") }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, ref } from "vue";
import { usePageContext } from "vike-vue/usePageContext";
import { useI18n } from "vue-i18n";
import { createMatchmakerProfile } from "../../../telefunc/onboarding.telefunc";
import { getMe } from "../../../telefunc/auth.telefunc";

const { t } = useI18n();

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
      error.value = t("not_matchmaker");
      return;
    }
    if (me.matchmakerProfile) {
      window.location.href = "/m";
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : t("unable_load_profile");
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
    error.value = err instanceof Error ? err.message : t("unable_save_card");
  } finally {
    busy.value = false;
  }
};
</script>
