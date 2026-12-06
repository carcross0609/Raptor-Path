import { useRef, useState } from 'react';
import { useSettings } from '../hooks';
import { exportAll, downloadJson, importAll, resetAll } from '../lib/backup';
import { seedIfNeeded } from '../lib/seed';
import { isISODate, todayISO } from '../lib/dates';
import { runsPerWeek } from '../content/routine';
import { Button, Card, PageHeader, Select, TextInput, Toggle } from '../components/ui';

export default function Settings() {
  const [settings, update] = useSettings();
  const [message, setMessage] = useState<{ tone: 'ok' | 'danger'; text: string } | null>(null);
  const [confirmText, setConfirmText] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const doExport = async () => {
    const data = await exportAll();
    downloadJson(`raptor-path-backup-${todayISO()}.json`, data);
    setMessage({
      tone: 'ok',
      text: 'Backup downloaded. Keep it somewhere safe, such as cloud storage or email to yourself.',
    });
  };

  const doImport = async (file: File) => {
    try {
      const data: unknown = JSON.parse(await file.text());
      await importAll(data);
      setMessage({ tone: 'ok', text: `Imported ${file.name}. All data was replaced with the backup.` });
    } catch (e) {
      setMessage({
        tone: 'danger',
        text: `Import failed: ${e instanceof Error ? e.message : String(e)}. Nothing was changed.`,
      });
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const doReset = async () => {
    await resetAll();
    await seedIfNeeded();
    setConfirmText('');
    setMessage({
      tone: 'ok',
      text: 'All data was erased. The starting content (facts, milestones, vocab) was restored.',
    });
  };

  const setDate = (key: 'collegeStart' | 'plannedCommission', v: string) =>
    isISODate(v) && void update({ [key]: v });

  return (
    <>
      <PageHeader title="Settings" />
      {message && (
        <div
          role={message.tone === 'danger' ? 'alert' : 'status'}
          className={`mb-4 rounded-xl border bg-panel p-3 text-sm ${message.tone === 'ok' ? 'border-ok/60 text-ok' : 'border-danger/60 text-danger'}`}
        >
          {message.text}
        </div>
      )}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Profile and dates">
          <div className="space-y-3">
            <TextInput
              label="Name"
              value={settings.name}
              onChange={(e) => void update({ name: e.target.value })}
            />
            <TextInput
              label="College start"
              type="date"
              value={settings.collegeStart}
              onChange={(e) => setDate('collegeStart', e.target.value)}
            />
            <TextInput
              label="Planned commission"
              type="date"
              value={settings.plannedCommission}
              onChange={(e) => setDate('plannedCommission', e.target.value)}
              hint="The Commission milestone follows this date."
            />
            <Toggle
              label="4+1 MEng (fifth year)"
              description="Shifts every milestone from the Rated Board onward by one year."
              checked={settings.fifthYear}
              onChange={(v) => void update({ fifthYear: v })}
            />
          </div>
        </Card>

        <Card title="Preferences">
          <div className="space-y-4">
            <Select
              label="Theme"
              value={settings.theme}
              onChange={(e) => void update({ theme: e.target.value as 'dark' | 'light' })}
              options={[
                { value: 'dark', label: 'Dark (cockpit)' },
                { value: 'light', label: 'Light' },
              ]}
            />
            <Toggle
              label="Baseball season"
              description={`Cuts runs to two per week and keeps the short blocks. Now: ${runsPerWeek(settings.baseballSeason)} runs/week.`}
              checked={settings.baseballSeason}
              onChange={(v) => void update({ baseballSeason: v })}
            />
            <TextInput
              label="PCSM flight-hour cap"
              type="number"
              min={1}
              max={200}
              value={settings.pcsmFlightHourCap}
              onChange={(e) =>
                Number(e.target.value) > 0 && void update({ pcsmFlightHourCap: Number(e.target.value) })
              }
              hint="Sources conflict: 60 hours (2021 announcement) vs. 41 (a 2026 prep guide). Confirm with Det 805."
            />
            <TextInput
              label="Days between AFOQT attempts"
              type="number"
              min={0}
              value={settings.retestWaitDays}
              onChange={(e) =>
                e.target.value !== '' && void update({ retestWaitDays: Math.max(0, Number(e.target.value)) })
              }
              hint="Default 90. Confirm with Det 805."
            />
          </div>
        </Card>

        <Card title="Backup">
          <p className="text-sm text-muted">
            Your data lives only in this browser. Export a backup regularly, and import it to move to a new
            device.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button variant="primary" onClick={doExport}>
              Export to JSON
            </Button>
            <Button onClick={() => fileRef.current?.click()}>Import from JSON</Button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="sr-only"
              aria-label="Choose a backup file to import"
              onChange={(e) => e.target.files?.[0] && void doImport(e.target.files[0])}
            />
          </div>
          <p className="mt-2 text-xs text-muted">Importing replaces all current data.</p>
        </Card>

        <Card title="Danger zone" className="border-danger/50">
          <p className="text-sm text-muted">
            Erase every log, score and note on this device. This can't be undone, so export a backup first.
          </p>
          <TextInput
            label='Type "RESET" to confirm'
            className="mt-3"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            autoComplete="off"
          />
          <Button variant="danger" className="mt-3" disabled={confirmText !== 'RESET'} onClick={doReset}>
            Reset all data
          </Button>
        </Card>
      </div>
      <p className="mt-6 text-xs text-muted">
        Raptor Path makes no network calls except loading the app itself. No analytics, no trackers, no
        accounts.
      </p>
    </>
  );
}
