import Vue from "vue";
import VueRouter from "vue-router";
Vue.use(VueRouter);

const routes = [
  {
    path: "/",
    name: "Home",
    component: () => import(/* webpackChunkName: "Home" */ "../views/Home.vue"),
  },
  {
    path: "/queue",
    name: "Queue",
    component: () =>
      import(/* webpackChunkName: "Queue" */ "../views/Queue.vue"),
  },
  {
    path: "/matches",
    name: "Matches",
    component: () =>
      import(/* webpackChunkName: "Home" */ "../views/Matches.vue"),
  },
  {
    path: "/teams",
    name: "Teams",
    // route level code-splitting
    // this generates a separate chunk (teams.[hash].js) for this route
    // which is lazy-loaded when the route is visited.
    component: () =>
      import(/* webpackChunkName: "Teams" */ "../views/Teams.vue"),
    children: [
      {
        path: "/create",
        name: "Create Team",
        component: () =>
          import(/* webpackChunkName: "Teams" */ "../views/Team.vue"),
      },
    ],
  },
  {
    path: "/mymatches",
    name: "My Matches",
    component: () =>
      import(/* webpackChunkName: "Home" */ "../views/Matches.vue"),
  },
  {
    path: "/myteams",
    name: "My Teams",
    // route level code-splitting
    // this generates a separate chunk (teams.[hash].js) for this route
    // which is lazy-loaded when the route is visited.
    component: () =>
      import(/* webpackChunkName: "Teams" */ "../views/Teams.vue"),
  },
  {
    path: "/myseasons",
    name: "My Seasons",
    component: () =>
      import(/* webpackChunkName: "Season" */ "../views/Seasons.vue"),
  },
  {
    path: "/myservers",
    name: "My Servers",
    component: () =>
      import(/* webpackChunkName: "Server" */ "../views/Servers.vue"),
  },
  {
    path: "/teams/:id",
    name: "Team",
    // route level code-splitting
    // this generates a separate chunk (teams.[hash].js) for this route
    // which is lazy-loaded when the route is visited.
    component: () => import(/* webpackChunkName: "Team" */ "../views/Team.vue"),
  },
  {
    path: "/match/create",
    name: "New Match",
    // route level code-splitting
    // this generates a separate chunk (teams.[hash].js) for this route
    // which is lazy-loaded when the route is visited.
    component: () =>
      import(/* webpackChunkName: "Match" */ "../views/CreateMatch.vue"),
    //children: [{ path: "/create", component: MatchCreate }]
  },
  {
    path: "/match/:id/veto",
    name: "VetoDisplay",
    meta: { hideChrome: true },
    component: () =>
      import(/* webpackChunkName: "Match" */ "../views/VetoDisplay.vue"),
  },
  {
    path: "/veto/:role/:token",
    name: "PreMatchVeto",
    meta: { hideChrome: true },
    component: () =>
      import(/* webpackChunkName: "Match" */ "../views/PreMatchVeto.vue"),
  },
  {
    path: "/match/:id",
    name: "Match",
    // route level code-splitting
    // this generates a separate chunk (teams.[hash].js) for this route
    // which is lazy-loaded when the route is visited.
    component: () =>
      import(/* webpackChunkName: "Match" */ "../views/Match.vue"),
    //children: [{ path: "/create", component: MatchCreate }]
  },
  {
    path: "/user/:id",
    name: "User",
    // route level code-splitting
    // this generates a separate chunk (teams.[hash].js) for this route
    // which is lazy-loaded when the route is visited.
    component: () => import(/* webpackChunkName: "User" */ "../views/User.vue"),
    //children: [{ path: "/create", component: MatchCreate }]
  },
  {
    path: "/user",
    name: "My User",
    // route level code-splitting
    // this generates a separate chunk (teams.[hash].js) for this route
    // which is lazy-loaded when the route is visited.
    component: () => import(/* webpackChunkName: "User" */ "../views/User.vue"),
    //children: [{ path: "/create", component: MatchCreate }]
  },
  {
    path: "/seasons",
    name: "Seasons",
    // route level code-splitting
    // this generates a separate chunk (teams.[hash].js) for this route
    // which is lazy-loaded when the route is visited.
    component: () =>
      import(/* webpackChunkName: "Season" */ "../views/Seasons.vue"),
  },
  {
    path: "/season/:id",
    name: "Season",
    // route level code-splitting
    // this generates a separate chunk (teams.[hash].js) for this route
    // which is lazy-loaded when the route is visited.
    component: () =>
      import(/* webpackChunkName: "Season" */ "../views/Season.vue"),
  },
  {
    path: "/season/:id/teamspeak",
    name: "SeasonTeamSpeak",
    component: () =>
      import(/* webpackChunkName: "Season" */ "../views/SeasonTeamSpeak.vue"),
  },
  {
    path: "/season/:id/toornament/schedule",
    name: "SeasonToornamentSchedule",
    component: () =>
      import(
        /* webpackChunkName: "Season" */ "../views/SeasonToornamentSchedule.vue"
      ),
  },
  {
    path: "/season/:id/toornament",
    name: "SeasonToornament",
    component: () =>
      import(/* webpackChunkName: "Season" */ "../views/SeasonToornament.vue"),
  },
  {
    path: "/season/:id/challonge",
    name: "SeasonChallonge",
    component: () =>
      import(/* webpackChunkName: "Season" */ "../views/SeasonChallonge.vue"),
  },
  {
    path: "/servers",
    name: "Servers",
    // route level code-splitting
    // this generates a separate chunk (teams.[hash].js) for this route
    // which is lazy-loaded when the route is visited.
    component: () =>
      import(/* webpackChunkName: "Server" */ "../views/Servers.vue"),
  },
  {
    path: "/servers/pterodactyl-link",
    name: "ServerPterodactylLink",
    component: () =>
      import(
        /* webpackChunkName: "Server" */ "../views/ServerPterodactylLink.vue"
      ),
  },
  {
    path: "/metrics",
    name: "Metrics",
    // route level code-splitting
    // this generates a separate chunk (teams.[hash].js) for this route
    // which is lazy-loaded when the route is visited.
    component: () =>
      import(/* webpackChunkName: "Metrics" */ "../views/Metrics.vue"),
  },
  {
    path: "/leaderboard",
    name: "Leaderboard",
    // route level code-splitting
    // this generates a separate chunk (teams.[hash].js) for this route
    // which is lazy-loaded when the route is visited.
    component: () =>
      import(
        /* webpackChunkName: "Leaderboards" */ "../views/PlayerLeaderboard.vue"
      ),
  },
  // TODO: Fix this broken route? Child doesn't load...
  {
    path: "/leaderboard/teams",
    name: "TeamBoard",
    // route level code-splitting
    // this generates a separate chunk (teams.[hash].js) for this route
    // which is lazy-loaded when the route is visited.
    component: () =>
      import(
        /* webpackChunkName: "Leaderboards" */ "../views/TeamLeaderboard.vue"
      ),
  },
  {
    path: "/leaderboard/:seasonid",
    name: "SeasonPlayerBoard",
    component: () =>
      import(
        /* webpackChunkName: "Leaderboards" */ "../views/PlayerLeaderboard.vue"
      ),
  },
  {
    path: "/leaderboard/:seasonid/teams",
    name: "SeasonTeamBoard",
    component: () =>
      import(
        /* webpackChunkName: "Leaderboards" */ "../views/TeamLeaderboard.vue"
      ),
  },
  {
    path: "/leaderboard/:seasonid/:teamid",
    name: "TeamsSeasonPlayerBoard",
    component: () =>
      import(
        /* webpackChunkName: "Leaderboards" */ "../views/PlayerLeaderboard.vue"
      ),
  },
  {
    path: "/stats",
    name: "GlobalStats",
    component: () =>
      import(/* webpackChunkName: "Stats" */ "../views/GlobalStats.vue"),
  },
  {
    path: "/stats/player/:steam_id",
    name: "PlayerStats",
    component: () =>
      import(/* webpackChunkName: "Stats" */ "../views/PlayerStats.vue"),
  },
  {
    path: "/stats/player/:steam_id/maps",
    name: "PlayerMapStats",
    component: () =>
      import(/* webpackChunkName: "Stats" */ "../views/PlayerMapStats.vue"),
  },
  {
    path: "/cast",
    name: "Cast",
    meta: { hideChrome: false },
    component: () =>
      import(/* webpackChunkName: "Cast" */ "../views/CastView.vue"),
  },
  {
    path: "/cast/players",
    name: "PlayerImages",
    meta: { hideChrome: false },
    component: () =>
      import(/* webpackChunkName: "Cast" */ "../views/PlayerImages.vue"),
  },
  {
    path: "/cast/obs-slots",
    name: "ObsSlots",
    meta: { hideChrome: false },
    component: () =>
      import(/* webpackChunkName: "Cast" */ "../views/ObsSlots.vue"),
  },
  {
    path: "/cast/swiss-generator",
    name: "SwissGenerator",
    meta: { hideChrome: false },
    component: () =>
      import(/* webpackChunkName: "Cast" */ "../views/SwissGenerator.vue"),
  },
  {
    path: "/cast/round-robin-generator",
    name: "RoundRobinGenerator",
    meta: { hideChrome: false },
    component: () =>
      import(/* webpackChunkName: "Cast" */ "../views/RoundRobinGenerator.vue"),
  },
  {
    path: "/cast/season-team-sync",
    name: "SeasonTeamSync",
    meta: { hideChrome: false },
    component: () =>
      import(/* webpackChunkName: "Cast" */ "../views/SeasonTeamSync.vue"),
  },
  {
    path: "/overlay/:steamid/live",
    name: "OverlayLive",
    meta: { hideChrome: true },
    component: () =>
      import(/* webpackChunkName: "Overlay" */ "../views/OverlayLive.vue"),
  },
  {
    path: "/overlay/:steamid/season/:seasonid",
    name: "OverlaySeason",
    meta: { hideChrome: true },
    component: () =>
      import(/* webpackChunkName: "Overlay" */ "../views/OverlaySeason.vue"),
  },
  {
    path: "/overlay/swiss/:seasonId",
    name: "SwissOverlay",
    meta: { hideChrome: true },
    component: () =>
      import(/* webpackChunkName: "Overlay" */ "../views/SwissOverlay.vue"),
  },
  {
    path: "/overlay/round-robin/:seasonId",
    name: "RoundRobinOverlay",
    meta: { hideChrome: true },
    component: () =>
      import(
        /* webpackChunkName: "Overlay" */ "../views/RoundRobinOverlay.vue"
      ),
  },
  {
    path: "/admin/settings",
    name: "AdminSettings",
    component: () =>
      import(/* webpackChunkName: "Admin" */ "../views/AdminSettings.vue"),
  },
  {
    path: "/admin/users",
    name: "AdminUsers",
    component: () =>
      import(/* webpackChunkName: "Admin" */ "../views/AdminUsers.vue"),
  },
  {
    path: "/image-settings",
    name: "ImageSettings",
    component: () =>
      import(
        /* webpackChunkName: "ImageSettings" */ "../views/ImageSettings.vue"
      ),
  },
];

const router = new VueRouter({
  mode: "history",
  base: process.env.BASE_URL,
  routes,
});

export default router;
