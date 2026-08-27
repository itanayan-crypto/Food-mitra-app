-- Mood AI — stores a customer's free-text "feeling" query and the
-- AI-ranked (or heuristic-fallback) dish recommendations produced for it.
CREATE TABLE "MoodQuery" (
    "id" TEXT NOT NULL,
    "customerId" TEXT,
    "feelingText" TEXT NOT NULL,
    "detectedMood" TEXT,
    "moodTags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "dietPreference" TEXT,
    "maxCalories" INTEGER,
    "source" TEXT NOT NULL DEFAULT 'HEURISTIC',
    "textDescription" TEXT,
    "recommendations" JSONB NOT NULL,
    "helpful" BOOLEAN,
    "feedbackAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MoodQuery_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "MoodQuery_customerId_idx" ON "MoodQuery"("customerId");
CREATE INDEX "MoodQuery_detectedMood_idx" ON "MoodQuery"("detectedMood");
CREATE INDEX "MoodQuery_createdAt_idx" ON "MoodQuery"("createdAt");

-- AddForeignKey
ALTER TABLE "MoodQuery" ADD CONSTRAINT "MoodQuery_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE SET NULL ON UPDATE CASCADE;
