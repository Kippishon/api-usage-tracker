-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Provider" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "docsUrl" TEXT,
    "dashboardUrl" TEXT,
    "supportsRateLimitHeaders" BOOLEAN NOT NULL DEFAULT false,
    "supportsUsagePolling" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "ServiceAccount" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "providerId" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "authType" TEXT NOT NULL,
    "planKey" TEXT DEFAULT 'default',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "note" TEXT,
    "lastUsedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ServiceAccount_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ServiceAccount_providerId_fkey" FOREIGN KEY ("providerId") REFERENCES "Provider" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ApiCredential" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "serviceAccountId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "name" TEXT,
    "encryptedValue" TEXT NOT NULL,
    "valueHash" TEXT NOT NULL,
    "last4" TEXT,
    "expiresAt" DATETIME,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ApiCredential_serviceAccountId_fkey" FOREIGN KEY ("serviceAccountId") REFERENCES "ServiceAccount" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "UsageEvent" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "serviceAccountId" TEXT NOT NULL,
    "occurredAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "requestId" TEXT,
    "method" TEXT,
    "host" TEXT,
    "path" TEXT,
    "statusCode" INTEGER,
    "durationMs" INTEGER,
    "requestCount" INTEGER NOT NULL DEFAULT 1,
    "tokensIn" INTEGER,
    "tokensOut" INTEGER,
    "costUsdNano" BIGINT,
    "bytesIn" INTEGER,
    "bytesOut" INTEGER,
    "model" TEXT,
    "metadata" TEXT,
    CONSTRAINT "UsageEvent_serviceAccountId_fkey" FOREIGN KEY ("serviceAccountId") REFERENCES "ServiceAccount" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "UsageAggregate" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "serviceAccountId" TEXT NOT NULL,
    "granularity" TEXT NOT NULL,
    "windowStart" DATETIME NOT NULL,
    "windowEnd" DATETIME NOT NULL,
    "requests" INTEGER NOT NULL DEFAULT 0,
    "tokensIn" INTEGER NOT NULL DEFAULT 0,
    "tokensOut" INTEGER NOT NULL DEFAULT 0,
    "costUsdNano" BIGINT NOT NULL DEFAULT 0,
    "bytesIn" INTEGER NOT NULL DEFAULT 0,
    "bytesOut" INTEGER NOT NULL DEFAULT 0,
    "limitRequests" INTEGER,
    "limitTokens" INTEGER,
    "limitUsdNano" BIGINT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "UsageAggregate_serviceAccountId_fkey" FOREIGN KEY ("serviceAccountId") REFERENCES "ServiceAccount" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "RateLimitState" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "serviceAccountId" TEXT NOT NULL,
    "scope" TEXT NOT NULL,
    "limit" INTEGER,
    "remaining" INTEGER,
    "resetAt" DATETIME,
    "updatedAt" DATETIME NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "raw" TEXT,
    CONSTRAINT "RateLimitState_serviceAccountId_fkey" FOREIGN KEY ("serviceAccountId") REFERENCES "ServiceAccount" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "BillingState" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "serviceAccountId" TEXT NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "creditsRemainingNano" BIGINT,
    "creditsUnit" TEXT,
    "updatedAt" DATETIME NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "raw" TEXT,
    CONSTRAINT "BillingState_serviceAccountId_fkey" FOREIGN KEY ("serviceAccountId") REFERENCES "ServiceAccount" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "QuotaSnapshot" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "serviceAccountId" TEXT NOT NULL,
    "capturedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "periodStart" DATETIME,
    "periodEnd" DATETIME,
    "resetAt" DATETIME,
    "requestsUsed" INTEGER,
    "requestsLimit" INTEGER,
    "tokensUsed" INTEGER,
    "tokensLimit" INTEGER,
    "costUsdNano" BIGINT,
    "creditsRemainingNano" BIGINT,
    "currency" TEXT,
    "source" TEXT,
    "raw" TEXT,
    CONSTRAINT "QuotaSnapshot_serviceAccountId_fkey" FOREIGN KEY ("serviceAccountId") REFERENCES "ServiceAccount" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ModelPricing" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "providerId" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "inputPerMTokensUsdNano" BIGINT,
    "outputPerMTokensUsdNano" BIGINT,
    "perRequestUsdNano" BIGINT,
    "effectiveFrom" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "effectiveTo" DATETIME,
    "metadata" TEXT,
    CONSTRAINT "ModelPricing_providerId_fkey" FOREIGN KEY ("providerId") REFERENCES "Provider" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ProviderLimitPolicy" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "providerId" TEXT NOT NULL,
    "planKey" TEXT NOT NULL DEFAULT 'default',
    "scope" TEXT NOT NULL,
    "granularity" TEXT NOT NULL,
    "resetStrategy" TEXT NOT NULL DEFAULT 'UNKNOWN',
    "resetCron" TEXT,
    "limitRequests" INTEGER,
    "limitTokens" INTEGER,
    "limitUsdNano" BIGINT,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ProviderLimitPolicy_providerId_fkey" FOREIGN KEY ("providerId") REFERENCES "Provider" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ServiceAccountLimitOverride" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "serviceAccountId" TEXT NOT NULL,
    "scope" TEXT NOT NULL,
    "granularity" TEXT NOT NULL,
    "resetStrategy" TEXT,
    "resetCron" TEXT,
    "limitRequests" INTEGER,
    "limitTokens" INTEGER,
    "limitUsdNano" BIGINT,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ServiceAccountLimitOverride_serviceAccountId_fkey" FOREIGN KEY ("serviceAccountId") REFERENCES "ServiceAccount" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AlertRule" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "serviceAccountId" TEXT,
    "providerId" TEXT,
    "name" TEXT NOT NULL,
    "isEnabled" BOOLEAN NOT NULL DEFAULT true,
    "metric" TEXT NOT NULL,
    "operator" TEXT NOT NULL DEFAULT 'LTE',
    "thresholdInt" INTEGER,
    "thresholdUsdNano" BIGINT,
    "thresholdPercent" INTEGER,
    "window" TEXT,
    "cooldownMinutes" INTEGER NOT NULL DEFAULT 60,
    "lastTriggeredAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "AlertRule_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "AlertRule_serviceAccountId_fkey" FOREIGN KEY ("serviceAccountId") REFERENCES "ServiceAccount" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "AlertRule_providerId_fkey" FOREIGN KEY ("providerId") REFERENCES "Provider" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AlertChannel" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "alertRuleId" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "target" TEXT,
    "isEnabled" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AlertChannel_alertRuleId_fkey" FOREIGN KEY ("alertRuleId") REFERENCES "AlertRule" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AlertEvent" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "alertRuleId" TEXT NOT NULL,
    "triggeredAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "context" TEXT,
    "acknowledgedAt" DATETIME,
    "resolvedAt" DATETIME,
    CONSTRAINT "AlertEvent_alertRuleId_fkey" FOREIGN KEY ("alertRuleId") REFERENCES "AlertRule" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "JobRun" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "jobName" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "startedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt" DATETIME,
    "providerId" TEXT,
    "serviceAccountId" TEXT,
    "message" TEXT,
    "metadata" TEXT
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Provider_slug_key" ON "Provider"("slug");

-- CreateIndex
CREATE INDEX "ServiceAccount_userId_providerId_idx" ON "ServiceAccount"("userId", "providerId");

-- CreateIndex
CREATE UNIQUE INDEX "ApiCredential_valueHash_key" ON "ApiCredential"("valueHash");

-- CreateIndex
CREATE INDEX "ApiCredential_serviceAccountId_kind_isActive_idx" ON "ApiCredential"("serviceAccountId", "kind", "isActive");

-- CreateIndex
CREATE UNIQUE INDEX "UsageEvent_requestId_key" ON "UsageEvent"("requestId");

-- CreateIndex
CREATE INDEX "UsageEvent_serviceAccountId_occurredAt_idx" ON "UsageEvent"("serviceAccountId", "occurredAt");

-- CreateIndex
CREATE INDEX "UsageEvent_serviceAccountId_model_idx" ON "UsageEvent"("serviceAccountId", "model");

-- CreateIndex
CREATE INDEX "UsageAggregate_granularity_windowStart_idx" ON "UsageAggregate"("granularity", "windowStart");

-- CreateIndex
CREATE UNIQUE INDEX "UsageAggregate_serviceAccountId_granularity_windowStart_key" ON "UsageAggregate"("serviceAccountId", "granularity", "windowStart");

-- CreateIndex
CREATE INDEX "RateLimitState_serviceAccountId_resetAt_idx" ON "RateLimitState"("serviceAccountId", "resetAt");

-- CreateIndex
CREATE UNIQUE INDEX "RateLimitState_serviceAccountId_scope_key" ON "RateLimitState"("serviceAccountId", "scope");

-- CreateIndex
CREATE UNIQUE INDEX "BillingState_serviceAccountId_key" ON "BillingState"("serviceAccountId");

-- CreateIndex
CREATE INDEX "QuotaSnapshot_serviceAccountId_capturedAt_idx" ON "QuotaSnapshot"("serviceAccountId", "capturedAt");

-- CreateIndex
CREATE INDEX "ModelPricing_providerId_model_idx" ON "ModelPricing"("providerId", "model");

-- CreateIndex
CREATE UNIQUE INDEX "ModelPricing_providerId_model_effectiveFrom_key" ON "ModelPricing"("providerId", "model", "effectiveFrom");

-- CreateIndex
CREATE INDEX "ProviderLimitPolicy_providerId_scope_idx" ON "ProviderLimitPolicy"("providerId", "scope");

-- CreateIndex
CREATE UNIQUE INDEX "ProviderLimitPolicy_providerId_planKey_scope_granularity_key" ON "ProviderLimitPolicy"("providerId", "planKey", "scope", "granularity");

-- CreateIndex
CREATE UNIQUE INDEX "ServiceAccountLimitOverride_serviceAccountId_scope_granularity_key" ON "ServiceAccountLimitOverride"("serviceAccountId", "scope", "granularity");

-- CreateIndex
CREATE INDEX "AlertRule_userId_isEnabled_idx" ON "AlertRule"("userId", "isEnabled");

-- CreateIndex
CREATE INDEX "AlertRule_serviceAccountId_isEnabled_idx" ON "AlertRule"("serviceAccountId", "isEnabled");

-- CreateIndex
CREATE INDEX "AlertChannel_alertRuleId_type_idx" ON "AlertChannel"("alertRuleId", "type");

-- CreateIndex
CREATE INDEX "AlertEvent_alertRuleId_triggeredAt_idx" ON "AlertEvent"("alertRuleId", "triggeredAt");

-- CreateIndex
CREATE INDEX "JobRun_jobName_startedAt_idx" ON "JobRun"("jobName", "startedAt");

-- CreateIndex
CREATE INDEX "JobRun_providerId_startedAt_idx" ON "JobRun"("providerId", "startedAt");

-- CreateIndex
CREATE INDEX "JobRun_serviceAccountId_startedAt_idx" ON "JobRun"("serviceAccountId", "startedAt");
