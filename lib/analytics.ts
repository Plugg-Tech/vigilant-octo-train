import { trackEvent } from "./sentry";

export const Analytics = {
  // Auth events
  signUp: (method: "email" | "google") => trackEvent("sign_up", { method }),
  signIn: (method: "email" | "google") => trackEvent("sign_in", { method }),
  signOut: () => trackEvent("sign_out"),
  completeOnboarding: (role: "client" | "pro") => trackEvent("complete_onboarding", { role }),

  // Booking events
  startBooking: (proId: string) => trackEvent("start_booking", { proId }),
  completeBooking: (orderId: string, amount: number) => trackEvent("complete_booking", { orderId, amount }),
  cancelBooking: (orderId: string, reason?: string) => trackEvent("cancel_booking", { orderId, reason }),

  // Payment events
  initiatePayment: (orderId: string, amount: number) => trackEvent("initiate_payment", { orderId, amount }),
  completePayment: (orderId: string, amount: number, method: string) => trackEvent("complete_payment", { orderId, amount, method }),
  fundWallet: (amount: number, method: string) => trackEvent("fund_wallet", { amount, method }),
  requestWithdrawal: (amount: number) => trackEvent("request_withdrawal", { amount }),

  // Chat events
  sendMessage: (conversationId: string, hasImage: boolean) => trackEvent("send_message", { conversationId, hasImage }),

  // Pro events
  acceptOrder: (orderId: string) => trackEvent("accept_order", { orderId }),
  startJob: (orderId: string) => trackEvent("start_job", { orderId }),
  completeJob: (orderId: string) => trackEvent("complete_job", { orderId }),

  // Review events
  submitReview: (orderId: string, rating: number) => trackEvent("submit_review", { orderId, rating }),

  // Search events
  search: (query: string, results: number) => trackEvent("search", { query, results }),
  viewProProfile: (proId: string) => trackEvent("view_pro_profile", { proId }),

  // Navigation events
  screenView: (screen: string) => trackEvent("screen_view", { screen }),
};
