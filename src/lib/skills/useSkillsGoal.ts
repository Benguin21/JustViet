"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { friendlyFirestoreError } from "@/lib/vocab/firestore-errors";
import { dayKeyIn, deviceTimeZone } from "@/lib/xp/day";
import * as xp from "@/lib/xp/repository";
import { skillsGoalStatus, type SkillsGoalStatus } from "./skills";

async function loadStatus(uid: string): Promise<SkillsGoalStatus> {
  const goals = await xp.fetchGoals(uid);
  const today = dayKeyIn(Date.now(), goals.timeZone ?? deviceTimeZone());
  return skillsGoalStatus(goals.settings, await xp.fetchDay(uid, today));
}

/** Today's Skills goal for the signed-in learner, read once per sign-in (one-time reads, as elsewhere). */
export function useSkillsGoal() {
  const { user } = useAuth();
  const uid = user?.uid ?? null;
  // Kept with the account it was loaded for, like useGoalSettings.
  const [loaded, setLoaded] = useState<{ uid: string; status: SkillsGoalStatus } | null>(null);
  const [failed, setFailed] = useState<{ uid: string; error: string } | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!uid) return;
    let cancelled = false;
    loadStatus(uid).then(
      (status) => {
        if (!cancelled) setLoaded({ uid, status });
      },
      (err) => {
        if (!cancelled) setFailed({ uid, error: friendlyFirestoreError(err) });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [uid, attempt]);

  const retry = useCallback(() => {
    setFailed(null);
    setAttempt((n) => n + 1);
  }, []);

  return {
    status: loaded && loaded.uid === uid ? loaded.status : null,
    error: failed && failed.uid === uid ? failed.error : null,
    retry,
  };
}
