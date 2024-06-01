<script setup>
import Left from '../components/Left.vue'
import Top from '../components/Top.vue'
</script>

<template>
  <v-layout class="rounded rounded-md">
    <Left />
    <Top />
    <v-main class="d-flex align-center justify-center" style="min-height: 300px;">
      <router-view />
    </v-main>
  </v-layout>
</template>