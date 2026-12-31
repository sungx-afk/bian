const Prayer = () => import(/* webpackChunkName: "prayer" */ './components/Prayer')

export default [
  { path: '/prayer', component: Prayer },
  { path: '/prayer/:id', component: Prayer }
]
