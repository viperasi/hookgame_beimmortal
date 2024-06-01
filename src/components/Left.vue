<script setup>
import gameRoutes from "@/router/routes";
</script>

<template>
  <v-navigation-drawer absolute permanent >
    <template v-slot:prepend>
      <v-list-item
        lines="two"
        prepend-avatar="https://randomuser.me/api/portraits/women/81.jpg"
        subtitle="Logged in"
        title="Jane Smith"
      ></v-list-item>
    </template>
    <v-list>
      <template v-for="item in gameRoutes" :key="item.name">
        <div v-if="item.children">
          <v-list-subheader>{{ item.meta.title }}</v-list-subheader>
          <v-list-item
            v-for="child in item.children"
            :key="child.name"
            :to="child.path"
            slim
          >
            <template v-slot:title>
              <span style="font-size: 12px;color: white;">{{ child.meta.title }}</span>
            </template>
            <template v-slot:prepend>
              <v-icon color="white">{{ child.meta.icon }}</v-icon>
            </template>

            <template v-slot:append>
              <span style="font-size: 11px;color: white;">79/99</span>
            </template>
          </v-list-item>
        </div>
        <v-list-item v-else :to="item.path" slim>
          <template v-slot:title>
            <span style="font-size: 12px">{{ item.meta.title }}</span>
          </template>
          <template v-slot:prepend>
            <v-icon color="white">mdi-folder</v-icon>
          </template>

          <template v-slot:append>
            <span style="font-size: 11px">79/99</span>
          </template>
        </v-list-item>
      </template>
    </v-list>
  </v-navigation-drawer>
</template>