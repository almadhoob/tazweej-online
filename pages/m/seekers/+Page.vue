<!--
Copyright (C) 2026 Tazweej Online Team
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1>Assigned Seekers</h1>
        <p class="text-sm text-[color:var(--ink-1)]">Only seekers who selected you are listed here.</p>
      </div>
      <a href="/m" class="btn btn-ghost">Back to dashboard</a>
    </div>

    <div v-if="loading" class="text-sm">Loading seekers...</div>
    <div v-else-if="error" class="alert alert-warning text-sm">{{ error }}</div>

    <div v-else class="space-y-6">
      <div class="card border border-[color:var(--sand-2)] bg-white/80 shadow-sm">
        <div class="card-body">
          <h2 class="text-2xl">Current seekers</h2>
          <div v-if="assigned.length === 0" class="text-sm text-[color:var(--ink-1)]">No seekers assigned yet.</div>
          <div v-else class="overflow-x-auto">
            <table class="table">
              <thead>
                <tr>
                  <th>Pseudonym</th>
                  <th>Gender</th>
                  <th>Sect</th>
                  <th>Location</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="seeker in assigned" :key="seeker.id">
                  <td>{{ seeker.publicCode }}</td>
                  <td>{{ seeker.gender }}</td>
                  <td>{{ seeker.sect }}</td>
                  <td>{{ seeker.location }}</td>
                  <td>
                    <a class="btn btn-ghost btn-sm" :href="`/m/seekers/${seeker.id}`">View</a>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="card border border-[color:var(--sand-2)] bg-white/80 shadow-sm">
        <div class="card-body">
          <h2 class="text-2xl">Pending transfer requests</h2>
          <div v-if="pending.length === 0" class="text-sm text-[color:var(--ink-1)]">No pending requests.</div>
          <div v-else class="overflow-x-auto">
            <table class="table">
              <thead>
                <tr>
                  <th>Pseudonym</th>
                  <th>Gender</th>
                  <th>Sect</th>
                  <th>Location</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="seeker in pending" :key="seeker.id">
                  <td>{{ seeker.publicCode }}</td>
                  <td>{{ seeker.gender }}</td>
                  <td>{{ seeker.sect }}</td>
                  <td>{{ seeker.location }}</td>
                  <td>
                    <button class="btn btn-ghost btn-sm" :disabled="busy" @click="approve(seeker.id)">
                      Approve transfer
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { onMounted, ref } from "vue";
import { listAssignedSeekers, approveMatchmakerChange } from "../../../telefunc/matchmaker.telefunc";

const loading = ref(true);
const error = ref("");
const busy = ref(false);
const assigned = ref<Array<{ id: number; publicCode: string; gender: string; sect: string; location: string }>>([]);
const pending = ref<Array<{ id: number; publicCode: string; gender: string; sect: string; location: string }>>([]);

const load = async () => {
  try {
    const data = await listAssignedSeekers();
    assigned.value = data.assigned;
    pending.value = data.pendingRequests;
  } catch (err) {
    error.value = err instanceof Error ? err.message : "Unable to load seekers.";
  } finally {
    loading.value = false;
  }
};

onMounted(load);

const approve = async (seekerId: number) => {
  if (busy.value) return;
  busy.value = true;
  error.value = "";
  try {
    await approveMatchmakerChange(seekerId);
    await load();
  } catch (err) {
    error.value = err instanceof Error ? err.message : "Unable to approve transfer.";
  } finally {
    busy.value = false;
  }
};
</script>
