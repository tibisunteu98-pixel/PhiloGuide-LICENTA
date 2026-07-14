"use client";

// Date demonstrative locale pastrate pana la M7; nu sunt rapoarte persistente reale.

export type AnalyticsSnapshot = {
  totalVisits: number;
  uniqueUsers: number;
  analysisRequests: number;
  recommendationViews: number;
  affiliateClicks: number;
  purchasesAttributed: number;
  totalSessionMinutes: number;
  sessionCount: number;
  pageViews: Record<string, number>;
};

const STORAGE_KEY = "philo_analytics_v1";
const USER_KEY = "philo_visitor_id_v1";

const defaultSnapshot: AnalyticsSnapshot = {
  totalVisits: 0,
  uniqueUsers: 0,
  analysisRequests: 0,
  recommendationViews: 0,
  affiliateClicks: 0,
  purchasesAttributed: 0,
  totalSessionMinutes: 0,
  sessionCount: 0,
  pageViews: {},
};

function getVisitorId() {
  const existing = localStorage.getItem(USER_KEY);
  if (existing) return existing;
  const id = `v_${Math.random().toString(36).slice(2, 10)}`;
  localStorage.setItem(USER_KEY, id);
  return id;
}

export function getAnalytics(): AnalyticsSnapshot {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...defaultSnapshot };
    return { ...defaultSnapshot, ...(JSON.parse(raw) as AnalyticsSnapshot) };
  } catch {
    return { ...defaultSnapshot };
  }
}

function saveAnalytics(snapshot: AnalyticsSnapshot) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
}

export function trackPageView(path: string) {
  const snapshot = getAnalytics();
  snapshot.totalVisits += 1;
  snapshot.pageViews[path] = (snapshot.pageViews[path] ?? 0) + 1;

  const known = localStorage.getItem(`seen_${getVisitorId()}`);
  if (!known) {
    snapshot.uniqueUsers += 1;
    localStorage.setItem(`seen_${getVisitorId()}`, "1");
  }
  saveAnalytics(snapshot);
}

export function trackAnalysisRequest() {
  const snapshot = getAnalytics();
  snapshot.analysisRequests += 1;
  saveAnalytics(snapshot);
}

export function trackRecommendationView(count = 1) {
  const snapshot = getAnalytics();
  snapshot.recommendationViews += count;
  saveAnalytics(snapshot);
}

export function trackAffiliateClick() {
  const snapshot = getAnalytics();
  snapshot.affiliateClicks += 1;
  saveAnalytics(snapshot);
}

export function trackPurchaseAttributed() {
  const snapshot = getAnalytics();
  snapshot.purchasesAttributed += 1;
  saveAnalytics(snapshot);
}

export function trackSessionMinutes(minutes: number) {
  const snapshot = getAnalytics();
  snapshot.totalSessionMinutes += minutes;
  snapshot.sessionCount += 1;
  saveAnalytics(snapshot);
}
