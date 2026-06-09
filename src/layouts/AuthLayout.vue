<template>
  <main class="grid min-h-screen bg-ink-50 lg:grid-cols-[1fr_520px]">
    <section class="hidden items-end bg-brand-900 p-10 text-white lg:flex">
      <div class="max-w-xl">
        <p class="text-sm font-semibold uppercase tracking-wider text-brand-100">HR Operations</p>
        <h1 class="mt-4 text-4xl font-semibold leading-tight">Letter management with approval clarity.</h1>
        <p class="mt-4 text-base text-brand-100">
          Manage templates, numbering, approvals, archives, and audit history from one controlled workspace.
        </p>
      </div>
    </section>
    <section class="flex items-center justify-center px-5 py-10">
      <RouterView />
    </section>
  </main>
</template>
