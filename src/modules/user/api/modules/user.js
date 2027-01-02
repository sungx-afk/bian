import qs from 'qs'

export default {

  // Apple 登录：App 内拿到 identityToken 后交给后端校验并换取本站 token
  // 后端需实现 /users/oauth2/apple/service/login_by_token（校验 JWT、建号/绑号、下发 token）
  loginWithApple({identityToken,authorizationCode,email,fullName,appleUserId,language},successCb, errorCb){
    let savedLocale = ''
    try { savedLocale = localStorage.getItem('bian_language') || '' } catch (e) {}
    let param = {
      identity_token: identityToken,
      authorization_code: authorizationCode,
      email,
      full_name: fullName,
      apple_user_id: appleUserId,
      language: language || savedLocale
    }
    $axios.post(`/users/oauth2/apple/service/login_by_token`,JSON.stringify(param)).then(function (response) {
      successCb && successCb(response.data)
    }).catch(function (error) {
      errorCb &&  errorCb(error)
    });
  },
  updateUserInfo({nickName,avatarUrl,language},successCb,errorCb){
    let payload = {}
    if (nickName !== undefined) payload.nickName = nickName
    if (avatarUrl !== undefined) payload.avatarUrl = avatarUrl
    if (language !== undefined) payload.language = language
    $axios.patch(`/users/my`, payload).then(response => {
      successCb && successCb(response.data)
    }).catch(error => {
      errorCb && errorCb(error)
    })
  },
  // 微信登录：App 内拿到 authorization code 后交给后端，由后端用 AppSecret 换取 openid/unionid 与本站 token
  // 后端需实现 /users/oauth2/wechat/service/login_by_code（校验 code、建号/绑号、下发 token）
  loginWithWechat({code,state},successCb, errorCb){
    let param = {
      code,
      state
    }
    $axios.post(`/users/oauth2/wechat/service/login_by_code`,JSON.stringify(param)).then(function (response) {
      successCb && successCb(response.data)
    }).catch(function (error) {
      errorCb &&  errorCb(error)
    });
  },
  // 注销账号：审核 5.1.1(v) 要求在 App 内能删除账号（后端需实现清除/脱敏逻辑）
  deleteAccount({},successCb, errorCb){
    $axios.post(`/users/my/delete`,JSON.stringify({})).then(function (response) {
      successCb && successCb(response.data)
    }).catch(function (error) {
      errorCb &&  errorCb(error)
    });
  },
  // 游客登录：App 冷启动无登录态时按设备号换取临时游客账号（只能浏览公开馆）
  loginWithGuest({device_id, language}, successCb, errorCb){
    let param = {
      device_id,
      language: language || ''
    }
    $axios.post(`/users/oauth2/guest/service/login`, JSON.stringify(param)).then(function (response) {
      successCb && successCb(response.data)
    }).catch(function (error) {
      errorCb && errorCb(error)
    });
  },
  loginWithUid({uid},successCb, errorCb){
    let param = {
      uid
    }
    $axios.get(`/user/sessions/uid?`+qs.stringify(param, { indices: false })).then(function (response) {
      successCb && successCb(response.data)
    }).catch(function (error) {
      errorCb &&  errorCb(error)
    });
  },
  fetchMyInfo({},successCb, errorCb){
    $axios.get(`/users/my`).then(function (response) {
      successCb && successCb(response.data)
    }).catch(function (error) {
      errorCb &&  errorCb(error)
    });
  },
  setUserSetting({key,value},successCb, errorCb){
    let param = {
      key,
      value
    }
    $axios.post(`/users/setting`,JSON.stringify(param)).then(function (response) {
      successCb && successCb(response.data)
    }).catch(function (error) {
      errorCb &&  errorCb(error)
    });
  },
  getUserSetting({key},successCb, errorCb){
    let param = {
      key
    }
    $axios.get(`/users/setting?`+qs.stringify(param, { indices: false })).then(function (response) {
      successCb && successCb(response.data)
    }).catch(function (error) {
      errorCb &&  errorCb(error)
    });
  },
  getMerchantInfo({id},successCb, errorCb){
    // url = encodeURIComponent(url)
    let param = {
    }
    $axios.get(`/merchant/${id}?`+qs.stringify(param, { indices: false })).then(function (response) {
      successCb && successCb(response.data)
    }).catch(function (error) {
      errorCb &&  errorCb(error)
    });
  },



}
