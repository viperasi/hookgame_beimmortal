<template>
  <v-app class="page flex-col">
    <router-view />
  </v-app>
</template>

<script setup>
  //
</script>
<style scoped>
.page {
  position: relative;
  overflow: hidden;
  background: url(./assets/bg.png)
    100% no-repeat;
  background-size: 100% 100%;
}
</style>