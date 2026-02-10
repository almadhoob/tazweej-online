<!--
Copyright (C) 2026 Tazweej Team
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
  <div class="card border border-[color:var(--sand-2)] bg-white/80 shadow-sm">
    <div class="card-body">
      <h1>Sharia Compliance</h1>
      <p>
        Tazweej is designed to support marriage-focused matchmaking with mediated communication. This page summarizes
        the platform rules and expectations for respectful conduct.
      </p>
      <div class="mt-4 grid gap-4 md:grid-cols-2">
        <div class="alert bg-[color:var(--sand-1)]">
          <div>
            <h3 class="mb-2 text-xl">Core Rules</h3>
            <ul class="list-disc pl-6">
              <li>No public browsing of seeker profiles.</li>
              <li>Matchmakers mediate all contact in MVP.</li>
              <li>Consent is required for any proposal progression.</li>
              <li>Wali involvement is respected and recorded.</li>
            </ul>
          </div>
        </div>
        <div class="alert bg-[color:var(--sand-1)]">
          <div>
            <h3 class="mb-2 text-xl">Marriage Types</h3>
            <ul class="list-disc pl-6">
              <li>Standard marriage: available to all Muslim seekers.</li>
              <li>Misyar: Sunni-only and validated for both parties.</li>
              <li>Mutah: Shia-only with duration and conditions required.</li>
            </ul>
          </div>
        </div>
      </div>
      <div class="mt-4">
        <h3 class="text-2xl">Respectful Conduct</h3>
        <p>
          Treat all participants with dignity. Matchmakers are expected to protect privacy, verify information where
          possible, and document consent steps. Seekers should keep their wali informed where required.
        </p>
      </div>
      <div class="mt-4 flex flex-wrap gap-3">
        <a href="/login" class="btn btn-primary">Get Started</a>
        <a href="/disclaimer" class="btn btn-ghost">Read Disclaimer</a>
      </div>
    </div>
  </div>
</template>
