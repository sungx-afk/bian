const Prayer = () => import(/* webpackChunkName: "prayer" */ './components/Prayer')

export default [
  { path: '/prayer', component: Prayer },
  // guest: 游客可预览公开祈福馆页（由页面内判断公开馆/游客态）
  { path: '/prayer/:id', component: Prayer, meta: { guest: true } }
]
