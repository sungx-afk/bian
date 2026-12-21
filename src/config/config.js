const config_server = {
  domain:'https://ba.yugusoft.com',
  wechatAppId:'wxdb43de2e1083005a',
  supportPay:true,
  // 是否启用「云币」虚拟货币概念：
  //   true  = 老模式：余额/充值/扣费，祭品按点数扣云币
  //   false = 新模式：全站不出现云币，只有「是否为会员(VIP)」——
  //           VIP 祭品免费，非 VIP 引导开通会员（iOS 走 App Store 内购）
  // iOS 上架必须 false：App 内不得出现第三方支付购买虚拟货币（审核 3.1.1）
  supportPoint:false,
  // UID 调试登录入口总开关：正式包必须 false，仅内测调试时改为 true
  showUidDebugLogin:false,
  supportFeedback:true,
  supportNotice:true,
  // App Store 下载页（Universal Link 回链兜底用）：未装 App 的用户点分享链接后，
  // H5 页展示"打开App/下载"提示；点"下载"跳此处，安装后再次点原链接即可由系统拉起 App
  appStoreUrl:''
}

global.config_server = config_server;

export default config_server


