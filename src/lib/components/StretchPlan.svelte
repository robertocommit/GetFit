<script lang="ts">
  import { ChevronDown, Volume2, ArrowUp } from '@lucide/svelte';
  import { sequence, exercises, total, preparationTime, durationLabel, clock } from '$lib/stretch';
  import StretchPose from './StretchPose.svelte';
  let { preview, future }: { preview: () => void; future: boolean } = $props();
  let expanded = $state(sequence.map((_,i) => i === 0));
</script>

<section class="mt-7">
  <div class="mb-3 flex items-center justify-between">
    <h2 class="text-xl font-extrabold tracking-tight">La sequenza</h2>
    <button class="py-2 text-sm font-bold text-moss underline underline-offset-4" onclick={() => expanded = sequence.map(() => !expanded.every(Boolean))}>
      {expanded.every(Boolean) ? 'Chiudi tutto' : 'Apri tutto'}
    </button>
  </div>
  <div class="mb-5 text-sm">
    <p>{exercises.length} esercizi · {durationLabel(total-preparationTime)} di attività · {durationLabel(preparationTime)} per prepararti</p>
    <p class="mt-2">I tempi totali includono 15 s prima di ogni serie o lato, tranne la camminata. Parti sempre a destra.</p>
    <button class="mt-2 flex items-center gap-2 py-2 font-bold text-moss" onclick={preview}><Volume2 size={18}/> Prova il suono di cambio lato</button>
  </div>
  {#each sequence as group,i}
    <details bind:open={expanded[i]} class="group border-t border-moss/20">
      <summary class="flex cursor-pointer list-none items-center gap-3 py-4">
        <span class="text-xs font-semibold tabular-nums text-moss">{clock(group.start)}</span>
        <strong class="flex-1 tracking-tight">{group.title}</strong>
        <span class="text-sm font-bold">{durationLabel(group.seconds)}</span>
        <ChevronDown size={18} class="group-open:rotate-180"/>
      </summary>
      <div class="mb-4 overflow-hidden rounded-3xl bg-white px-4">
        {#each group.items as item}
          <article class="border-b border-black/10 py-5 last:border-0">
            <div class="flex items-center gap-3">
              <div class="h-16 w-[28%] shrink-0 rounded-2xl bg-lime/25 p-1"><StretchPose pose={item.pose}/></div>
              <div class="grow">
                <p class="text-xs font-semibold tabular-nums text-moss">{clock(item.start)} – {clock(item.start+item.seconds)}</p>
                <h3 class="font-extrabold leading-tight">{item.name}</h3>
              </div>
            </div>
            <div class="mt-3 flex flex-wrap items-baseline justify-between gap-1">
              <strong class="text-moss">{item.dose}</strong>
              <span class="text-xs font-semibold">{durationLabel(item.seconds)} totali</span>
            </div>
            <div class="my-2 flex h-2 gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
              {#each item.parts as s}
                <span style:flex-grow={s.duration} class={s.preparing ? 'bg-[#dce3db]' : 'bg-moss'}></span>
              {/each}
            </div>
            <p class="text-xs text-moss">
              {#if item.prep}
                {item.sets > 1 ? item.sets + ' × ' : ''}{item.prep} s di preparazione
                {#if item.bilateral} · {item.parts.filter(p => !p.preparing).map(p => p.side === 'Destro' ? 'Dx' : 'Sx').join(' → ')}{/if}
              {:else}Senza pause{/if}
            </p>
            <p class="mt-3 text-sm leading-5">{item.cue}</p>
          </article>
        {/each}
      </div>
    </details>
  {/each}
  <button class="mx-auto mt-5 flex items-center gap-2 py-3 font-bold text-moss" onclick={() => window.scrollTo(0,0)}><ArrowUp size={18}/>{future ? 'Torna in alto' : 'Torna al pulsante di avvio'}</button>
</section>
