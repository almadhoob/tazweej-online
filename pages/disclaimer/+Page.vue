<!--
Copyright (C) 2026 Tazweej Team
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
  <div class="card border border-[color:var(--sand-2)] bg-white/80 shadow-sm">
    <div class="card-body">
      <h1>Disclaimer</h1>
      <p>
        Tazweej provides software tooling for mediated matchmaking. It does not provide legal advice, religious rulings,
        or guarantees of outcome. Users are responsible for complying with local law and scholarly guidance.
      </p>
      <div class="mt-4 space-y-3">
        <div class="alert bg-[color:var(--sand-1)]">
          <span>Matchmakers and seekers must verify information independently.</span>
        </div>
        <div class="alert bg-[color:var(--sand-1)]">
          <span>Any misuse of the platform may result in removal or moderation.</span>
        </div>
        <div class="alert bg-[color:var(--sand-1)]">
          <span>Always follow the requirements of your wali and local laws.</span>
        </div>
      </div>
      <div class="mt-6 flex flex-wrap gap-3">
        <a href="/login" class="btn btn-primary">Sign in</a>
        <a href="/compliance" class="btn btn-ghost">Compliance rules</a>
      </div>
    </div>
  </div>
</template>
