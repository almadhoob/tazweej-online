<!--
Copyright (C) 2026 Tazweej Online Team
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
  <div class="card border border-[color:var(--sand-2)] bg-white/80 shadow-sm">
    <div class="card-body">
      <h1 class="text-3xl">{{ heading }}</h1>
      <p>{{ abortReason }}</p>
      <div class="mt-4 flex flex-wrap gap-3">
        <a href="/" class="btn btn-primary">Return Home</a>
        <a href="/disclaimer" class="btn btn-ghost">Disclaimer</a>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { usePageContext } from "vike-vue/usePageContext";

const pageContext = usePageContext();
let { is404, abortReason } = pageContext;
if (!abortReason) {
  abortReason = is404 ? "This page could not be found." : "Something went wrong.";
}
const heading = is404 ? "Page Not Found" : "Internal Error";
</script>
