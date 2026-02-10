<!--
Copyright (C) 2026 Tazweej Team
SPDX-License-Identifier: AGPL-3.0-only
-->

<template>
  <section class="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
    <div>
      <div class="badge badge-outline mb-4">Open-source · Not-for-profit</div>
      <h1 class="text-5xl leading-tight md:text-6xl">A privacy-first path to marriage, guided with dignity.</h1>
      <p class="text-lg text-[color:var(--ink-1)]">
        Tazweej is a Sharia-compliant matchmaking platform that centers guardianship, consent, and mediated
        communication. Seekers register themselves, choose a matchmaker, and progress through proposals without public
        browsing.
      </p>
      <div class="mt-6 flex flex-wrap gap-3">
        <a class="btn btn-primary" href="/login">Sign in to start</a>
        <a class="btn btn-ghost" href="/compliance">Read compliance rules</a>
      </div>
      <div class="mt-6 flex flex-wrap gap-4 text-sm text-[color:var(--ink-1)]">
        <div class="flex items-center gap-2">
          <span class="badge badge-sm badge-success"></span>
          <span>No public directory</span>
        </div>
        <div class="flex items-center gap-2">
          <span class="badge badge-sm badge-success"></span>
          <span>Wali-first support</span>
        </div>
        <div class="flex items-center gap-2">
          <span class="badge badge-sm badge-success"></span>
          <span>Consent audit trail</span>
        </div>
      </div>
    </div>
    <div class="card border border-[color:var(--sand-2)] bg-white/80 shadow-sm">
      <div class="card-body gap-4">
        <h2 class="text-3xl">How it works</h2>
        <ul class="steps steps-vertical">
          <li class="step step-primary">Create your seeker or matchmaker account</li>
          <li class="step step-primary">Seekers choose a matchmaker to represent them</li>
          <li class="step">Matchmakers exchange proposals with pseudonymous summaries</li>
          <li class="step">Consent and wali steps are recorded before reveal</li>
        </ul>
        <div class="alert bg-[color:var(--sand-1)] text-sm">
          <span>
            Tazweej does not provide legal or religious rulings. Users are responsible for compliance with local law and
            scholarly guidance.
          </span>
        </div>
      </div>
    </div>
  </section>

  <section class="mt-12 grid gap-6 md:grid-cols-3">
    <div class="card border border-[color:var(--sand-2)] bg-white/80 shadow-sm">
      <div class="card-body">
        <h3>Guarded privacy</h3>
        <p>
          Seeker profiles are only visible to their selected matchmaker and to other matchmakers through proposal
          summaries.
        </p>
      </div>
    </div>
    <div class="card border border-[color:var(--sand-2)] bg-white/80 shadow-sm">
      <div class="card-body">
        <h3>Mediated communication</h3>
        <p>There is no direct 1:1 chat in the MVP. Matchmakers manage proposals and help coordinate consent steps.</p>
      </div>
    </div>
    <div class="card border border-[color:var(--sand-2)] bg-white/80 shadow-sm">
      <div class="card-body">
        <h3>Sharia-aware workflows</h3>
        <p>
          Misyar and Mutah proposals are strictly validated by sect. Wali requirements and consent trails are captured
          in the proposal timeline.
        </p>
      </div>
    </div>
  </section>
</template>
