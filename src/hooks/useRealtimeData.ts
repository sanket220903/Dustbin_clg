import { useEffect, useState } from 'react';
import { ref, onValue } from 'firebase/database';
import { db } from '@/lib/firebase';
import { CompanyData, Dustbin, Floor } from '@/types/waste';

const OFFLINE_TIMEOUT = 90000;

export const useRealtimeLevels = (
  companyId: string | undefined,
  baseData: CompanyData | null
) => {

  const [liveUpdates, setLiveUpdates] = useState<Record<string, any> | null>(null);

  /* ---------- FIREBASE LISTENER ---------- */
  useEffect(() => {

    if (!companyId) return;

    const liveRef = ref(db, `live/${companyId}`);

    const unsubscribe = onValue(liveRef, (snapshot) => {
      setLiveUpdates(snapshot.exists() ? snapshot.val() : null);
    });

    return () => unsubscribe();

  }, [companyId]);

  if (!baseData) return null;
  if (!liveUpdates) return baseData;

  const floorsByNumber = new Map<number, Floor>(
    baseData.floors.map((floor) => [floor.floor_no, floor])
  );

  const floorNumbers = new Set<number>([
    ...baseData.floors.map((f) => f.floor_no),
    ...Object.keys(liveUpdates)
      .filter(isFloorKey)
      .map(Number),
  ]);

  const updatedFloors = Array.from(floorNumbers)
    .sort((a, b) => a - b)
    .map((floorNo) => {

      const floor = floorsByNumber.get(floorNo);
      const floorLive = liveUpdates[String(floorNo)];

      if (!floorLive && floor) return floor;

      const baseDustbins = floor?.dustbins ?? [];

      const updatedDustbins = mergeDustbins(
        baseDustbins,
        floorLive ?? {}
      );

      /* ---------- MASTER ESP STATUS ---------- */
      let espStatus: 'online' | 'offline' = 'offline';

      const esp = floorLive?._esp_status;

      if (esp?.last_seen) {
        const diff = Date.now() - esp.last_seen;
        espStatus = diff < OFFLINE_TIMEOUT ? 'online' : 'offline';
      }

      return {
        floor_no: floorNo,
        name: floor?.name ?? `Floor ${floorNo}`,
        dustbins: updatedDustbins,
        esp32_status: espStatus,
        master_esp32:
          floorLive?._esp_id ||
          floor?.master_esp32 ||
          `ESP32_FLOOR_${floorNo}`,
      };

    });

  return {
    ...baseData,
    floors: updatedFloors,
  };
};

/* ---------- HELPERS ---------- */

const isFloorKey = (value: string) => /^\d+$/.test(value);
const isDustbinKey = (value: string) => !value.startsWith('_');

/* ---------- MERGE DUSTBINS ---------- */

function mergeDustbins(
  baseDustbins: Dustbin[],
  floorLive: Record<string, any>
): Dustbin[] {

  const dustbinMap = new Map<string, Dustbin>(
    baseDustbins.map((bin) => [bin.id, bin])
  );

  const dustbinIds = new Set<string>([
    ...baseDustbins.map((b) => b.id),
    ...Object.keys(floorLive).filter(isDustbinKey),
  ]);

  return Array.from(dustbinIds).map((binId) => {

    const baseBin = dustbinMap.get(binId);
    const binLive = floorLive[binId];

    const slaveId = extractId(binId);

    return {
      id: binId,
      label: baseBin?.label ?? humanizeBinId(binId),
      level: Number(binLive?.level ?? baseBin?.level ?? 0),
      lastUpdated: binLive?.timestamp
        ? getTimeAgo(binLive.timestamp)
        : baseBin?.lastUpdated,

      /* 🔥 NEW: CONNECTION STATUS */
      isConnected:
        floorLive?._connected_slaves?.[slaveId] ?? false,
    };

  });
}

/* ---------- EXTRACT ID FROM BIN ---------- */

function extractId(binId: string): string {
  const match = binId.match(/\d+$/);
  return match ? String(Number(match[0])) : "0";
}

/* ---------- UTIL ---------- */

function humanizeBinId(binId: string): string {
  return binId.replace(/[_-]+/g, ' ');
}

function getTimeAgo(timestamp: number): string {

  const normalized = normalizeTimestamp(timestamp);
  const diff = Math.floor((Date.now() - normalized) / 1000);

  if (diff < 10) return 'Just now';
  if (diff < 60) return `${diff}s ago`;

  const m = Math.floor(diff / 60);
  if (m < 60) return `${m}m ago`;

  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;

  return `${Math.floor(h / 24)}d ago`;
}

function normalizeTimestamp(timestamp: number): number {

  if (timestamp > 1_000_000_000_000_000_000)
    return Math.floor(timestamp / 1_000_000);

  if (timestamp > 1_000_000_000_000_000)
    return Math.floor(timestamp / 1000);

  if (timestamp > 1_000_000_000_000)
    return timestamp;

  if (timestamp > 1_000_000_000)
    return timestamp * 1000;

  return timestamp;
}