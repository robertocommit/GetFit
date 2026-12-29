<script lang="ts">
  import { orsoStats } from '$lib/orso';
  import type { Session } from '$lib/types';
  let { sessions }: { sessions: Session[] } = $props();
  const stats = $derived(orsoStats(sessions));
</script>

<section class="card mt-6 overflow-hidden">
  <div class="bg-ink p-5 text-white">
    <p class="text-xs font-bold uppercase tracking-widest text-lime">Progetto Orso · Ticinallo 2028</p>
    <h2 class="mt-2 text-xl font-bold">Gennaio – marzo 2027</h2>
    <p class="mt-1 text-sm text-white/80">{stats.total} sedute completate{#if stats.timed}&nbsp;· {stats.withinHour} su {stats.timed} cronometrate entro 60 min{/if}</p>
  </div>
  <div class="p-5">
    <p class="eyebrow">Sedute con lavoro specifico</p>
    <div class="my-4 grid grid-cols-3 gap-2">
      {#each [['Piedi',stats.feet],['Core',stats.core],['Collo',stats.neck]] as item}
        <div class="rounded-xl bg-cream p-3"><strong class="block text-xl">{item[1]}</strong><span class="text-xs">{item[0]}</span></div>
      {/each}
    </div>
    <p class="eyebrow">Carico dell’ultima serie</p>
    <p class="mt-2 text-xs leading-5 text-muted">Confronta le ultime due sedute con peso registrato per ciascun esercizio.</p>
    {#each stats.lifts as lift}
      <div class="mt-3 border-t border-black/5 pt-3 text-sm">
        <p class="font-bold">{lift.exercise.name}</p>
        <div class="mt-1 flex flex-wrap gap-3 text-xs text-muted">
          {#each lift.history.slice(-2) as entry}
            <span>{entry.date.slice(5).split('-').reverse().join('/')} · <strong class="text-moss">{entry.weight} {lift.exercise.unit}{lift.exercise.id !== 'carry' && entry.reps ? ' × ' + entry.reps : ''}</strong></span>
          {:else}
            <span>In attesa del primo carico</span>
          {/each}
        </div>
      </div>
    {/each}
  </div>
</section>
