<script lang="ts">
  import WorkoutApp from '../../+page.svelte';

  import Stretch from "$lib/components/Stretch.svelte";
  let { data, form } = $props();
</script>

{#if data.stretch}
  {#key data.workoutDate}
    <Stretch date={data.workoutDate} saved={data.stretches.find(s => s.date === data.workoutDate)} invalid={!!form?.invalid} />
  {/key}
{:else}
  <WorkoutApp {data} initialWorkoutDate={data.workoutDate} />
{/if}
