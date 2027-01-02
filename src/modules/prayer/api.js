export default {
  listSpaces () {
    return $axios.get('/prayer/spaces').then(response => response.data)
  },
  // 公开祈福馆（样例祈福馆）：所有用户（含游客）可预览
  listPublicSpaces () {
    return $axios.get('/prayer/public_spaces').then(response => response.data)
  },
  getSpace (id) {
    return $axios.get(`/prayer/spaces/${id}`).then(response => response.data)
  },
  createSpace (data) {
    return $axios.post('/prayer/spaces', data).then(response => response.data)
  },
  updateSpace (id, data) {
    return $axios.patch(`/prayer/spaces/${id}`, data).then(response => response.data)
  },
  deleteSpace (id) {
    return $axios.delete(`/prayer/spaces/${id}`).then(response => response.data)
  },
  listActions (id) {
    return $axios.get(`/prayer/spaces/${id}/actions`).then(response => response.data)
  },
  createAction (id, data) {
    return $axios.post(`/prayer/spaces/${id}/actions`, data).then(response => response.data)
  },
  buy (spaceId, productId, data) {
    return $axios.post(`/prayer/spaces/${spaceId}/buy`, Object.assign({ productId }, data || {})).then(response => response.data)
  }
}
