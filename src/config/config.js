// 调试模式：开发环境或浏览器本地访问自动开启 UID 登录；
// 正式 App（capacitor://localhost）默认关闭，除非 URL 带 ?debug=1 或手动把 showUidDebugLogin 置 true。
// 注意：Capacitor 壳内的 hostname 也是 localhost，必须同时判断 protocol 为 http/https，
// 否则正式包会误开 UID 登录入口。
const inBrowser = typeof window !== 'undefined'
const isDevBuild = process.env.NODE_ENV === 'development'
const isLocalWeb = inBrowser
  && /^https?:$/.test(window.location.protocol || '')
  && /^(localhost|127\.0\.0\.1)$/.test(window.location.hostname || '')
const hasDebugQuery = inBrowser && /(^|[?&])debug=1(?:&|$)/.test(window.location.search || '')
const debugMode = isDevBuild || isLocalWeb || hasDebugQuery

const config_server = {
  domain:'https://ba.yugusoft.com',
  wechatAppId:'wxdb43de2e1083005a',
  supportPay:true,
  // 是否启用「云币」虚拟货币概念：
  //   true  = 余额/充值/扣费，纪念馆祭品与祈福馆行为共用同一 user.point 余额与 amount_logs 流水。
  //           iOS 消耗型点数走 App Store 内购（/points），微信端走 /store/charge；
  //           界面已移除 VIP 会员与订阅入口，统一按次扣云币。
  // 审核提示：消耗型点数购买需按 3.1.1 规范走 Apple IAP（不得出现第三方支付入口），
  // 若审核策略要求完全隐藏云币概念，可将本开关改回 false（流水共享仍在后端生效）。
  supportPoint:true,
  // 调试模式开关：dev / 本地浏览器 / ?debug=1 自动开启，支持 UID 登录（如 /login?uid=23084）
  debugMode,
  // UID 调试登录入口总开关：正式包随 debugMode 为 false；需要内测包时手动改为 true
  showUidDebugLogin:debugMode,
  supportFeedback:true,
  supportNotice:true,
  // App Store 下载页（Universal Link 回链兜底用）：未装 App 的用户点分享链接后，
  // H5 页展示"打开App/下载"提示；点"下载"跳此处，安装后再次点原链接即可由系统拉起 App
  appStoreUrl:''
}

global.config_server = config_server;

export default config_server


