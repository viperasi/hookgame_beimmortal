<script setup>
import { ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useInfoStore } from "@/store/info";

const router = useRouter();
const route = useRoute();

const infoStore = useInfoStore();

const menu = ref(false);

function logout() {
  router.push("/");
}

watch(route.meta.title, (newVal) => {});
</script>

<template>
  <v-app-bar :title="route.meta.title">
    <v-spacer></v-spacer>
    <v-menu v-model="menu" :close-on-content-click="false" location="left">
      <template v-slot:activator="{ props }">
        <v-btn v-bind="props" variant="outlined">
          <template v-slot:prepend>
            <v-icon>mdi-chess-king</v-icon>
          </template>
          <template v-slot:append>
            <v-icon>mdi-menu-down</v-icon>
          </template>
          {{ infoStore.info.name }}
        </v-btn>
      </template>

      <v-card width="300" class="text-center">
        <v-card-title>个人信息</v-card-title>
        <v-card width="250" class="mx-auto my-2" color="#7A7F82">
          <v-row>
            <v-col
              v-for="index in 18"
              :key="index"
              cols="4"
            >
              <v-sheet
              class="ma-2"
                height="50"
                width="50"
              >
                {{ index }}
              </v-sheet>
            </v-col>
          </v-row>
        </v-card>

        <v-divider></v-divider>

        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn variant="text" @click="menu = false"> 修改名称 </v-btn>
          <v-btn color="primary" variant="text" @click="logout">
            切换角色
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-menu>
  </v-app-bar>
</template>