export type Signals = {
  $id: string
  $createdAt: string
  $updatedAt: string
  createdBy: string
  asset: string
  assetType: string
  direction: string
  entryPrice: number
  targetPrice: number | null
  stopLoss: number | null
  takeProfit1: number | null
  takeProfit2: number | null
  takeProfit3: number | null
  leverage: number | null
  rationale: string | null
  status: string
  result: string | null
  profitLossPercent: number | null
  closedAt: string | null
  timeframe: string | null
  riskLevel: string | null
  tags: string[] | null
}

export type UserProfiles = {
  $id: string
  $createdAt: string
  $updatedAt: string
  createdBy: string
  displayName: string | null
  avatarUrl: string | null
  subscriptionTier: string | null
  telegramChatId: string | null
  notificationsEnabled: boolean
  preferredAssets: string[] | null
  riskTolerance: string | null
  isAdmin: boolean
}

export type Watchlist = {
  $id: string
  $createdAt: string
  $updatedAt: string
  createdBy: string
  asset: string
  assetType: string
  alertPrice: number | null
  alertDirection: string | null
  notes: string | null
}
