const config_server = {
  domain:'https://ba.yugusoft.com',
  wechatAppId:'wxdb43de2e1083005a',
  supportPay:true,
  // 是否启用「云币」虚拟货币概念：true = 按次扣点模式（买点数/云币，祭品与祈福按次扣点）。
  // 已移除 VIP 会员订阅，全站统一走云币余额 + 充值 + 按次扣费；
  // 充值支持 Apple IAP 消耗型点数价签与微信充值，均入账到同一 user.point 云币余额。
  supportPoint:true,
  // 账号设置页展示「云币余额 + 充值 + 祭奠物品列表」。
  supportUserCenterMall:true,
  supportFeedback:true,
  supportNotice:true,
  // App Store 下载页（Universal Link 回链兜底用）：未装 App 的用户点分享链接后，
  // H5 页展示"打开App/下载"提示；点"下载"跳此处，安装后再次点原链接即可由系统拉起 App
  appStoreUrl:''
}

global.config_server = config_server;

export default config_server


